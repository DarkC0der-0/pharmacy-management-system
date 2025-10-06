import { logger } from './logger'

// Types for offline mode
export interface SyncItem {
  id: string
  entityType: string
  operation: 'create' | 'update' | 'delete'
  data: any
  timestamp: number
  synced: boolean
  retryCount: number
}

/**
 * Offline mode manager for handling data operations when offline
 * and synchronizing when back online
 */
export class OfflineManager {
  private static instance: OfflineManager
  private isOnline: boolean = navigator.onLine
  private syncQueue: SyncItem[] = []
  private dbName = 'pharmacy_offline_db'
  private storeName = 'sync_queue'
  private db: IDBDatabase | null = null
  private onlineListeners: Array<() => void> = []
  private offlineListeners: Array<() => void> = []
  private syncListeners: Array<(success: boolean, items: SyncItem[]) => void> = []

  private constructor() {
    // Initialize IndexedDB
    this.initIndexedDB()

    // Set up online/offline event listeners
    window.addEventListener('online', this.handleOnline.bind(this))
    window.addEventListener('offline', this.handleOffline.bind(this))
  }

  /**
   * Get the singleton instance of OfflineManager
   */
  public static getInstance(): OfflineManager {
    if (!OfflineManager.instance) {
      OfflineManager.instance = new OfflineManager()
    }
    return OfflineManager.instance
  }

