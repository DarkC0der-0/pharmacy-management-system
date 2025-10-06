'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Activity, CheckCircle, XCircle, Clock } from 'lucide-react'

const endpointData = [
  { endpoint: '/api/products', requests: 2450, avgTime: 145, errors: 2 },
  { endpoint: '/api/orders', requests: 1820, avgTime: 230, errors: 5 },
  { endpoint: '/api/customers', requests: 1560, avgTime: 180, errors: 1 },
  { endpoint: '/api/inventory', requests: 980, avgTime: 210, errors: 3 },
  { endpoint: '/api/payments', requests: 750, avgTime: 320, errors: 8 },
]

export function ApiMonitoring() {
  const totalRequests = endpointData.reduce((sum, item) => sum + item.requests, 0)
  const totalErrors = endpointData.reduce((sum, item) => sum + item.errors, 0)
  const avgResponseTime = endpointData.reduce((sum, item) => sum + item.avgTime, 0) / endpointData.length

  return (
    <div className="space-y-6">
      {/* API Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRequests.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Last hour</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgResponseTime.toFixed(0)}ms</div>
            <p className="text-xs text-green-600">Within target</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {((1 - totalErrors / totalRequests) * 100).toFixed(2)}%
            </div>
            <p className="text-xs text-green-600">Above target</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Errors</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalErrors}</div>
            <p className="text-xs text-muted-foreground">Last hour</p>
          </CardContent>
        </Card>
      </div>

      {/* Endpoint Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Endpoint Performance</CardTitle>
          <CardDescription>Request volume and response time by endpoint</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={endpointData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="endpoint" className="text-xs" angle={-45} textAnchor="end" height={80} />
              <YAxis className="text-xs" />
              <Tooltip />
              <Legend />
              <Bar dataKey="requests" fill="hsl(var(--primary))" name="Requests" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Endpoint Details */}
      <Card>
        <CardHeader>
          <CardTitle>Endpoint Details</CardTitle>
          <CardDescription>Detailed metrics for each API endpoint</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {endpointData.map((endpoint, index) => (
              <div key={index} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <code className="text-sm font-mono">{endpoint.endpoint}</code>
                  <Badge variant={endpoint.errors > 5 ? 'destructive' : 'outline'}>
                    {endpoint.errors} errors
                  </Badge>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Requests</p>
                    <p className="font-semibold">{endpoint.requests.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Avg Response</p>
                    <p className="font-semibold">{endpoint.avgTime}ms</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Success Rate</p>
                    <p className="font-semibold">
                      {((1 - endpoint.errors / endpoint.requests) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
