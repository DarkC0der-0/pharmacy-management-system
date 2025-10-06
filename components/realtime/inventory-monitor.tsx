'use client'

import { useState, useEffect } from 'react'
import { useInventoryUpdates } from '@/hooks/use-django-websocket'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertTriangle, Package, TrendingDown, TrendingUp, Wifi, WifiOff } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface InventoryUpdate {
  product_id: string
  product_name?: string
  stock_level: number
  change: number
  timestamp: string
  low_stock?: boolean
}

interface InventoryMonitorProps {
  showToasts?: boolean
  maxUpdates?: number
  lowStockThreshold?: number
}

export function InventoryMonitor({
  showToasts = true,
  maxUpdates = 10,
  lowStockThreshold = 10,
}: InventoryMonitorProps) {
  const { toast } = useToast()
  const [updates, setUpdates] = useState<InventoryUpdate[]>([])
  const [lowStockItems, setLowStockItems] = useState<Set<string>>(new Set())

  const { connectionState, isConnected, reconnectAttempt, reconnect } = useInventoryUpdates(
    (data) => {
      const update: InventoryUpdate = {
        ...data,
        low_stock: data.stock_level <= lowStockThreshold,
      }

      // Add to updates list
      setUpdates(prev => [update, ...prev].slice(0, maxUpdates))

      // Track low stock items
      if (update.low_stock) {
        setLowStockItems(prev => new Set(prev).add(update.product_id))
      } else {
        setLowStockItems(prev => {
          const newSet = new Set(prev)
          newSet.delete(update.product_id)
          return newSet
        })
      }

      // Show toast notification
      if (showToasts) {
        if (update.low_stock) {
          toast({
            title: '⚠️ Low Stock Alert',
            description: `${update.product_name || update.product_id}: ${update.stock_level} units remaining`,
            variant: 'destructive',
          })
        } else if (Math.abs(update.change) >= 50) {
          toast({
            title: '📦 Large Inventory Change',
            description: `${update.product_name || update.product_id}: ${update.change > 0 ? '+' : ''}${update.change} units`,
          })
        }
      }
    }
  )

  const getConnectionBadge = () => {
    switch (connectionState) {
      case 'connected':
        return <Badge className="bg-green-500"><Wifi className="w-3 h-3 mr-1" /> Connected</Badge>
      case 'connecting':
        return <Badge variant="secondary"><Wifi className="w-3 h-3 mr-1 animate-pulse" /> Connecting...</Badge>
      case 'reconnecting':
        return <Badge variant="secondary"><Wifi className="w-3 h-3 mr-1 animate-pulse" /> Reconnecting ({reconnectAttempt})</Badge>
      case 'disconnected':
        return <Badge variant="outline"><WifiOff className="w-3 h-3 mr-1" /> Disconnected</Badge>
      case 'error':
        return <Badge variant="destructive"><WifiOff className="w-3 h-3 mr-1" /> Error</Badge>
      default:
        return null
    }
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString()
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              Real-Time Inventory
            </CardTitle>
            <CardDescription>Live stock level updates</CardDescription>
          </div>
          {getConnectionBadge()}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Low Stock Alert */}
        {lowStockItems.size > 0 && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {lowStockItems.size} item{lowStockItems.size > 1 ? 's' : ''} below minimum stock level
            </AlertDescription>
          </Alert>
        )}

        {/* Connection Error */}
        {connectionState === 'error' && (
          <Alert variant="destructive">
            <WifiOff className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>Unable to connect to real-time updates</span>
              <button
                onClick={reconnect}
                className="text-sm underline hover:no-underline"
              >
                Retry
              </button>
            </AlertDescription>
          </Alert>
        )}

        {/* Updates List */}
        {updates.length === 0 && isConnected && (
          <div className="text-center text-muted-foreground py-8">
            <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>Waiting for inventory updates...</p>
          </div>
        )}

        {updates.length > 0 && (
          <div className="space-y-2">
            {updates.map((update, index) => (
              <div
                key={`${update.product_id}-${update.timestamp}-${index}`}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  update.low_stock ? 'border-red-200 bg-red-50 dark:bg-red-950/20' : 'border-border'
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{update.product_name || update.product_id}</span>
                    {update.low_stock && (
                      <Badge variant="destructive" className="text-xs">Low Stock</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                    <span>Stock: {update.stock_level} units</span>
                    <span className="flex items-center gap-1">
                      {update.change > 0 ? (
                        <>
                          <TrendingUp className="w-3 h-3 text-green-500" />
                          <span className="text-green-600">+{update.change}</span>
                        </>
                      ) : (
                        <>
                          <TrendingDown className="w-3 h-3 text-red-500" />
                          <span className="text-red-600">{update.change}</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  {formatTime(update.timestamp)}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