  /**
   * Initialize the IndexedDB database for offline storage
   */
  private initIndexedDB(): void {
    const request = indexedDB.open(this.dbName, 1)

    request.onerror = (event) => {
      logger.error('Failed to open IndexedDB', { module: 'offline', metadata: { event } })
    }

    request.onsuccess = (event) => {
      this.db = (event.target as IDBOpenDBRequest).result
      logger.info('IndexedDB opened successfully', { module: 'offline' })
      this.loadSyncQueue()
    }

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result
      
      // Create object store for sync queue
      if (!db.objectStoreNames.contains(this.storeName)) {
        const store = db.createObjectStore(this.storeName, { keyPath: 'id' })
        store.createIndex('synced', 'synced', { unique: false })
        store.createIndex('timestamp', 'timestamp', { unique: false })
        logger.info('Created sync queue object store', { module: 'offline' })
      }
    }
  }

  /**
   * Load the sync queue from IndexedDB
   */
  private async loadSyncQueue(): Promise<void> {
    if (!this.db) {
      logger.warn('IndexedDB not initialized', { module: 'offline' })
      return
    }

    try {
      const transaction = this.db.transaction([this.storeName], 'readonly')
      const store = transaction.objectStore(this.storeName)
      const request = store.getAll()

      request.onsuccess = () => {
        this.syncQueue = request.result || []
        logger.info(`Loaded ${this.syncQueue.length} items from sync queue`, { module: 'offline' })
      }

      request.onerror = (event) => {
        logger.error('Failed to load sync queue', { module: 'offline', metadata: { event } })
      }
    } catch (error) {
      logger.error('Error loading sync queue', { module: 'offline', metadata: { error } })
    }
  }

  /**
   * Save the sync queue to IndexedDB
   */
  private async saveSyncQueue(): Promise<void> {
    if (!this.db) {
      logger.warn('IndexedDB not initialized', { module: 'offline' })
      return
    }

    try {
      const transaction = this.db.transaction([this.storeName], 'readwrite')
      const store = transaction.objectStore(this.storeName)

      // Clear existing items
      store.clear()

      // Add all items
      for (const item of this.syncQueue) {
        store.add(item)
      }

      transaction.oncomplete = () => {
        logger.info(`Saved ${this.syncQueue.length} items to sync queue`, { module: 'offline' })
      }

      transaction.onerror = (event) => {
        logger.error('Failed to save sync queue', { module: 'offline', metadata: { event } })
      }
    } catch (error) {
      logger.error('Error saving sync queue', { module: 'offline', metadata: { error } })
    }
  }

  /**
   * Handle coming back online
   */
  private handleOnline(): void {
    this.isOnline = true
    logger.info('Device is now online', { module: 'offline' })
    
    // Notify listeners
    this.onlineListeners.forEach(listener => listener())
    
    // Attempt to sync pending items
    this.syncPendingItems()
  }

  /**
   * Handle going offline
   */
  private handleOffline(): void {
    this.isOnline = false
    logger.info('Device is now offline', { module: 'offline' })
    
    // Notify listeners
    this.offlineListeners.forEach(listener => listener())
  }

  /**
   * Add an item to the sync queue
   * @param entityType Type of entity (e.g., 'product', 'prescription')
   * @param operation CRUD operation
   * @param data Entity data
   * @returns Generated sync item ID
   */
  public addToSyncQueue(
    entityType: string,
    operation: 'create' | 'update' | 'delete',
    data: any
  ): string {
    const id = `sync_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    const syncItem: SyncItem = {
      id,
      entityType,
      operation,
      data,
      timestamp: Date.now(),
      synced: false,
      retryCount: 0
    }
    
    this.syncQueue.push(syncItem)
    this.saveSyncQueue()
    
    logger.info(`Added item to sync queue: ${entityType} ${operation}`, { 
      module: 'offline',
      metadata: { entityType, operation, dataId: data.id }
    })
    
    // If we're online, try to sync immediately
    if (this.isOnline) {
      this.syncPendingItems()
    }
    
    return id
  }

  /**
   * Synchronize pending items with the server
   */
  public async syncPendingItems(): Promise<void> {
    if (!this.isOnline) {
      logger.info('Cannot sync while offline', { module: 'offline' })
      return
    }
    
    const pendingItems = this.syncQueue.filter(item => !item.synced)
    
    if (pendingItems.length === 0) {
      logger.info('No pending items to sync', { module: 'offline' })
      return
    }
    
    logger.info(`Attempting to sync ${pendingItems.length} items`, { module: 'offline' })
    
    const successfulItems: SyncItem[] = []
    const failedItems: SyncItem[] = []
    
    for (const item of pendingItems) {
      try {
        await this.syncItem(item)
        item.synced = true
        successfulItems.push(item)
      } catch (error) {
        item.retryCount += 1
        failedItems.push(item)
        logger.error(`Failed to sync item: ${item.entityType} ${item.operation}`, { 
          module: 'offline',
          metadata: { error, item }
        })
      }
    }
    
    // Update the sync queue
    this.saveSyncQueue()
    
    // Notify listeners
    if (successfulItems.length > 0) {
      this.syncListeners.forEach(listener => listener(true, successfulItems))
    }
    
    if (failedItems.length > 0) {
      this.syncListeners.forEach(listener => listener(false, failedItems))
    }
    
    logger.info(`Sync completed: ${successfulItems.length} succeeded, ${failedItems.length} failed`, { 
      module: 'offline'
    })
  }

  /**
   * Synchronize a single item with the server
   * @param item Sync item to process
   */
  private async syncItem(item: SyncItem): Promise<void> {
    // This would be implemented with actual API calls
    // For now, we'll simulate API calls with a delay
    
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simulate random failures (10% chance)
        if (Math.random() < 0.1) {
          reject(new Error('Simulated sync failure'))
          return
        }
        
        logger.info(`Synced item: ${item.entityType} ${item.operation}`, { 
          module: 'offline',
          metadata: { itemId: item.id, entityId: item.data.id }
        })
        
        resolve()
      }, 500) // Simulate network delay
    })
  }

  /**
   * Get all items in the sync queue
   * @param onlySynced If true, return only synced items
   * @param onlyPending If true, return only pending items
   * @returns Array of sync items
   */
  public getSyncQueue(onlySynced?: boolean, onlyPending?: boolean): SyncItem[] {
    if (onlySynced) {
      return this.syncQueue.filter(item => item.synced)
    }
    
    if (onlyPending) {
      return this.syncQueue.filter(item => !item.synced)
    }
    
    return [...this.syncQueue]
  }

  /**
   * Clear synced items from the queue
   */
  public clearSyncedItems(): void {
    this.syncQueue = this.syncQueue.filter(item => !item.synced)
    this.saveSyncQueue()
    logger.info('Cleared synced items from queue', { module: 'offline' })
  }

  /**
   * Check if the device is currently online
   * @returns True if online, false if offline
   */
  public isDeviceOnline(): boolean {
    return this.isOnline
  }

  /**
   * Register a listener for online events
   * @param listener Function to call when device goes online
   */
  public addOnlineListener(listener: () => void): void {
    this.onlineListeners.push(listener)
  }

  /**
   * Register a listener for offline events
   * @param listener Function to call when device goes offline
   */
  public addOfflineListener(listener: () => void): void {
    this.offlineListeners.push(listener)
  }

  /**
   * Register a listener for sync events
   * @param listener Function to call when sync completes
   */
  public addSyncListener(listener: (success: boolean, items: SyncItem[]) => void): void {
    this.syncListeners.push(listener)
  }

  /**
   * Remove a listener
   * @param listener Listener to remove
   * @param type Type of listener to remove
   */
  public removeListener(
    listener: any,
    type: 'online' | 'offline' | 'sync' = 'online'
  ): void {
    switch (type) {
      case 'online':
        this.onlineListeners = this.onlineListeners.filter(l => l !== listener)
        break
      case 'offline':
        this.offlineListeners = this.offlineListeners.filter(l => l !== listener)
        break
      case 'sync':
        this.syncListeners = this.syncListeners.filter(l => l !== listener)
        break
    }
  }
}

/**
 * React hook for using offline mode in components
 */
export function useOfflineMode() {
  // This would be implemented as a React hook
  // For now, we'll return a placeholder implementation
  return {
    isOnline: true,
    pendingChanges: 0,
    syncPendingItems: () => Promise.resolve(),
    addToSyncQueue: (entityType: string, operation: string, data: any) => 'mock-id'
  }
}

/**
 * Initialize offline mode for the application
 */
export function initOfflineMode(): void {
  // Get the singleton instance to initialize it
  OfflineManager.getInstance()
  logger.info('Offline mode initialized', { module: 'offline' })
}
