'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, XCircle, TrendingUp } from 'lucide-react'

const uptimeData = [
  { date: 'Jan 1', uptime: 100, incidents: 0 },
  { date: 'Jan 2', uptime: 100, incidents: 0 },
  { date: 'Jan 3', uptime: 99.8, incidents: 1 },
  { date: 'Jan 4', uptime: 100, incidents: 0 },
  { date: 'Jan 5', uptime: 100, incidents: 0 },
  { date: 'Jan 6', uptime: 99.9, incidents: 1 },
  { date: 'Jan 7', uptime: 100, incidents: 0 },
  { date: 'Jan 8', uptime: 100, incidents: 0 },
  { date: 'Jan 9', uptime: 100, incidents: 0 },
  { date: 'Jan 10', uptime: 99.7, incidents: 2 },
  { date: 'Jan 11', uptime: 100, incidents: 0 },
  { date: 'Jan 12', uptime: 100, incidents: 0 },
  { date: 'Jan 13', uptime: 100, incidents: 0 },
  { date: 'Jan 14', uptime: 100, incidents: 0 },
  { date: 'Jan 15', uptime: 100, incidents: 0 },
]

export function UptimeTracker() {
  const avgUptime = uptimeData.reduce((sum, item) => sum + item.uptime, 0) / uptimeData.length
  const totalIncidents = uptimeData.reduce((sum, item) => sum + item.incidents, 0)

  return (
    <div className="space-y-6">
      {/* Uptime Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Status</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Operational</div>
            <p className="text-xs text-muted-foreground">All systems running</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Uptime</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgUptime.toFixed(2)}%</div>
            <p className="text-xs text-green-600">Last 15 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Incidents</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalIncidents}</div>
            <p className="text-xs text-muted-foreground">Last 15 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Uptime Calendar */}
      <Card>
        <CardHeader>
          <CardTitle>Uptime History</CardTitle>
          <CardDescription>Daily uptime percentage for the last 15 days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-15 gap-2">
            {uptimeData.map((day, index) => (
              <div key={index} className="flex flex-col items-center gap-1">
                <div
                  className={`w-full h-16 rounded ${
                    day.uptime === 100
                      ? 'bg-green-500'
                      : day.uptime >= 99.5
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  }`}
                  title={`${day.date}: ${day.uptime}% uptime`}
                />
                <span className="text-xs text-muted-foreground">{day.date.split(' ')[1]}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4 mt-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-500 rounded" />
              <span>100% uptime</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-yellow-500 rounded" />
              <span>99.5-99.9%</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-500 rounded" />
              <span>&lt;99.5%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Incidents */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Incidents</CardTitle>
          <CardDescription>Downtime and service disruptions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { date: 'Jan 10', duration: '15 min', reason: 'Database maintenance', resolved: true },
              { date: 'Jan 6', duration: '8 min', reason: 'Network issue', resolved: true },
              { date: 'Jan 3', duration: '12 min', reason: 'Server restart', resolved: true },
            ].map((incident, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <div>
                    <p className="font-medium text-sm">{incident.reason}</p>
                    <p className="text-xs text-muted-foreground">
                      {incident.date} • {incident.duration} downtime
                    </p>
                  </div>
                </div>
                <Badge className="bg-green-500">Resolved</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
