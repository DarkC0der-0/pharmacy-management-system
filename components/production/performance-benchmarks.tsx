'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Zap, TrendingUp, TrendingDown } from 'lucide-react'

const benchmarkData = [
  { metric: 'Page Load', current: 1.2, target: 2.0, unit: 's' },
  { metric: 'API Response', current: 145, target: 200, unit: 'ms' },
  { metric: 'Database Query', current: 45, target: 100, unit: 'ms' },
  { metric: 'Cache Hit Rate', current: 94.5, target: 90, unit: '%' },
]

const performanceData = [
  { page: 'Dashboard', loadTime: 1.2, target: 2.0 },
  { page: 'Products', loadTime: 0.8, target: 2.0 },
  { page: 'Orders', loadTime: 1.5, target: 2.0 },
  { page: 'Customers', loadTime: 1.1, target: 2.0 },
  { page: 'Reports', loadTime: 2.3, target: 2.0 },
]

export function PerformanceBenchmarks() {
  return (
    <div className="space-y-6">
      {/* Benchmark Summary */}
      <div className="grid gap-4 md:grid-cols-4">
        {benchmarkData.map((benchmark, index) => {
          const isGood = benchmark.current <= benchmark.target
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{benchmark.metric}</CardTitle>
                {isGood ? (
                  <TrendingDown className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendingUp className="h-4 w-4 text-red-500" />
                )}
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${isGood ? 'text-green-600' : 'text-red-600'}`}>
                  {benchmark.current}{benchmark.unit}
                </div>
                <p className="text-xs text-muted-foreground">
                  Target: {benchmark.target}{benchmark.unit}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Performance Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Page Load Performance</CardTitle>
          <CardDescription>Load times vs targets for key pages</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="page" className="text-xs" />
              <YAxis className="text-xs" label={{ value: 'seconds', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="loadTime" fill="hsl(var(--primary))" name="Current" />
              <Bar dataKey="target" fill="#10b981" name="Target" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Detailed Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Metrics</CardTitle>
          <CardDescription>Detailed performance analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {benchmarkData.map((benchmark, index) => {
              const isGood = benchmark.current <= benchmark.target
              const percentage = (benchmark.current / benchmark.target) * 100
              return (
                <div key={index} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      <span className="font-medium">{benchmark.metric}</span>
                    </div>
                    <Badge className={isGood ? 'bg-green-500' : 'bg-red-500'}>
                      {isGood ? 'Pass' : 'Needs Improvement'}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs mb-1">Current</p>
                      <p className="font-semibold">{benchmark.current}{benchmark.unit}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs mb-1">Target</p>
                      <p className="font-semibold">{benchmark.target}{benchmark.unit}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs mb-1">Performance</p>
                      <p className={`font-semibold ${isGood ? 'text-green-600' : 'text-red-600'}`}>
                        {percentage.toFixed(0)}%
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
