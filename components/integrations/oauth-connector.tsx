'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Lock, CheckCircle, XCircle } from 'lucide-react'

interface OAuthService {
  id: string
  name: string
  description: string
  icon: string
  connected: boolean
  scopes: string[]
}

const oauthServices: OAuthService[] = [
  {
    id: 'google',
    name: 'Google',
    description: 'Connect Google Workspace for calendar and email',
    icon: '🔵',
    connected: false,
    scopes: ['calendar', 'email']
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    description: 'Connect Microsoft 365 for productivity tools',
    icon: '🟦',
    connected: true,
    scopes: ['calendar', 'email', 'contacts']
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Send notifications to Slack channels',
    icon: '💬',
    connected: false,
    scopes: ['chat:write', 'channels:read']
  },
]

export function OAuthConnector() {
  const { toast } = useToast()

  const handleConnect = (service: OAuthService) => {
    toast({
      title: 'Redirecting...',
      description: `Opening ${service.name} authorization page`,
    })

    // Simulate OAuth flow
    setTimeout(() => {
      toast({
        title: '✅ Connected',
        description: `${service.name} has been connected successfully`,
      })
    }, 2000)
  }

  const handleDisconnect = (service: OAuthService) => {
    toast({
      title: 'Disconnected',
      description: `${service.name} has been disconnected`,
    })
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {oauthServices.map(service => (
        <Card key={service.id}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="text-3xl">{service.icon}</div>
                <div>
                  <CardTitle className="text-lg">{service.name}</CardTitle>
                  <CardDescription>{service.description}</CardDescription>
                </div>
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
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground mb-2">Required Permissions:</p>
              <div className="flex flex-wrap gap-1">
                {service.scopes.map(scope => (
                  <Badge key={scope} variant="outline" className="text-xs">
                    {scope}
                  </Badge>
                ))}
              </div>
            </div>
            {service.connected ? (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => handleDisconnect(service)}
              >
                Disconnect
              </Button>
            ) : (
              <Button
                className="w-full"
                onClick={() => handleConnect(service)}
              >
                <Lock className="w-4 h-4 mr-2" />
                Connect with {service.name}
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
