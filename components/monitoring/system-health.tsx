'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Activity, Cpu, HardDrive, Zap, CheckCircle, AlertTriangle } from 'lucide-react'

export function SystemHealth() {
  const [metrics, setMetrics] = useState({
    cpu: 45,
    memory: 62,
    disk: 38,
    network: 25,
  })

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics({
        cpu: 40 + Math.random() * 20,
        memory: 55 + Math.random() * 15,
        disk: 35 + Math.random() * 10,
        network: 20 + Math.random() * 15,
      })
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const getStatusColor = (value: number) => {
    if (value < 50) return 'text-green-600'
    if (value < 80) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getProgressColor = (value: number) => {
    if (value < 50) return 'bg-green-500'
    if (value < 80) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  return (
    <div className="space-y-6">
      {/* Overall Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                System Health Overview
              </CardTitle>
              <CardDescription>Real-time system resource monitoring</CardDescription>
            </div>
            <Badge className="bg-green-500">
              <CheckCircle className="w-3 h-3 mr-1" />
              Healthy
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            {/* CPU Usage */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4" />
                  <span className="font-medium">CPU Usage</span>
                </div>
                <span className={`font-bold ${getStatusColor(metrics.cpu)}`}>
                  {metrics.cpu.toFixed(1)}%
                </span>
              </div>
              <Progress value={metrics.cpu} className={getProgressColor(metrics.cpu)} />
              <p className="text-xs text-muted-foreground">
                4 cores • 8 threads
              </p>
            </div>

            {/* Memory Usage */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  <span className="font-medium">Memory Usage</span>
                </div>
                <span className={`font-bold ${getStatusColor(metrics.memory)}`}>
                  {metrics.memory.toFixed(1)}%
                </span>
              </div>
              <Progress value={metrics.memory} className={getProgressColor(metrics.memory)} />
              <p className="text-xs text-muted-foreground">
                5.2 GB / 8 GB used
              </p>
            </div>

            {/* Disk Usage */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HardDrive className="w-4 h-4" />
                  <span className="font-medium">Disk Usage</span>
                </div>
                <span className={`font-bold ${getStatusColor(metrics.disk)}`}>
                  {metrics.disk.toFixed(1)}%
                </span>
              </div>
              <Progress value={metrics.disk} className={getProgressColor(metrics.disk)} />
              <p className="text-xs text-muted-foreground">
                190 GB / 500 GB used
              </p>
            </div>

            {/* Network Usage */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  <span className="font-medium">Network Usage</span>
                </div>
                <span className={`font-bold ${getStatusColor(metrics.network)}`}>
                  {metrics.network.toFixed(1)}%
                </span>
              </div>
              <Progress value={metrics.network} className={getProgressColor(metrics.network)} />
              <p className="text-xs text-muted-foreground">
                25 Mbps / 100 Mbps
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Services Status */}
      <Card>
        <CardHeader>
          <CardTitle>Services Status</CardTitle>
          <CardDescription>Status of critical services</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { name: 'Web Server', status: 'running', uptime: '15d 4h' },
              { name: 'Database', status: 'running', uptime: '15d 4h' },
              { name: 'Cache Server', status: 'running', uptime: '15d 4h' },
              { name: 'Queue Worker', status: 'running', uptime: '2d 8h' },
            ].map((service, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <div>
                    <p className="font-medium">{service.name}</p>
                    <p className="text-xs text-muted-foreground">Uptime: {service.uptime}</p>
                  </div>
                </div>
                <Badge className="bg-green-500">Running</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Live Indicator */}
      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        <span>Live monitoring • Updates every 3 seconds</span>
      </div>
    </div>
  )
}
