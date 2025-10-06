'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { useToast } from '@/hooks/use-toast'
import { Webhook, Plus, Trash2, Send } from 'lucide-react'

interface WebhookConfig {
  id: string
  url: string
  events: string[]
  active: boolean
  secret: string
}

const AVAILABLE_EVENTS = [
  'order.created',
  'order.updated',
  'payment.completed',
  'payment.failed',
  'inventory.low_stock',
  'prescription.ready',
]

export function WebhookConfig() {
  const { toast } = useToast()
  const [webhooks, setWebhooks] = useState<WebhookConfig[]>([
    {
      id: '1',
      url: 'https://api.example.com/webhooks',
      events: ['order.created', 'payment.completed'],
      active: true,
      secret: 'whsec_abc123...',
    },
  ])
  const [newUrl, setNewUrl] = useState('')
  const [selectedEvents, setSelectedEvents] = useState<string[]>([])

  const handleCreate = () => {
    if (!newUrl || selectedEvents.length === 0) {
      toast({
        title: 'Missing Information',
        description: 'Please enter a URL and select at least one event',
        variant: 'destructive',
      })
      return
    }

    const newWebhook: WebhookConfig = {
      id: Date.now().toString(),
      url: newUrl,
      events: selectedEvents,
      active: true,
      secret: `whsec_${Math.random().toString(36).substring(2, 15)}`,
    }

    setWebhooks([...webhooks, newWebhook])
    setNewUrl('')
    setSelectedEvents([])
    toast({
      title: '✅ Webhook Created',
      description: 'Your webhook has been configured',
    })
  }

  const handleTest = async (webhook: WebhookConfig) => {
    toast({
      title: 'Testing Webhook',
      description: 'Sending test payload...',
    })

    // Simulate test
    setTimeout(() => {
      toast({
        title: '✅ Test Successful',
        description: 'Webhook received the test payload',
      })
    }, 1500)
  }

  const handleDelete = (id: string) => {
    setWebhooks(webhooks.filter(w => w.id !== id))
    toast({
      title: 'Webhook Deleted',
      description: 'Webhook configuration removed',
    })
  }

  const toggleActive = (id: string) => {
    setWebhooks(webhooks.map(w => 
      w.id === id ? { ...w, active: !w.active } : w
    ))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Webhook className="w-5 h-5" />
          Webhook Configuration
        </CardTitle>
        <CardDescription>
          Configure webhooks to receive real-time event notifications
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Create New Webhook */}
        <div className="space-y-3 p-4 border rounded-lg">
          <h4 className="font-medium">Add New Webhook</h4>
          
          <div className="space-y-2">
            <Label>Webhook URL</Label>
            <Input
              placeholder="https://your-domain.com/webhooks"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Events to Subscribe</Label>
            <div className="grid grid-cols-2 gap-2">
              {AVAILABLE_EVENTS.map(event => (
                <div key={event} className="flex items-center space-x-2">
                  <Checkbox
                    id={event}
                    checked={selectedEvents.includes(event)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedEvents([...selectedEvents, event])
                      } else {
                        setSelectedEvents(selectedEvents.filter(e => e !== event))
                      }
                    }}
                  />
                  <label htmlFor={event} className="text-sm cursor-pointer">
                    {event}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <Button onClick={handleCreate} className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Create Webhook
          </Button>
        </div>

        {/* Existing Webhooks */}
        <div className="space-y-3">
          {webhooks.map(webhook => (
            <div key={webhook.id} className="p-4 border rounded-lg space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium">{webhook.url}</h4>
                    <Badge variant={webhook.active ? 'default' : 'outline'}>
                      {webhook.active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {webhook.events.map(event => (
                      <Badge key={event} variant="outline" className="text-xs">
                        {event}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Signing Secret</Label>
                <div className="font-mono text-xs bg-muted p-2 rounded">
                  {webhook.secret}
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleTest(webhook)}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Test
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleActive(webhook.id)}
                >
                  {webhook.active ? 'Disable' : 'Enable'}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDelete(webhook.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {webhooks.length === 0 && (
          <div className="text-center py-8">
            <Webhook className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-muted-foreground">No webhooks configured</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
