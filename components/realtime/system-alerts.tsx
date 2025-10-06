'use client'

import { useState, useEffect } from 'react'
import { useSystemAlerts } from '@/hooks/use-django-websocket'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AlertCircle, Info, AlertTriangle, X, CheckCircle } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface SystemAlert {
  id: string
  severity: 'info' | 'warning' | 'error' | 'success'
  message: string
  timestamp: string
  autoDismiss?: boolean
  dismissAfter?: number
}

interface SystemAlertsProps {
  showToasts?: boolean
  maxAlerts?: number
  defaultAutoDismiss?: boolean
  defaultDismissAfter?: number
}

export function SystemAlerts({
  showToasts = true,
  maxAlerts = 5,
  defaultAutoDismiss = true,
  defaultDismissAfter = 10000, // 10 seconds
}: SystemAlertsProps) {
  const { toast } = useToast()
  const [alerts, setAlerts] = useState<SystemAlert[]>([])

  const { connectionState, isConnected } = useSystemAlerts((data) => {
    const alert: SystemAlert = {
      id: `${Date.now()}-${Math.random()}`,
      severity: data.severity === 'info' ? 'info' : data.severity === 'warning' ? 'warning' : 'error',
      message: data.message,
      timestamp: data.timestamp,
      autoDismiss: defaultAutoDismiss,
      dismissAfter: defaultDismissAfter,
    }

    // Add to alerts list
    setAlerts(prev => [alert, ...prev].slice(0, maxAlerts))

    // Show toast notification
    if (showToasts) {
      const icon = alert.severity === 'error' ? '🔴' : alert.severity === 'warning' ? '⚠️' : 'ℹ️'
      toast({
        title: `${icon} System Alert`,
        description: alert.message,
        variant: alert.severity === 'error' ? 'destructive' : 'default',
      })
    }
  })

  // Auto-dismiss alerts
  useEffect(() => {
    const timers: NodeJS.Timeout[] = []

    alerts.forEach((alert) => {
      if (alert.autoDismiss && alert.dismissAfter) {
        const timer = setTimeout(() => {
          dismissAlert(alert.id)
        }, alert.dismissAfter)
        timers.push(timer)
      }
    })

    return () => {
      timers.forEach(timer => clearTimeout(timer))
    }
  }, [alerts])

  const dismissAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id))
  }

  const dismissAll = () => {
    setAlerts([])
  }

  const getAlertIcon = (severity: string) => {
    switch (severity) {
      case 'error':
        return <AlertCircle className="h-4 w-4" />
      case 'warning':
        return <AlertTriangle className="h-4 w-4" />
      case 'success':
        return <CheckCircle className="h-4 w-4" />
      case 'info':
      default:
        return <Info className="h-4 w-4" />
    }
  }

  const getAlertVariant = (severity: string): 'default' | 'destructive' => {
    return severity === 'error' ? 'destructive' : 'default'
  }

  const getSeverityBadge = (severity: string) => {
    const colors = {
      error: 'bg-red-500',
      warning: 'bg-yellow-500',
      success: 'bg-green-500',
      info: 'bg-blue-500',
    }
    return (
      <Badge className={colors[severity as keyof typeof colors] || colors.info}>
        {severity.toUpperCase()}
      </Badge>
    )
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString()
  }

  if (alerts.length === 0) {
    return null
  }

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          <h3 className="font-semibold">System Alerts</h3>
          <Badge variant="outline">{alerts.length}</Badge>
          {isConnected && (
            <Badge className="bg-green-500 text-xs">Live</Badge>
          )}
        </div>
        {alerts.length > 1 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={dismissAll}
          >
            <X className="w-4 h-4 mr-2" />
            Dismiss all
          </Button>
        )}
      </div>

      {/* Alerts */}
      <div className="space-y-2">
        {alerts.map((alert) => (
          <Alert
            key={alert.id}
            variant={getAlertVariant(alert.severity)}
            className="relative"
          >
            {getAlertIcon(alert.severity)}
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2 mb-1">
                <AlertTitle className="flex items-center gap-2">
                  System Alert
                  {getSeverityBadge(alert.severity)}
                </AlertTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => dismissAlert(alert.id)}
                  className="h-6 w-6 p-0"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <AlertDescription className="flex items-center justify-between">
                <span>{alert.message}</span>
                <span className="text-xs text-muted-foreground ml-2">
                  {formatTime(alert.timestamp)}
                </span>
              </AlertDescription>
            </div>
          </Alert>
        ))}
      </div>
    </div>
  )
}
