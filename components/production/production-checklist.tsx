'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, XCircle, AlertTriangle, Loader2 } from 'lucide-react'
import { useState } from 'react'

interface ChecklistItem {
  id: string
  category: string
  item: string
  status: 'passed' | 'failed' | 'warning' | 'pending'
  description: string
}

const checklistItems: ChecklistItem[] = [
  { id: '1', category: 'Environment', item: 'Environment variables configured', status: 'passed', description: 'All required env vars are set' },
  { id: '2', category: 'Environment', item: 'Database connection', status: 'passed', description: 'Database is accessible' },
  { id: '3', category: 'Environment', item: 'Redis cache connection', status: 'passed', description: 'Cache server is running' },
  { id: '4', category: 'Security', item: 'HTTPS enabled', status: 'passed', description: 'SSL certificates configured' },
  { id: '5', category: 'Security', item: 'API keys secured', status: 'passed', description: 'No hardcoded secrets' },
  { id: '6', category: 'Security', item: 'CORS configured', status: 'warning', description: 'Review CORS settings' },
  { id: '7', category: 'Performance', item: 'Caching enabled', status: 'passed', description: 'Redis cache active' },
  { id: '8', category: 'Performance', item: 'CDN configured', status: 'warning', description: 'Consider CDN for static assets' },
  { id: '9', category: 'Monitoring', item: 'Error tracking', status: 'passed', description: 'Error monitoring active' },
  { id: '10', category: 'Monitoring', item: 'Performance monitoring', status: 'passed', description: 'APM configured' },
  { id: '11', category: 'Backup', item: 'Automated backups', status: 'passed', description: 'Daily backups scheduled' },
  { id: '12', category: 'Backup', item: 'Backup verification', status: 'passed', description: 'Backups tested' },
]

export function ProductionChecklist() {
  const [items] = useState<ChecklistItem[]>(checklistItems)

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />
      case 'pending':
        return <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'passed':
        return <Badge className="bg-green-500">Passed</Badge>
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>
      case 'warning':
        return <Badge className="bg-yellow-500">Warning</Badge>
      case 'pending':
        return <Badge variant="outline">Pending</Badge>
      default:
        return null
    }
  }

  const categories = Array.from(new Set(items.map(item => item.category)))
  const passedCount = items.filter(i => i.status === 'passed').length
  const failedCount = items.filter(i => i.status === 'failed').length
  const warningCount = items.filter(i => i.status === 'warning').length
  const completionRate = (passedCount / items.length) * 100

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionRate.toFixed(0)}%</div>
            <p className="text-xs text-muted-foreground">{passedCount} of {items.length} checks</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Passed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{passedCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Warnings</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{warningCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{failedCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Checklist by Category */}
      {categories.map(category => (
        <Card key={category}>
          <CardHeader>
            <CardTitle>{category}</CardTitle>
            <CardDescription>
              {items.filter(i => i.category === category && i.status === 'passed').length} of{' '}
              {items.filter(i => i.category === category).length} checks passed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {items
                .filter(item => item.category === category)
                .map(item => (
                  <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(item.status)}
                      <div>
                        <p className="font-medium text-sm">{item.item}</p>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                    {getStatusBadge(item.status)}
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
