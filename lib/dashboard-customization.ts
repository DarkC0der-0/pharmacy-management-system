import { logger } from './logger'

// Types for dashboard customization
export interface DashboardWidget {
  id: string
  type: string
  title: string
  size: 'small' | 'medium' | 'large'
  position: {
    x: number
    y: number
    w: number
    h: number
  }
  settings: Record<string, any>
  data?: any
}

export interface DashboardLayout {
  id: string
  userId: string
  name: string
  isDefault: boolean
  widgets: DashboardWidget[]
  createdAt: Date
  updatedAt: Date
}

/**
 * Dashboard customization manager
 */
export class DashboardManager {
  private static instance: DashboardManager
  private layouts: Map<string, DashboardLayout> = new Map()
  private defaultWidgets: Record<string, DashboardWidget[]> = {}

  private constructor() {
    // Initialize default widgets for different roles
    this.initializeDefaultWidgets()
  }

  /**
   * Get the singleton instance of DashboardManager
   */
  public static getInstance(): DashboardManager {
    if (!DashboardManager.instance) {
      DashboardManager.instance = new DashboardManager()
    }
    return DashboardManager.instance
  }

  /**
   * Initialize default widgets for different user roles
   */
  private initializeDefaultWidgets(): void {
    // Admin dashboard default widgets
    this.defaultWidgets['admin'] = [
      {
        id: 'sales-overview',
        type: 'chart',
        title: 'Sales Overview',
        size: 'large',
        position: { x: 0, y: 0, w: 8, h: 4 },
        settings: {
          chartType: 'line',
          timeRange: 'week'
        }
      },
      {
        id: 'inventory-status',
        type: 'table',
        title: 'Inventory Status',
        size: 'medium',
        position: { x: 8, y: 0, w: 4, h: 4 },
        settings: {
          showLowStock: true,
          limit: 5
        }
      },
      {
        id: 'recent-prescriptions',
        type: 'list',
        title: 'Recent Prescriptions',
        size: 'medium',
        position: { x: 0, y: 4, w: 6, h: 3 },
        settings: {
          limit: 5,
          showStatus: true
        }
      },
      {
        id: 'top-products',
        type: 'chart',
        title: 'Top Products',
        size: 'medium',
        position: { x: 6, y: 4, w: 6, h: 3 },
        settings: {
          chartType: 'bar',
          limit: 5
        }
      },
      {
        id: 'quick-actions',
        type: 'actions',
        title: 'Quick Actions',
        size: 'small',
        position: { x: 0, y: 7, w: 4, h: 2 },
        settings: {
          actions: ['add-product', 'new-prescription', 'add-customer', 'create-report']
        }
      },
      {
        id: 'system-notifications',
        type: 'notifications',
        title: 'System Notifications',
        size: 'small',
        position: { x: 4, y: 7, w: 4, h: 2 },
        settings: {
          showAll: false,
          limit: 5
        }
      },
      {
        id: 'revenue-metrics',
        type: 'metrics',
        title: 'Revenue Metrics',
        size: 'small',
        position: { x: 8, y: 7, w: 4, h: 2 },
        settings: {
          metrics: ['daily', 'weekly', 'monthly', 'yearly']
        }
      }
    ]

    // Pharmacist dashboard default widgets
    this.defaultWidgets['pharmacist'] = [
      {
        id: 'pending-prescriptions',
        type: 'list',
        title: 'Pending Prescriptions',
        size: 'large',
        position: { x: 0, y: 0, w: 8, h: 4 },
        settings: {
          status: 'pending',
          limit: 10,
          showPatient: true,
          showDoctor: true
        }
      },
      {
        id: 'expiring-medications',
        type: 'table',
        title: 'Expiring Medications',
        size: 'medium',
        position: { x: 8, y: 0, w: 4, h: 4 },
        settings: {
          daysThreshold: 90,
          limit: 5
        }
      },
      {
        id: 'medication-adherence',
        type: 'medication-adherence',
        title: 'Medication Adherence',
        size: 'large',
        position: { x: 0, y: 4, w: 8, h: 4 },
        settings: {
          showPatientDetails: true,
          showTrends: true,
          showInterventions: true,
          period: 'monthly',
          limit: 5
        }
      },
      {
        id: 'recent-customers',
        type: 'list',
        title: 'Recent Customers',
        size: 'medium',
        position: { x: 8, y: 4, w: 4, h: 3 },
        settings: {
          limit: 5,
          showPrescriptions: true
        }
      },
      {
        id: 'low-stock-alerts',
        type: 'alerts',
        title: 'Low Stock Alerts',
        size: 'medium',
        position: { x: 0, y: 8, w: 6, h: 3 },
        settings: {
          threshold: 10,
          showSupplier: true
        }
      },
      {
        id: 'quick-actions',
        type: 'actions',
        title: 'Quick Actions',
        size: 'small',
        position: { x: 6, y: 8, w: 6, h: 2 },
        settings: {
          actions: ['fill-prescription', 'check-interactions', 'verify-insurance', 'contact-doctor']
        }
      },
      {
        id: 'daily-schedule',
        type: 'schedule',
        title: 'Daily Schedule',
        size: 'small',
        position: { x: 0, y: 11, w: 4, h: 2 },
        settings: {
          view: 'day',
          showCompleted: false
        }
      },
      {
        id: 'prescription-metrics',
        type: 'metrics',
        title: 'Prescription Metrics',
        size: 'small',
        position: { x: 4, y: 11, w: 8, h: 2 },
        settings: {
          metrics: ['filled', 'pending', 'refills', 'expired']
        }
      }
    ]

    // Cashier dashboard default widgets
    this.defaultWidgets['cashier'] = [
      {
        id: 'pos-shortcuts',
        type: 'actions',
        title: 'POS Shortcuts',
        size: 'medium',
        position: { x: 0, y: 0, w: 6, h: 3 },
        settings: {
          actions: ['new-sale', 'search-product', 'search-customer', 'view-receipt']
        }
      },
      {
        id: 'recent-transactions',
        type: 'list',
        title: 'Recent Transactions',
        size: 'medium',
        position: { x: 6, y: 0, w: 6, h: 3 },
        settings: {
          limit: 5,
          showAmount: true,
          showTime: true
        }
      },
      {
        id: 'popular-products',
        type: 'table',
        title: 'Popular Products',
        size: 'medium',
        position: { x: 0, y: 3, w: 6, h: 3 },
        settings: {
          limit: 5,
          showPrice: true
        }
      },
      {
        id: 'daily-sales',
        type: 'chart',
        title: 'Daily Sales',
        size: 'medium',
        position: { x: 6, y: 3, w: 6, h: 3 },
        settings: {
          chartType: 'bar',
          showTarget: true
        }
      },
      {
        id: 'cashier-metrics',
        type: 'metrics',
        title: 'Cashier Metrics',
        size: 'small',
        position: { x: 0, y: 6, w: 12, h: 2 },
        settings: {
          metrics: ['transactions', 'average', 'items', 'returns']
        }
      }
    ]

    logger.info('Default dashboard widgets initialized', { module: 'dashboard' })
  }

