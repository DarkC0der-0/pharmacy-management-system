'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Activity, CheckCircle, XCircle, AlertCircle, TrendingUp } from 'lucide-react'

interface ServiceStatus {
  name: string
  status: 'operational' | 'degraded' | 'down'
  uptime: number
  responseTime: number
  lastCheck: string
}

export function StatusMonitor() {
  const [services, setServices] = useState<ServiceStatus[]>([
    {
      name: 'Stripe API',
      status: 'operational',
      uptime: 99.98,
      responseTime: 145,
      lastCheck: '30 seconds ago'
    },
    {
      name: 'SendGrid API',
      status: 'operational',
      uptime: 99.95,
      responseTime: 230,
      lastCheck: '1 minute ago'
    },
    {
      name: 'Twilio API',
      status: 'degraded',
      uptime: 98.50,
      responseTime: 850,
      lastCheck: '45 seconds ago'
    },
    {
      name: 'AWS S3',
      status: 'operational',
      uptime: 99.99,
      responseTime: 95,
      lastCheck: '20 seconds ago'
    },
  ])

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setServices(prev => prev.map(service => ({
        ...service,
        responseTime: service.responseTime + Math.floor(Math.random() * 20) - 10,
        lastCheck: 'just now'
      })))
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'operational':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'degraded':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />
      case 'down':
        return <XCircle className="w-4 h-4 text-red-500" />
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'operational':
        return <Badge className="bg-green-500">Operational</Badge>
      case 'degraded':
        return <Badge className="bg-yellow-500">Degraded</Badge>
      case 'down':
        return <Badge variant="destructive">Down</Badge>
      default:
        return null
    }
  }

  const getResponseTimeColor = (time: number) => {
    if (time < 200) return 'text-green-600'
    if (time < 500) return 'text-yellow-600'
    return 'text-red-600'
  }

  const overallStatus = services.every(s => s.status === 'operational')
    ? 'operational'
    : services.some(s => s.status === 'down')
    ? 'down'
    : 'degraded'

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Service Status Monitor
            </CardTitle>
            <CardDescription>Real-time integration health monitoring</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {getStatusIcon(overallStatus)}
            {getStatusBadge(overallStatus)}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {services.map(service => (
          <div key={service.name} className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                {getStatusIcon(service.status)}
                <h4 className="font-medium">{service.name}</h4>
              </div>
              {getStatusBadge(service.status)}
            </div>

            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground text-xs mb-1">Uptime</p>
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-green-500" />
                  <span className="font-semibold">{service.uptime}%</span>
                </div>
              </div>
              <div>
                <p className="text-muted-foreground text-xs mb-1">Response Time</p>
                <span className={`font-semibold ${getResponseTimeColor(service.responseTime)}`}>
                  {service.responseTime}ms
                </span>
              </div>
              <div>
                <p className="text-muted-foreground text-xs mb-1">Last Check</p>
                <span className="text-muted-foreground">{service.lastCheck}</span>
              </div>
            </div>
          </div>
        ))}

        {/* Live Indicator */}
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground pt-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span>Live monitoring • Updates every 10 seconds</span>
        </div>
      </CardContent>
    </Card>
  )
}
