'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plug, CheckCircle, XCircle, Settings, Plus } from 'lucide-react'

interface Integration {
  id: string
  name: string
  description: string
  status: 'active' | 'inactive' | 'error'
  category: string
  icon: string
  lastSync?: string
}

const integrations: Integration[] = [
  {
    id: '1',
    name: 'Stripe',
    description: 'Payment processing',
    status: 'active',
    category: 'payment',
    icon: '💳',
    lastSync: '2 minutes ago'
  },
  {
    id: '2',
    name: 'SendGrid',
    description: 'Email delivery',
    status: 'active',
    category: 'communication',
    icon: '📧',
    lastSync: '5 minutes ago'
  },
  {
    id: '3',
    name: 'Twilio',
    description: 'SMS messaging',
    status: 'active',
    category: 'communication',
    icon: '📱',
    lastSync: '1 hour ago'
  },
  {
    id: '4',
    name: 'AWS S3',
    description: 'File storage',
    status: 'active',
    category: 'storage',
    icon: '☁️',
    lastSync: '10 minutes ago'
  },
  {
    id: '5',
    name: 'Google Analytics',
    description: 'Web analytics',
    status: 'inactive',
    category: 'analytics',
    icon: '📊',
  },
  {
    id: '6',
    name: 'Slack',
    description: 'Team notifications',
    status: 'error',
    category: 'communication',
    icon: '💬',
    lastSync: '2 days ago'
  },
]

export default function IntegrationsPage() {
  const [selectedCategory, setSelectedCategory] = useState('all')

  const filteredIntegrations = selectedCategory === 'all'
    ? integrations
    : integrations.filter(i => i.category === selectedCategory)

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" /> Active</Badge>
      case 'inactive':
        return <Badge variant="outline">Inactive</Badge>
      case 'error':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" /> Error</Badge>
      default:
        return null
    }
  }

  const activeCount = integrations.filter(i => i.status === 'active').length
  const errorCount = integrations.filter(i => i.status === 'error').length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Plug className="w-8 h-8" />
            Integrations
          </h1>
          <p className="text-muted-foreground">Manage external service connections</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Add Integration
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Integrations</CardTitle>
            <Plug className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{integrations.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Errors</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{errorCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Integrations List */}
      <Tabs defaultValue="all" onValueChange={setSelectedCategory}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="payment">Payment</TabsTrigger>
          <TabsTrigger value="communication">Communication</TabsTrigger>
          <TabsTrigger value="storage">Storage</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedCategory} className="space-y-4 mt-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredIntegrations.map(integration => (
              <Card key={integration.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">{integration.icon}</div>
                      <div>
                        <CardTitle className="text-lg">{integration.name}</CardTitle>
                        <CardDescription>{integration.description}</CardDescription>
                      </div>
                    </div>
                    {getStatusBadge(integration.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {integration.lastSync && (
                      <p className="text-xs text-muted-foreground">
                        Last sync: {integration.lastSync}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1">
                        <Settings className="w-4 h-4 mr-2" />
                        Configure
                      </Button>
                      {integration.status === 'active' && (
                        <Button size="sm" variant="outline">
                          Test
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
