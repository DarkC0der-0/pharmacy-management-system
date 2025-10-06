'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Activity, Zap, TrendingUp, TrendingDown } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export function CachePerformance() {
  const [performanceData, setPerformanceData] = useState([
    { time: '10:00', responseTime: 12, hitRate: 94.5, throughput: 1200 },
    { time: '10:05', responseTime: 15, hitRate: 93.8, throughput: 1150 },
    { time: '10:10', responseTime: 11, hitRate: 95.2, throughput: 1280 },
    { time: '10:15', responseTime: 13, hitRate: 94.1, throughput: 1220 },
    { time: '10:20', responseTime: 10, hitRate: 96.0, throughput: 1350 },
    { time: '10:25', responseTime: 14, hitRate: 93.5, throughput: 1180 },
  ])

  const [metrics, setMetrics] = useState({
    avgResponseTime: 12.5,
    currentHitRate: 94.5,
    throughput: 1250,
    evictions: 45,
  })

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      const newTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      const newData = {
        time: newTime,
        responseTime: 10 + Math.random() * 8,
        hitRate: 92 + Math.random() * 6,
        throughput: 1100 + Math.random() * 300,
      }

      setPerformanceData(prev => [...prev.slice(-5), newData])
      setMetrics({
        avgResponseTime: 10 + Math.random() * 5,
        currentHitRate: 92 + Math.random() * 6,
        throughput: 1100 + Math.random() * 300,
        evictions: 40 + Math.floor(Math.random() * 20),
      })
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="space-y-6">
      {/* Real-time Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.avgResponseTime.toFixed(1)}ms</div>
            <div className="flex items-center gap-1 text-xs text-green-600">
              <TrendingDown className="w-3 h-3" />
              <span>-2.3ms from avg</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Hit Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.currentHitRate.toFixed(1)}%</div>
            <Badge variant="outline" className="mt-1 animate-pulse">
              <Activity className="w-3 h-3 mr-1" />
              Live
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Throughput</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(metrics.throughput)}</div>
            <p className="text-xs text-muted-foreground">requests/min</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Evictions</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.evictions}</div>
            <p className="text-xs text-muted-foreground">last hour</p>
          </CardContent>
        </Card>
      </div>

      {/* Response Time Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Response Time Trend</CardTitle>
          <CardDescription>Cache response time over the last 30 minutes</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="time" className="text-xs" />
              <YAxis className="text-xs" label={{ value: 'ms', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="responseTime"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                name="Response Time (ms)"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Hit Rate & Throughput */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Hit Rate Trend</CardTitle>
            <CardDescription>Cache hit rate percentage</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="time" className="text-xs" />
                <YAxis className="text-xs" domain={[90, 100]} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="hitRate"
                  stroke="#10b981"
                  strokeWidth={2}
                  name="Hit Rate (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Throughput Trend</CardTitle>
            <CardDescription>Requests per minute</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="time" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="throughput"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  name="Throughput"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Live Indicator */}
      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        <span>Live monitoring • Updates every 5 seconds</span>
      </div>
    </div>
  )
}
