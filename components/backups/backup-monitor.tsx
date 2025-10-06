'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Activity, CheckCircle, XCircle, Clock, TrendingUp } from 'lucide-react'

const backupTrend = [
  { date: 'Jan 10', successful: 12, failed: 0, size: 28.5 },
  { date: 'Jan 11', successful: 12, failed: 1, size: 29.2 },
  { date: 'Jan 12', successful: 12, failed: 0, size: 28.8 },
  { date: 'Jan 13', successful: 12, failed: 0, size: 30.1 },
  { date: 'Jan 14', successful: 11, failed: 1, size: 27.9 },
  { date: 'Jan 15', successful: 12, failed: 0, size: 31.2 },
]

export function BackupMonitor() {
  const [stats, setStats] = useState({
    nextBackup: '1h 23m',
    avgDuration: '12m 34s',
    successRate: 98.5,
    totalSize: 12.4,
  })

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        nextBackup: `${Math.floor(Math.random() * 2)}h ${Math.floor(Math.random() * 60)}m`,
      }))
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="space-y-6">
      {/* Real-time Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Backup</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.nextBackup}</div>
            <Badge variant="outline" className="mt-1 animate-pulse">
              <Activity className="w-3 h-3 mr-1" />
              Scheduled
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgDuration}</div>
            <p className="text-xs text-muted-foreground">Per backup</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.successRate}%</div>
            <p className="text-xs text-green-600">Last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Size</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSize} GB</div>
            <p className="text-xs text-muted-foreground">All backups</p>
          </CardContent>
        </Card>
      </div>

      {/* Backup Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Backup Trend</CardTitle>
          <CardDescription>Backup success/failure over the last 7 days</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={backupTrend}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="date" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="successful"
                stroke="#10b981"
                strokeWidth={2}
                name="Successful"
              />
              <Line
                type="monotone"
                dataKey="failed"
                stroke="#ef4444"
                strokeWidth={2}
                name="Failed"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest backup operations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { time: '2 hours ago', type: 'Full Backup', status: 'success', duration: '12m 34s' },
              { time: '14 hours ago', type: 'Incremental', status: 'success', duration: '3m 45s' },
              { time: '1 day ago', type: 'Full Backup', status: 'success', duration: '11m 58s' },
              { time: '2 days ago', type: 'Incremental', status: 'failed', duration: '2m 12s' },
            ].map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {activity.status === 'success' ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-500" />
                  )}
                  <div>
                    <p className="font-medium text-sm">{activity.type}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{activity.duration}</p>
                  <Badge
                    variant={activity.status === 'success' ? 'outline' : 'destructive'}
                    className="text-xs"
                  >
                    {activity.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Live Indicator */}
      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        <span>Live monitoring • Updates every 10 seconds</span>
      </div>
    </div>
  )
}
