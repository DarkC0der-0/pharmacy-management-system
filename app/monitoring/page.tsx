'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Activity, Server, AlertTriangle, TrendingUp } from 'lucide-react'
import { SystemHealth } from '@/components/monitoring/system-health'
import { PerformanceMetrics } from '@/components/monitoring/performance-metrics'
import { ErrorTracking } from '@/components/monitoring/error-tracking'
import { ApiMonitoring } from '@/components/monitoring/api-monitoring'
import { DatabaseMetrics } from '@/components/monitoring/database-metrics'
import { AlertsManager } from '@/components/monitoring/alerts-manager'
import { UptimeTracker } from '@/components/monitoring/uptime-tracker'

export default function MonitoringPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Activity className="w-8 h-8" />
          System Monitoring
        </h1>
        <p className="text-muted-foreground">Monitor system health and performance</p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Status</CardTitle>
            <Activity className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Healthy</div>
            <p className="text-xs text-muted-foreground">All systems operational</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Uptime</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">99.98%</div>
            <p className="text-xs text-green-600">Last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-yellow-600">2 warnings, 1 info</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">145ms</div>
            <p className="text-xs text-green-600">-12ms from yesterday</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="health">
        <TabsList>
          <TabsTrigger value="health">Health</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="errors">Errors</TabsTrigger>
          <TabsTrigger value="api">API</TabsTrigger>
          <TabsTrigger value="database">Database</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="uptime">Uptime</TabsTrigger>
        </TabsList>

        <TabsContent value="health" className="space-y-4 mt-4">
          <SystemHealth />
        </TabsContent>

        <TabsContent value="performance" className="space-y-4 mt-4">
          <PerformanceMetrics />
        </TabsContent>

        <TabsContent value="errors" className="space-y-4 mt-4">
          <ErrorTracking />
        </TabsContent>

        <TabsContent value="api" className="space-y-4 mt-4">
          <ApiMonitoring />
        </TabsContent>

        <TabsContent value="database" className="space-y-4 mt-4">
          <DatabaseMetrics />
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4 mt-4">
          <AlertsManager />
        </TabsContent>

        <TabsContent value="uptime" className="space-y-4 mt-4">
          <UptimeTracker />
        </TabsContent>
      </Tabs>
    </div>
  )
}
