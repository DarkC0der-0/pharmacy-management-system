'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useState } from 'react'
import { useToast } from '@/hooks/use-toast'
import { Link2, CheckCircle, XCircle } from 'lucide-react'

interface ServiceConfig {
  name: string
  fields: Array<{ name: string; label: string; type: string; required: boolean }>
  connected: boolean
}

const SERVICES: Record<string, ServiceConfig> = {
  stripe: {
    name: 'Stripe',
    fields: [
      { name: 'publishable_key', label: 'Publishable Key', type: 'text', required: true },
      { name: 'secret_key', label: 'Secret Key', type: 'password', required: true },
    ],
    connected: true,
  },
  sendgrid: {
    name: 'SendGrid',
    fields: [
      { name: 'api_key', label: 'API Key', type: 'password', required: true },
      { name: 'from_email', label: 'From Email', type: 'email', required: true },
    ],
    connected: true,
  },
  twilio: {
    name: 'Twilio',
    fields: [
      { name: 'account_sid', label: 'Account SID', type: 'text', required: true },
      { name: 'auth_token', label: 'Auth Token', type: 'password', required: true },
      { name: 'phone_number', label: 'Phone Number', type: 'tel', required: true },
    ],
    connected: true,
  },
  aws: {
    name: 'AWS S3',
    fields: [
      { name: 'access_key', label: 'Access Key ID', type: 'text', required: true },
      { name: 'secret_key', label: 'Secret Access Key', type: 'password', required: true },
      { name: 'bucket', label: 'Bucket Name', type: 'text', required: true },
      { name: 'region', label: 'Region', type: 'text', required: true },
    ],
    connected: true,
  },
}

export function ServiceConnectors() {
  const { toast } = useToast()
  const [selectedService, setSelectedService] = useState<string | null>(null)
  const [formData, setFormData] = useState<Record<string, string>>({})

  const handleConnect = (serviceKey: string) => {
    toast({
      title: '✅ Service Connected',
      description: `${SERVICES[serviceKey].name} has been connected successfully`,
    })
    setSelectedService(null)
    setFormData({})
  }

  const handleDisconnect = (serviceKey: string) => {
    toast({
      title: 'Service Disconnected',
      description: `${SERVICES[serviceKey].name} has been disconnected`,
    })
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {Object.entries(SERVICES).map(([key, service]) => (
        <Card key={key}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Link2 className="w-5 h-5" />
                  {service.name}
                </CardTitle>
                <CardDescription>Configure {service.name} integration</CardDescription>
              </div>
              {service.connected ? (
                <Badge className="bg-green-500">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Connected
                </Badge>
              ) : (
                <Badge variant="outline">
                  <XCircle className="w-3 h-3 mr-1" />
                  Not Connected
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {selectedService === key ? (
              <div className="space-y-3">
                {service.fields.map(field => (
                  <div key={field.name} className="space-y-1">
                    <Label htmlFor={field.name}>
                      {field.label}
                      {field.required && <span className="text-red-500">*</span>}
                    </Label>
                    <Input
                      id={field.name}
                      type={field.type}
                      value={formData[field.name] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                    />
                  </div>
                ))}
                <div className="flex gap-2">
                  <Button onClick={() => handleConnect(key)} className="flex-1">
                    Connect
                  </Button>
                  <Button variant="outline" onClick={() => setSelectedService(null)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                {service.connected ? (
                  <>
                    <Button variant="outline" className="flex-1" onClick={() => setSelectedService(key)}>
                      Reconfigure
                    </Button>
                    <Button variant="outline" onClick={() => handleDisconnect(key)}>
                      Disconnect
                    </Button>
                  </>
                ) : (
                  <Button className="w-full" onClick={() => setSelectedService(key)}>
                    Connect
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
