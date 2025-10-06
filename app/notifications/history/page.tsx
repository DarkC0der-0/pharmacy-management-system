'use client'

import { useState, useEffect } from 'react'
import { djangoClient } from '@/lib/django-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Mail, MessageSquare, Search, Filter, RefreshCw, CheckCircle, XCircle, Clock, Loader2 } from 'lucide-react'

interface Notification {
  id: string
  type: 'email' | 'sms'
  recipient: string
  subject?: string
  message: string
  status: 'pending' | 'sent' | 'delivered' | 'failed'
  sent_at?: string
  delivered_at?: string
  error_message?: string
  template?: string
}

export default function NotificationHistoryPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      const result = await djangoClient.getNotificationHistory({
        search: searchQuery || undefined,
        type: typeFilter !== 'all' ? typeFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
      })
      setNotifications(result.notifications)
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [searchQuery, typeFilter, statusFilter])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'delivered':
        return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" /> Delivered</Badge>
      case 'sent':
        return <Badge className="bg-blue-500"><CheckCircle className="w-3 h-3 mr-1" /> Sent</Badge>
      case 'pending':
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>
      case 'failed':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" /> Failed</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getTypeIcon = (type: string) => {
    return type === 'email' ? <Mail className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />
  }

  const filteredNotifications = notifications.filter(n => {
    const matchesSearch = n.recipient.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         n.message.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesSearch
  })

  const emailNotifications = filteredNotifications.filter(n => n.type === 'email')
  const smsNotifications = filteredNotifications.filter(n => n.type === 'sms')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Notification History</h1>
        <p className="text-muted-foreground">View all sent emails and SMS messages</p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search notifications..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="sms">SMS</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={fetchNotifications} variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notifications List */}
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All ({filteredNotifications.length})</TabsTrigger>
          <TabsTrigger value="email">Email ({emailNotifications.length})</TabsTrigger>
          <TabsTrigger value="sms">SMS ({smsNotifications.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4 mt-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : filteredNotifications.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-muted-foreground">No notifications found</p>
              </CardContent>
            </Card>
          ) : (
            filteredNotifications.map(notification => (
              <Card key={notification.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getTypeIcon(notification.type)}
                      <div>
                        <CardTitle className="text-base">{notification.recipient}</CardTitle>
                        <CardDescription>
                          {notification.subject || notification.template}
                        </CardDescription>
                      </div>
                    </div>
                    {getStatusBadge(notification.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm mb-3">{notification.message}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    {notification.sent_at && (
                      <span>Sent: {new Date(notification.sent_at).toLocaleString()}</span>
                    )}
                    {notification.delivered_at && (
                      <span>Delivered: {new Date(notification.delivered_at).toLocaleString()}</span>
                    )}
                  </div>
                  {notification.error_message && (
                    <p className="text-sm text-red-500 mt-2">Error: {notification.error_message}</p>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="email" className="space-y-4 mt-4">
          {emailNotifications.map(notification => (
            <Card key={notification.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4" />
                    <div>
                      <CardTitle className="text-base">{notification.recipient}</CardTitle>
                      <CardDescription>{notification.subject}</CardDescription>
                    </div>
                  </div>
                  {getStatusBadge(notification.status)}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{notification.message}</p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="sms" className="space-y-4 mt-4">
          {smsNotifications.map(notification => (
            <Card key={notification.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-4 h-4" />
                    <CardTitle className="text-base">{notification.recipient}</CardTitle>
                  </div>
                  {getStatusBadge(notification.status)}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{notification.message}</p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
