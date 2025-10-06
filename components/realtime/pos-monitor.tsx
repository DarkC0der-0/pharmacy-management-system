'use client'

import { useState } from 'react'
import { usePOSUpdates } from '@/hooks/use-django-websocket'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { DollarSign, ShoppingCart, User, Wifi, WifiOff } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface POSTransaction {
  sale_id: string
  amount: number
  items_count: number
  cashier: string
  timestamp: string
}

interface POSMonitorProps {
  showToasts?: boolean
  maxTransactions?: number
}

export function POSMonitor({
  showToasts = true,
  maxTransactions = 10,
}: POSMonitorProps) {
  const { toast } = useToast()
  const [transactions, setTransactions] = useState<POSTransaction[]>([])
  const [totalSales, setTotalSales] = useState(0)
  const [totalItems, setTotalItems] = useState(0)

  const { connectionState, isConnected, reconnect } = usePOSUpdates((data) => {
    const transaction: POSTransaction = data

    // Add to transactions list
    setTransactions(prev => [transaction, ...prev].slice(0, maxTransactions))

    // Update totals
    setTotalSales(prev => prev + transaction.amount)
    setTotalItems(prev => prev + transaction.items_count)

    // Show toast notification
    if (showToasts) {
      toast({
        title: '🛒 New Sale',
        description: `$${transaction.amount.toFixed(2)} - ${transaction.items_count} items by ${transaction.cashier}`,
      })
    }
  })

  const getConnectionBadge = () => {
    switch (connectionState) {
      case 'connected':
        return <Badge className="bg-green-500"><Wifi className="w-3 h-3 mr-1" /> Live</Badge>
      case 'connecting':
      case 'reconnecting':
        return <Badge variant="secondary"><Wifi className="w-3 h-3 mr-1 animate-pulse" /> Connecting...</Badge>
      case 'disconnected':
        return <Badge variant="outline"><WifiOff className="w-3 h-3 mr-1" /> Offline</Badge>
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
              <ShoppingCart className="w-5 h-5" />
              Live POS Transactions
            </CardTitle>
            <CardDescription>Real-time sales feed</CardDescription>
          </div>
          {getConnectionBadge()}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary Stats */}
        {transactions.length > 0 && (
          <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
            <div>
              <div className="text-sm text-muted-foreground">Total Sales</div>
              <div className="text-2xl font-bold">${totalSales.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Items Sold</div>
              <div className="text-2xl font-bold">{totalItems}</div>
            </div>
          </div>
        )}

        {/* Connection Error */}
        {connectionState === 'error' && (
          <Alert variant="destructive">
            <WifiOff className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>Unable to connect to live POS feed</span>
              <button
                onClick={reconnect}
                className="text-sm underline hover:no-underline"
              >
                Retry
              </button>
            </AlertDescription>
          </Alert>
        )}

        {/* Transactions List */}
        {transactions.length === 0 && isConnected && (
          <div className="text-center text-muted-foreground py-8">
            <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>Waiting for transactions...</p>
          </div>
        )}

        {transactions.length > 0 && (
          <div className="space-y-2">
            {transactions.map((transaction, index) => (
              <div
                key={`${transaction.sale_id}-${index}`}
                className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <span className="font-semibold text-lg">${transaction.amount.toFixed(2)}</span>
                    <Badge variant="outline" className="text-xs">
                      {transaction.items_count} {transaction.items_count === 1 ? 'item' : 'items'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                    <User className="w-3 h-3" />
                    <span>{transaction.cashier}</span>
                    <span className="text-xs">• {formatTime(transaction.timestamp)}</span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  #{transaction.sale_id.slice(-8)}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
