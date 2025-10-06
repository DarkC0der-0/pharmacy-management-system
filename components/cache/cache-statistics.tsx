'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { TrendingUp, Database, Zap } from 'lucide-react'

const hitRateData = [
  { time: '00:00', hits: 450, misses: 25 },
  { time: '04:00', hits: 380, misses: 18 },
  { time: '08:00', hits: 620, misses: 35 },
  { time: '12:00', hits: 890, misses: 48 },
  { time: '16:00', hits: 750, misses: 42 },
  { time: '20:00', hits: 580, misses: 30 },
]

const namespaceData = [
  { name: 'products', keys: 450, color: '#3b82f6' },
  { name: 'customers', keys: 320, color: '#10b981' },
  { name: 'orders', keys: 280, color: '#f59e0b' },
  { name: 'inventory', keys: 234, color: '#ef4444' },
]

const memoryData = [
  { category: 'Products', size: 85 },
  { category: 'Customers', size: 62 },
  { category: 'Orders', size: 48 },
  { category: 'Sessions', size: 35 },
  { category: 'Other', size: 26 },
]

export function CacheStatistics() {
  const totalHits = hitRateData.reduce((sum, item) => sum + item.hits, 0)
  const totalMisses = hitRateData.reduce((sum, item) => sum + item.misses, 0)
  const hitRate = (totalHits / (totalHits + totalMisses)) * 100

  return (
    <div className="space-y-6">
      {/* Hit Rate Trend */}
      <Card>
        <CardHeader>
          <CardTitle>Cache Hit Rate</CardTitle>
          <CardDescription>Hits vs misses over the last 24 hours</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={hitRateData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="time" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="hits" stroke="#10b981" strokeWidth={2} name="Hits" />
              <Line type="monotone" dataKey="misses" stroke="#ef4444" strokeWidth={2} name="Misses" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Keys by Namespace */}
        <Card>
          <CardHeader>
            <CardTitle>Keys by Namespace</CardTitle>
            <CardDescription>Distribution of cached keys</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={namespaceData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="keys"
                >
                  {namespaceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Memory Usage */}
        <Card>
          <CardHeader>
            <CardTitle>Memory Usage by Category</CardTitle>
            <CardDescription>Cache memory distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={memoryData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="category" className="text-xs" />
                <YAxis className="text-xs" label={{ value: 'MB', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Bar dataKey="size" fill="hsl(var(--primary))" name="Memory (MB)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Hit Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{hitRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              {totalHits.toLocaleString()} hits / {totalMisses.toLocaleString()} misses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Keys</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{namespaceData.reduce((sum, n) => sum + n.keys, 0)}</div>
            <p className="text-xs text-muted-foreground">Across {namespaceData.length} namespaces</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Memory</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{memoryData.reduce((sum, m) => sum + m.size, 0)} MB</div>
            <p className="text-xs text-muted-foreground">50% of allocated memory</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
