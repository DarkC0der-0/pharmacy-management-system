'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FileText, Search, Download, CheckCircle, XCircle, AlertCircle } from 'lucide-react'

interface LogEntry {
  id: string
  timestamp: string
  service: string
  event: string
  status: 'success' | 'error' | 'warning'
  message: string
  details?: string
}

const logs: LogEntry[] = [
  {
    id: '1',
    timestamp: '2024-01-15 10:30:45',
    service: 'Stripe',
    event: 'payment.completed',
    status: 'success',
    message: 'Payment processed successfully',
    details: 'Payment ID: pi_abc123, Amount: $125.50'
  },
  {
    id: '2',
    timestamp: '2024-01-15 10:28:12',
    service: 'SendGrid',
    event: 'email.sent',
    status: 'success',
    message: 'Email sent to customer',
    details: 'To: customer@example.com, Template: order_confirmation'
  },
  {
    id: '3',
    timestamp: '2024-01-15 10:25:33',
    service: 'Twilio',
    event: 'sms.failed',
    status: 'error',
    message: 'Failed to send SMS',
    details: 'Error: Invalid phone number format'
  },
  {
    id: '4',
    timestamp: '2024-01-15 10:20:15',
    service: 'AWS S3',
    event: 'file.uploaded',
    status: 'success',
    message: 'File uploaded successfully',
    details: 'File: prescription_123.pdf, Size: 2.5MB'
  },
  {
    id: '5',
    timestamp: '2024-01-15 10:15:08',
    service: 'Stripe',
    event: 'webhook.received',
    status: 'warning',
    message: 'Webhook signature verification warning',
    details: 'Signature valid but timestamp is old'
  },
]

export function IntegrationLogs() {
  const [searchQuery, setSearchQuery] = useState('')
  const [serviceFilter, setServiceFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.event.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesService = serviceFilter === 'all' || log.service === serviceFilter
    const matchesStatus = statusFilter === 'all' || log.status === statusFilter
    return matchesSearch && matchesService && matchesStatus
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge className="bg-green-500">Success</Badge>
      case 'error':
        return <Badge variant="destructive">Error</Badge>
      case 'warning':
        return <Badge className="bg-yellow-500">Warning</Badge>
      default:
        return null
    }
  }

  const exportLogs = () => {
    const csv = [
      ['Timestamp', 'Service', 'Event', 'Status', 'Message'],
      ...filteredLogs.map(log => [log.timestamp, log.service, log.event, log.status, log.message]),
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'integration-logs.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Integration Logs
            </CardTitle>
            <CardDescription>View and search integration activity logs</CardDescription>
          </div>
          <Button onClick={exportLogs} variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
            />
          </div>
          <Select value={serviceFilter} onValueChange={setServiceFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Service" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Services</SelectItem>
              <SelectItem value="Stripe">Stripe</SelectItem>
              <SelectItem value="SendGrid">SendGrid</SelectItem>
              <SelectItem value="Twilio">Twilio</SelectItem>
              <SelectItem value="AWS S3">AWS S3</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="success">Success</SelectItem>
              <SelectItem value="error">Error</SelectItem>
              <SelectItem value="warning">Warning</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Logs List */}
        <div className="space-y-2">
          {filteredLogs.map(log => (
            <div key={log.id} className="p-3 border rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getStatusIcon(log.status)}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{log.service}</span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground">{log.event}</span>
                    </div>
                    <p className="text-sm mt-1">{log.message}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {getStatusBadge(log.status)}
                  <span className="text-xs text-muted-foreground">{log.timestamp}</span>
                </div>
              </div>
              {log.details && (
                <div className="text-xs text-muted-foreground bg-muted p-2 rounded mt-2">
                  {log.details}
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredLogs.length === 0 && (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-muted-foreground">No logs found</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
