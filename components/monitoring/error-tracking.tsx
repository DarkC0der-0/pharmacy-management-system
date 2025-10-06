'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useState } from 'react'
import { AlertTriangle, XCircle, AlertCircle, Search, Eye } from 'lucide-react'

interface ErrorLog {
  id: string
  timestamp: string
  level: 'error' | 'warning' | 'critical'
  message: string
  source: string
  count: number
}

const mockErrors: ErrorLog[] = [
  { id: '1', timestamp: '2024-01-15 14:30:22', level: 'error', message: 'Database connection timeout', source: '/api/products', count: 3 },
  { id: '2', timestamp: '2024-01-15 14:25:15', level: 'warning', message: 'Slow query detected (>1s)', source: '/api/orders', count: 1 },
  { id: '3', timestamp: '2024-01-15 14:20:08', level: 'critical', message: 'Payment gateway unreachable', source: '/api/payments', count: 5 },
  { id: '4', timestamp: '2024-01-15 14:15:42', level: 'error', message: 'File upload failed', source: '/api/upload', count: 2 },
]

export function ErrorTracking() {
  const [errors] = useState<ErrorLog[]>(mockErrors)
  const [searchQuery, setSearchQuery] = useState('')
  const [levelFilter, setLevelFilter] = useState('all')

  const filteredErrors = errors.filter(error => {
    const matchesSearch = error.message.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesLevel = levelFilter === 'all' || error.level === levelFilter
    return matchesSearch && matchesLevel
  })

  const getLevelBadge = (level: string) => {
    switch (level) {
      case 'critical':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" /> Critical</Badge>
      case 'error':
        return <Badge className="bg-red-500"><AlertTriangle className="w-3 h-3 mr-1" /> Error</Badge>
      case 'warning':
        return <Badge className="bg-yellow-500"><AlertCircle className="w-3 h-3 mr-1" /> Warning</Badge>
      default:
        return null
    }
  }

  const criticalCount = errors.filter(e => e.level === 'critical').length
  const errorCount = errors.filter(e => e.level === 'error').length
  const warningCount = errors.filter(e => e.level === 'warning').length

  return (
    <div className="space-y-6">
      {/* Error Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Errors</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{criticalCount}</div>
            <p className="text-xs text-red-600">Requires immediate attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Errors</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{errorCount}</div>
            <p className="text-xs text-muted-foreground">Last 24 hours</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Warnings</CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{warningCount}</div>
            <p className="text-xs text-muted-foreground">Last 24 hours</p>
          </CardContent>
        </Card>
      </div>

      {/* Error List */}
      <Card>
        <CardHeader>
          <CardTitle>Error Logs</CardTitle>
          <CardDescription>Recent errors and warnings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search errors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={levelFilter} onValueChange={setLevelFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="error">Error</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Error Items */}
          <div className="space-y-2">
            {filteredErrors.map(error => (
              <div key={error.id} className="p-4 border rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {getLevelBadge(error.level)}
                      {error.count > 1 && (
                        <Badge variant="outline" className="text-xs">
                          {error.count}x
                        </Badge>
                      )}
                    </div>
                    <p className="font-medium text-sm">{error.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {error.source} • {error.timestamp}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
