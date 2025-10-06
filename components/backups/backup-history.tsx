'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { History, Download, Trash2, CheckCircle, XCircle, Search, RefreshCw } from 'lucide-react'

interface Backup {
  id: string
  timestamp: string
  size: string
  status: 'completed' | 'failed' | 'in_progress'
  type: 'full' | 'incremental'
  location: string
}

const mockBackups: Backup[] = [
  { id: '1', timestamp: '2024-01-15 14:30:00', size: '2.4 GB', status: 'completed', type: 'full', location: 'AWS S3' },
  { id: '2', timestamp: '2024-01-15 02:00:00', size: '450 MB', status: 'completed', type: 'incremental', location: 'AWS S3' },
  { id: '3', timestamp: '2024-01-14 14:30:00', size: '2.3 GB', status: 'completed', type: 'full', location: 'AWS S3' },
  { id: '4', timestamp: '2024-01-14 02:00:00', size: '420 MB', status: 'failed', type: 'incremental', location: 'AWS S3' },
]

export function BackupHistory() {
  const [backups, setBackups] = useState<Backup[]>(mockBackups)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredBackups = backups.filter(backup => {
    const matchesSearch = backup.id.includes(searchQuery) || backup.timestamp.includes(searchQuery)
    const matchesStatus = statusFilter === 'all' || backup.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" /> Completed</Badge>
      case 'failed':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" /> Failed</Badge>
      case 'in_progress':
        return <Badge variant="outline">In Progress</Badge>
      default:
        return null
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5" />
              Backup History
            </CardTitle>
            <CardDescription>View and manage backup history</CardDescription>
          </div>
          <Button variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search backups..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Backup List */}
        <div className="space-y-2">
          {filteredBackups.map(backup => (
            <div key={backup.id} className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div>
                    <p className="font-medium">Backup #{backup.id}</p>
                    <p className="text-sm text-muted-foreground">{backup.timestamp}</p>
                  </div>
                  <Badge variant="outline">{backup.type}</Badge>
                </div>
                {getStatusBadge(backup.status)}
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-4 text-muted-foreground">
                  <span>Size: {backup.size}</span>
                  <span>•</span>
                  <span>Location: {backup.location}</span>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm">
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
