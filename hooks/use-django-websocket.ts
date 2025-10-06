import { useEffect, useRef, useState, useCallback } from 'react'
import { djangoClient } from '@/lib/django-client'
import { isFeatureEnabled } from '@/lib/django-config'

type ConnectionState = 'connecting' | 'connected' | 'disconnected' | 'error' | 'reconnecting'

interface UseWebSocketOptions {
  onMessage: (data: any) => void
  onError?: (error: Event) => void
  onConnect?: () => void
  onDisconnect?: () => void
  autoConnect?: boolean
  reconnectAttempts?: number
  reconnectDelay?: number
  heartbeatInterval?: number
}

/**
 * React hook for Django WebSocket connections
 * Features:
 * - Automatic reconnection with exponential backoff
 * - Connection state management
 * - Heartbeat/ping-pong to keep connection alive
 * - Message queuing for offline messages
 * - Connection monitoring and metrics
 */
export function useDjangoWebSocket(
  channel: string,
  options: UseWebSocketOptions
) {
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected')
  const [error, setError] = useState<string | null>(null)
  const [messageQueue, setMessageQueue] = useState<any[]>([])
  const [reconnectAttempt, setReconnectAttempt] = useState(0)
  
  const wsRef = useRef<WebSocket | null>(null)
  const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const lastMessageTimeRef = useRef<number>(Date.now())

  const maxReconnectAttempts = options.reconnectAttempts ?? 5
  const baseReconnectDelay = options.reconnectDelay ?? 1000
  const heartbeatInterval = options.heartbeatInterval ?? 30000 // 30 seconds

  // Check if WebSocket feature is enabled
  const isEnabled = isFeatureEnabled('websockets')

  /**
   * Start heartbeat to keep connection alive
   */
  const startHeartbeat = useCallback(() => {
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current)
    }

    heartbeatIntervalRef.current = setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(JSON.stringify({ type: 'ping' }))
          lastMessageTimeRef.current = Date.now()
        } catch (err) {
          console.error('Heartbeat failed:', err)
        }
      }
    }, heartbeatInterval)
  }, [heartbeatInterval])

  /**
   * Stop heartbeat
   */
  const stopHeartbeat = useCallback(() => {
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current)
      heartbeatIntervalRef.current = null
    }
  }, [])

  /**
   * Connect to WebSocket with retry logic
   */
  const connect = useCallback(() => {
    if (!isEnabled) {
      console.warn('WebSocket feature is disabled')
      return
    }

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return // Already connected
    }

    setConnectionState('connecting')
    setError(null)

    try {
      const ws = djangoClient.connectWebSocket(
        channel,
        (data) => {
          lastMessageTimeRef.current = Date.now()
          
          // Handle pong response
          if (data.type === 'pong') {
            return
          }

          setConnectionState('connected')
          setError(null)
          setReconnectAttempt(0)
          options.onMessage(data)
        },
        (err) => {
          console.error('WebSocket error:', err)
          setError('WebSocket connection error')
          options.onError?.(err)
        }
      )

      ws.onopen = () => {
        console.log(`WebSocket connected: ${channel}`)
        setConnectionState('connected')
        setError(null)
        setReconnectAttempt(0)
        startHeartbeat()
        options.onConnect?.()

        // Send queued messages
        if (messageQueue.length > 0) {
          messageQueue.forEach(msg => {
            ws.send(JSON.stringify(msg))
          })
          setMessageQueue([])
        }
      }

      ws.onclose = () => {
        console.log(`WebSocket disconnected: ${channel}`)
        setConnectionState('disconnected')
        stopHeartbeat()
        options.onDisconnect?.()

        // Attempt reconnection
        if (reconnectAttempt < maxReconnectAttempts) {
          const delay = baseReconnectDelay * Math.pow(2, reconnectAttempt)
          console.log(`Reconnecting in ${delay}ms (attempt ${reconnectAttempt + 1}/${maxReconnectAttempts})`)
          
          setConnectionState('reconnecting')
          setReconnectAttempt(prev => prev + 1)

          reconnectTimeoutRef.current = setTimeout(() => {
            connect()
          }, delay)
        } else {
          setConnectionState('error')
          setError('Max reconnection attempts reached')
        }
      }

      wsRef.current = ws
    } catch (err) {
      setConnectionState('error')
      setError('Failed to connect to WebSocket')
      console.error('WebSocket connection error:', err)
    }
  }, [channel, isEnabled, reconnectAttempt, maxReconnectAttempts, baseReconnectDelay, messageQueue, options, startHeartbeat, stopHeartbeat])

  /**
   * Disconnect from WebSocket
   */
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
    }
    stopHeartbeat()
    djangoClient.disconnectWebSocket(channel)
    setConnectionState('disconnected')
    setReconnectAttempt(0)
  }, [channel, stopHeartbeat])

  /**
   * Manually trigger reconnection
   */
  const reconnect = useCallback(() => {
    disconnect()
    setReconnectAttempt(0)
    setTimeout(() => connect(), 100)
  }, [disconnect, connect])

  /**
   * Send message (queues if disconnected)
   */
  const sendMessage = useCallback((message: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message))
    } else {
      // Queue message for when connection is restored
      setMessageQueue(prev => [...prev, message])
    }
  }, [])

  // Auto-connect on mount
  useEffect(() => {
    if (options.autoConnect !== false && isEnabled) {
      connect()
    }

    return () => {
      disconnect()
    }
  }, [channel, options.autoConnect, isEnabled])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
      stopHeartbeat()
    }
  }, [stopHeartbeat])

  return {
    connectionState,
    isConnected: connectionState === 'connected',
    isConnecting: connectionState === 'connecting' || connectionState === 'reconnecting',
    error,
    reconnectAttempt,
    messageQueue: messageQueue.length,
    lastMessageTime: lastMessageTimeRef.current,
    connect,
    disconnect,
    reconnect,
    sendMessage,
  }
}

/**
 * Hook for inventory updates
 */
export function useInventoryUpdates(
  onUpdate: (data: {
    product_id: string
    stock_level: number
    change: number
    timestamp: string
  }) => void
) {
  return useDjangoWebSocket('inventory', {
    onMessage: onUpdate,
    autoConnect: true,
  })
}

/**
 * Hook for POS transactions
 */
export function usePOSUpdates(
  onTransaction: (data: {
    sale_id: string
    amount: number
    items_count: number
    cashier: string
    timestamp: string
  }) => void
) {
  return useDjangoWebSocket('pos', {
    onMessage: onTransaction,
    autoConnect: true,
  })
}

/**
 * Hook for user notifications
 */
export function useNotifications(
  userId: string,
  onNotification: (data: {
    id: string
    title: string
    message: string
    priority: 'low' | 'medium' | 'high'
    timestamp: string
  }) => void
) {
  return useDjangoWebSocket(`notifications/${userId}`, {
    onMessage: onNotification,
    autoConnect: true,
  })
}

/**
 * Hook for system alerts
 */
export function useSystemAlerts(
  onAlert: (data: {
    severity: 'info' | 'warning' | 'error'
    message: string
    timestamp: string
  }) => void
) {
  return useDjangoWebSocket('alerts', {
    onMessage: onAlert,
    autoConnect: true,
  })
}