  /**
   * Get default layout for a user role
   * @param userId User ID
   * @param role User role
   * @returns Default dashboard layout
   */
  public getDefaultLayout(userId: string, role: string): DashboardLayout {
    const widgets = this.defaultWidgets[role.toLowerCase()] || this.defaultWidgets['admin']
    
    return {
      id: `default-${userId}`,
      userId,
      name: 'Default Layout',
      isDefault: true,
      widgets,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  }

  /**
   * Get all layouts for a user
   * @param userId User ID
   * @returns Array of dashboard layouts
   */
  public async getUserLayouts(userId: string): Promise<DashboardLayout[]> {
    try {
      // In a real implementation, this would fetch from the database
      // For now, we'll return layouts from memory or create a default
      
      const userLayouts: DashboardLayout[] = []
      
      // Add any existing layouts for this user
      this.layouts.forEach(layout => {
        if (layout.userId === userId) {
          userLayouts.push(layout)
        }
      })
      
      return userLayouts
    } catch (error) {
      logger.error('Failed to get user layouts', { module: 'dashboard', metadata: { error, userId } })
      return []
    }
  }

  /**
   * Get a specific layout by ID
   * @param layoutId Layout ID
   * @returns Dashboard layout or null if not found
   */
  public getLayout(layoutId: string): DashboardLayout | null {
    return this.layouts.get(layoutId) || null
  }

  /**
   * Save a dashboard layout
   * @param layout Dashboard layout to save
   * @returns Saved dashboard layout
   */
  public async saveLayout(layout: DashboardLayout): Promise<DashboardLayout> {
    try {
      // Update timestamp
      layout.updatedAt = new Date()
      
      // In a real implementation, this would save to the database
      // For now, we'll save to memory
      this.layouts.set(layout.id, layout)
      
      logger.info('Dashboard layout saved', { 
        module: 'dashboard', 
        metadata: { layoutId: layout.id, userId: layout.userId } 
      })
      
      return layout
    } catch (error) {
      logger.error('Failed to save dashboard layout', { 
        module: 'dashboard', 
        metadata: { error, layoutId: layout.id } 
      })
      throw new Error('Failed to save dashboard layout: ' + 
        (error instanceof Error ? error.message : String(error)))
    }
  }

  /**
   * Create a new dashboard layout
   * @param userId User ID
   * @param name Layout name
   * @param widgets Initial widgets
   * @returns Created dashboard layout
   */
  public async createLayout(
    userId: string,
    name: string,
    widgets: DashboardWidget[] = []
  ): Promise<DashboardLayout> {
    try {
      const now = new Date()
      const layout: DashboardLayout = {
        id: `layout-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId,
        name,
        isDefault: false,
        widgets,
        createdAt: now,
        updatedAt: now
      }
      
      // Save the new layout
      await this.saveLayout(layout)
      
      logger.info('New dashboard layout created', { 
        module: 'dashboard', 
        metadata: { layoutId: layout.id, userId } 
      })
      
      return layout
    } catch (error) {
      logger.error('Failed to create dashboard layout', { 
        module: 'dashboard', 
        metadata: { error, userId, name } 
      })
      throw new Error('Failed to create dashboard layout: ' + 
        (error instanceof Error ? error.message : String(error)))
    }
  }

  /**
   * Delete a dashboard layout
   * @param layoutId Layout ID
   * @returns True if deleted, false if not found
   */
  public async deleteLayout(layoutId: string): Promise<boolean> {
    try {
      // Check if layout exists
      if (!this.layouts.has(layoutId)) {
        return false
      }
      
      // Check if it's a default layout
      const layout = this.layouts.get(layoutId)
      if (layout?.isDefault) {
        throw new Error('Cannot delete default layout')
      }
      
      // Delete the layout
      const result = this.layouts.delete(layoutId)
      
      logger.info('Dashboard layout deleted', { 
        module: 'dashboard', 
        metadata: { layoutId, success: result } 
      })
      
      return result
    } catch (error) {
      logger.error('Failed to delete dashboard layout', { 
        module: 'dashboard', 
        metadata: { error, layoutId } 
      })
      throw new Error('Failed to delete dashboard layout: ' + 
        (error instanceof Error ? error.message : String(error)))
    }
  }

  /**
   * Add a widget to a layout
   * @param layoutId Layout ID
   * @param widget Widget to add
   * @returns Updated dashboard layout
   */
  public async addWidget(layoutId: string, widget: DashboardWidget): Promise<DashboardLayout> {
    try {
      const layout = this.layouts.get(layoutId)
      if (!layout) {
        throw new Error(`Layout not found: ${layoutId}`)
      }
      
      // Add the widget
      layout.widgets.push(widget)
      layout.updatedAt = new Date()
      
      // Save the updated layout
      await this.saveLayout(layout)
      
      logger.info('Widget added to dashboard layout', { 
        module: 'dashboard', 
        metadata: { layoutId, widgetId: widget.id } 
      })
      
      return layout
    } catch (error) {
      logger.error('Failed to add widget to dashboard layout', { 
        module: 'dashboard', 
        metadata: { error, layoutId, widgetId: widget.id } 
      })
      throw new Error('Failed to add widget to dashboard layout: ' + 
        (error instanceof Error ? error.message : String(error)))
    }
  }

  /**
   * Update a widget in a layout
   * @param layoutId Layout ID
   * @param widgetId Widget ID
   * @param updates Widget updates
   * @returns Updated dashboard layout
   */
  public async updateWidget(
    layoutId: string,
    widgetId: string,
    updates: Partial<DashboardWidget>
  ): Promise<DashboardLayout> {
    try {
      const layout = this.layouts.get(layoutId)
      if (!layout) {
        throw new Error(`Layout not found: ${layoutId}`)
      }
      
      // Find the widget
      const widgetIndex = layout.widgets.findIndex(w => w.id === widgetId)
      if (widgetIndex === -1) {
        throw new Error(`Widget not found: ${widgetId}`)
      }
      
      // Update the widget
      layout.widgets[widgetIndex] = {
        ...layout.widgets[widgetIndex],
        ...updates
      }
      layout.updatedAt = new Date()
      
      // Save the updated layout
      await this.saveLayout(layout)
      
      logger.info('Widget updated in dashboard layout', { 
        module: 'dashboard', 
        metadata: { layoutId, widgetId } 
      })
      
      return layout
    } catch (error) {
      logger.error('Failed to update widget in dashboard layout', { 
        module: 'dashboard', 
        metadata: { error, layoutId, widgetId } 
      })
      throw new Error('Failed to update widget in dashboard layout: ' + 
        (error instanceof Error ? error.message : String(error)))
    }
  }

  /**
   * Remove a widget from a layout
   * @param layoutId Layout ID
   * @param widgetId Widget ID
   * @returns Updated dashboard layout
   */
  public async removeWidget(layoutId: string, widgetId: string): Promise<DashboardLayout> {
    try {
      const layout = this.layouts.get(layoutId)
      if (!layout) {
        throw new Error(`Layout not found: ${layoutId}`)
      }
      
      // Remove the widget
      layout.widgets = layout.widgets.filter(w => w.id !== widgetId)
      layout.updatedAt = new Date()
      
      // Save the updated layout
      await this.saveLayout(layout)
      
      logger.info('Widget removed from dashboard layout', { 
        module: 'dashboard', 
        metadata: { layoutId, widgetId } 
      })
      
      return layout
    } catch (error) {
      logger.error('Failed to remove widget from dashboard layout', { 
        module: 'dashboard', 
        metadata: { error, layoutId, widgetId } 
      })
      throw new Error('Failed to remove widget from dashboard layout: ' + 
        (error instanceof Error ? error.message : String(error)))
    }
  }

  /**
   * Update widget positions in a layout
   * @param layoutId Layout ID
   * @param positions Map of widget IDs to positions
   * @returns Updated dashboard layout
   */
  public async updateWidgetPositions(
    layoutId: string,
    positions: Record<string, { x: number; y: number; w: number; h: number }>
  ): Promise<DashboardLayout> {
    try {
      const layout = this.layouts.get(layoutId)
      if (!layout) {
        throw new Error(`Layout not found: ${layoutId}`)
      }
      
      // Update widget positions
      for (const widget of layout.widgets) {
        if (positions[widget.id]) {
          widget.position = positions[widget.id]
        }
      }
      layout.updatedAt = new Date()
      
      // Save the updated layout
      await this.saveLayout(layout)
      
      logger.info('Widget positions updated in dashboard layout', { 
        module: 'dashboard', 
        metadata: { layoutId, widgetCount: Object.keys(positions).length } 
      })
      
      return layout
    } catch (error) {
      logger.error('Failed to update widget positions in dashboard layout', { 
        module: 'dashboard', 
        metadata: { error, layoutId } 
      })
      throw new Error('Failed to update widget positions in dashboard layout: ' + 
        (error instanceof Error ? error.message : String(error)))
    }
  }

  /**
   * Get available widget types
   * @returns Array of widget type definitions
   */
  public getAvailableWidgetTypes(): Array<{
    type: string;
    title: string;
    description: string;
    availableSizes: Array<'small' | 'medium' | 'large'>;
    defaultSettings: Record<string, any>;
  }> {
    return [
      {
        type: 'chart',
        title: 'Chart',
        description: 'Display data in various chart formats',
        availableSizes: ['medium', 'large'],
        defaultSettings: {
          chartType: 'line',
          timeRange: 'week'
        }
      },
      {
        type: 'table',
        title: 'Table',
        description: 'Display tabular data with sorting and filtering',
        availableSizes: ['medium', 'large'],
        defaultSettings: {
          limit: 10,
          showPagination: true
        }
      },
      {
        type: 'list',
        title: 'List',
        description: 'Display a list of items',
        availableSizes: ['small', 'medium', 'large'],
        defaultSettings: {
          limit: 5,
          showIcons: true
        }
      },
      {
        type: 'metrics',
        title: 'Metrics',
        description: 'Display key performance indicators',
        availableSizes: ['small', 'medium'],
        defaultSettings: {
          metrics: ['daily', 'weekly', 'monthly']
        }
      },
      {
        type: 'actions',
        title: 'Quick Actions',
        description: 'Display buttons for common actions',
        availableSizes: ['small', 'medium'],
        defaultSettings: {
          actions: ['add-product', 'new-prescription', 'add-customer']
        }
      },
      {
        type: 'notifications',
        title: 'Notifications',
        description: 'Display system notifications',
        availableSizes: ['small', 'medium'],
        defaultSettings: {
          limit: 5,
          showAll: false
        }
      },
      {
        type: 'alerts',
        title: 'Alerts',
        description: 'Display important alerts',
        availableSizes: ['small', 'medium'],
        defaultSettings: {
          showCriticalOnly: false,
          limit: 5
        }
      },
      {
        type: 'schedule',
        title: 'Schedule',
        description: 'Display calendar or schedule',
        availableSizes: ['medium', 'large'],
        defaultSettings: {
          view: 'day',
          showCompleted: true
        }
      },
      {
        type: 'medication-adherence',
        title: 'Medication Adherence',
        description: 'Track patient medication adherence metrics and interventions',
        availableSizes: ['medium', 'large'],
        defaultSettings: {
          showPatientDetails: true,
          showTrends: true,
          showInterventions: true,
          period: 'monthly',
          limit: 5
        }
      },
      {
        type: 'supplier-management',
        title: 'Supplier Management',
        description: 'Monitor supplier performance and orders',
        availableSizes: ['medium', 'large'],
        defaultSettings: {
          showPerformance: true,
          showContacts: true,
          showOrders: true
        }
      },
      {
        type: 'compliance-monitoring',
        title: 'Compliance Monitoring',
        description: 'Track regulatory compliance and upcoming requirements',
        availableSizes: ['medium', 'large'],
        defaultSettings: {
          showDetails: true,
          showUpcoming: true,
          period: 'quarterly'
        }
      },
      {
        type: 'financial-summary',
        title: 'Financial Summary',
        description: 'Display financial metrics and transactions',
        availableSizes: ['medium', 'large'],
        defaultSettings: {
          showChart: true,
          showTransactions: true,
          period: 'monthly'
        }
      }
    ]
  }
}

/**
 * React hook for using dashboard customization in components
 */
export function useDashboard(userId: string, role: string) {
  // This would be implemented as a React hook
  // For now, we'll return a placeholder implementation
  const dashboardManager = DashboardManager.getInstance()
  
  return {
    getDefaultLayout: () => dashboardManager.getDefaultLayout(userId, role),
    getUserLayouts: () => dashboardManager.getUserLayouts(userId),
    saveLayout: (layout: DashboardLayout) => dashboardManager.saveLayout(layout),
    createLayout: (name: string, widgets: DashboardWidget[] = []) => 
      dashboardManager.createLayout(userId, name, widgets),
    deleteLayout: (layoutId: string) => dashboardManager.deleteLayout(layoutId),
    addWidget: (layoutId: string, widget: DashboardWidget) => 
      dashboardManager.addWidget(layoutId, widget),
    updateWidget: (layoutId: string, widgetId: string, updates: Partial<DashboardWidget>) => 
      dashboardManager.updateWidget(layoutId, widgetId, updates),
    removeWidget: (layoutId: string, widgetId: string) => 
      dashboardManager.removeWidget(layoutId, widgetId),
    updateWidgetPositions: (layoutId: string, positions: Record<string, { x: number; y: number; w: number; h: number }>) => 
      dashboardManager.updateWidgetPositions(layoutId, positions),
    getAvailableWidgetTypes: () => dashboardManager.getAvailableWidgetTypes()
  }
}
