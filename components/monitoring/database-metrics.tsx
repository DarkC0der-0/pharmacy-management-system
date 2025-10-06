'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Database, Activity, HardDrive, Zap } from 'lucide-react'

export function DatabaseMetrics() {
  const metrics = {
    connections: { active: 45, max: 100 },
    queries: { slow: 12, total: 15420 },
    storage: { used: 12.4, total: 50 },
    cache: { hitRate: 94.5 },
  }

  return (
    <div className="space-y-6">
      {/* Database Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Connections</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.connections.active}</div>
            <p className="text-xs text-muted-foreground">
              of {metrics.connections.max} max
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Slow Queries</CardTitle>
            <Database className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.queries.slow}</div>
            <p className="text-xs text-yellow-600">Needs optimization</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.storage.used} GB</div>
            <p className="text-xs text-muted-foreground">
              of {metrics.storage.total} GB
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cache Hit Rate</CardTitle>
            <Zap className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.cache.hitRate}%</div>
            <p className="text-xs text-green-600">Excellent</p>
          </CardContent>
        </Card>
      </div>

      {/* Connection Pool */}
      <Card>
        <CardHeader>
          <CardTitle>Connection Pool</CardTitle>
          <CardDescription>Database connection usage</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Active Connections</span>
              <span className="font-bold">
                {metrics.connections.active} / {metrics.connections.max}
              </span>
            </div>
            <Progress value={(metrics.connections.active / metrics.connections.max) * 100} />
          </div>
        </CardContent>
      </Card>

      {/* Query Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Query Performance</CardTitle>
          <CardDescription>Slow query analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { query: 'SELECT * FROM orders WHERE...', time: '1.2s', count: 5 },
              { query: 'SELECT * FROM products JOIN...', time: '0.8s', count: 3 },
              { query: 'UPDATE inventory SET...', time: '1.5s', count: 4 },
            ].map((query, index) => (
              <div key={index} className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <code className="text-xs font-mono">{query.query}</code>
                  <span className="text-sm font-bold text-yellow-600">{query.time}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Executed {query.count} times in the last hour
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Storage Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Storage Breakdown</CardTitle>
          <CardDescription>Database storage by table</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { table: 'orders', size: 4.2, rows: 125000 },
              { table: 'products', size: 3.8, rows: 45000 },
              { table: 'customers', size: 2.1, rows: 32000 },
              { table: 'inventory', size: 1.5, rows: 28000 },
              { table: 'audit_logs', size: 0.8, rows: 156000 },
            ].map((table, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium">{table.table}</p>
                  <p className="text-xs text-muted-foreground">
                    {table.rows.toLocaleString()} rows
                  </p>
                </div>
                <p className="font-bold">{table.size} GB</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
