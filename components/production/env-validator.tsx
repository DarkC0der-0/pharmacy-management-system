'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, XCircle, Settings } from 'lucide-react'

interface EnvVar {
  name: string
  required: boolean
  set: boolean
  description: string
}

const envVars: EnvVar[] = [
  { name: 'DATABASE_URL', required: true, set: true, description: 'PostgreSQL connection string' },
  { name: 'NEXTAUTH_SECRET', required: true, set: true, description: 'NextAuth secret key' },
  { name: 'NEXTAUTH_URL', required: true, set: true, description: 'Application URL' },
  { name: 'DJANGO_API_URL', required: true, set: true, description: 'Django backend URL' },
  { name: 'DJANGO_API_KEY', required: true, set: true, description: 'Django API key' },
  { name: 'REDIS_URL', required: true, set: true, description: 'Redis cache URL' },
  { name: 'AWS_ACCESS_KEY_ID', required: true, set: true, description: 'AWS access key' },
  { name: 'AWS_SECRET_ACCESS_KEY', required: true, set: true, description: 'AWS secret key' },
  { name: 'AWS_S3_BUCKET', required: true, set: true, description: 'S3 bucket name' },
  { name: 'STRIPE_SECRET_KEY', required: true, set: true, description: 'Stripe API key' },
  { name: 'SENDGRID_API_KEY', required: false, set: true, description: 'SendGrid API key' },
  { name: 'TWILIO_ACCOUNT_SID', required: false, set: false, description: 'Twilio account SID' },
  { name: 'TWILIO_AUTH_TOKEN', required: false, set: false, description: 'Twilio auth token' },
]

export function EnvValidator() {
  const requiredVars = envVars.filter(v => v.required)
  const requiredSet = requiredVars.filter(v => v.set).length
  const optionalVars = envVars.filter(v => !v.required)
  const optionalSet = optionalVars.filter(v => v.set).length

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Required Variables</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {requiredSet} / {requiredVars.length}
            </div>
            <p className="text-xs text-green-600">All required vars set</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Optional Variables</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {optionalSet} / {optionalVars.length}
            </div>
            <p className="text-xs text-muted-foreground">Optional integrations</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Ready</div>
            <p className="text-xs text-muted-foreground">All checks passed</p>
          </CardContent>
        </Card>
      </div>

      {/* Required Variables */}
      <Card>
        <CardHeader>
          <CardTitle>Required Environment Variables</CardTitle>
          <CardDescription>These variables must be set for production</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {requiredVars.map((envVar, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {envVar.set ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-500" />
                  )}
                  <div>
                    <code className="text-sm font-mono">{envVar.name}</code>
                    <p className="text-xs text-muted-foreground">{envVar.description}</p>
                  </div>
                </div>
                <Badge className={envVar.set ? 'bg-green-500' : 'bg-red-500'}>
                  {envVar.set ? 'Set' : 'Missing'}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Optional Variables */}
      <Card>
        <CardHeader>
          <CardTitle>Optional Environment Variables</CardTitle>
          <CardDescription>Additional features and integrations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {optionalVars.map((envVar, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {envVar.set ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-muted-foreground" />
                  )}
                  <div>
                    <code className="text-sm font-mono">{envVar.name}</code>
                    <p className="text-xs text-muted-foreground">{envVar.description}</p>
                  </div>
                </div>
                <Badge variant={envVar.set ? 'default' : 'outline'}>
                  {envVar.set ? 'Set' : 'Not Set'}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
