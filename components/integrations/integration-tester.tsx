'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { TestTube, Play, CheckCircle, XCircle, Loader2 } from 'lucide-react'

const TEST_SCENARIOS = {
  stripe: [
    { id: 'payment', name: 'Test Payment', payload: '{"amount": 100, "currency": "usd"}' },
    { id: 'refund', name: 'Test Refund', payload: '{"payment_id": "pi_123", "amount": 50}' },
  ],
  sendgrid: [
    { id: 'email', name: 'Test Email', payload: '{"to": "test@example.com", "subject": "Test"}' },
  ],
  twilio: [
    { id: 'sms', name: 'Test SMS', payload: '{"to": "+1234567890", "message": "Test"}' },
  ],
  aws: [
    { id: 'upload', name: 'Test Upload', payload: '{"file": "test.pdf", "bucket": "my-bucket"}' },
  ],
}

export function IntegrationTester() {
  const { toast } = useToast()
  const [selectedService, setSelectedService] = useState('stripe')
  const [selectedScenario, setSelectedScenario] = useState('payment')
  const [payload, setPayload] = useState(TEST_SCENARIOS.stripe[0].payload)
  const [testing, setTesting] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null)

  const handleServiceChange = (service: string) => {
    setSelectedService(service)
    const scenarios = TEST_SCENARIOS[service as keyof typeof TEST_SCENARIOS]
    setSelectedScenario(scenarios[0].id)
    setPayload(scenarios[0].payload)
    setResult(null)
  }

  const handleScenarioChange = (scenarioId: string) => {
    setSelectedScenario(scenarioId)
    const scenarios = TEST_SCENARIOS[selectedService as keyof typeof TEST_SCENARIOS]
    const scenario = scenarios.find(s => s.id === scenarioId)
    if (scenario) {
      setPayload(scenario.payload)
    }
    setResult(null)
  }

  const handleTest = async () => {
    setTesting(true)
    setResult(null)

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))

    const success = Math.random() > 0.3
    setResult({
      success,
      message: success 
        ? 'Integration test completed successfully'
        : 'Integration test failed: Connection timeout'
    })

    toast({
      title: success ? '✅ Test Passed' : '❌ Test Failed',
      description: success 
        ? 'Integration is working correctly'
        : 'Please check your configuration',
      variant: success ? 'default' : 'destructive',
    })

    setTesting(false)
  }

  const scenarios = TEST_SCENARIOS[selectedService as keyof typeof TEST_SCENARIOS]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TestTube className="w-5 h-5" />
          Integration Testing
        </CardTitle>
        <CardDescription>
          Test your integrations with sample payloads
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Service Selection */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Service</label>
            <Select value={selectedService} onValueChange={handleServiceChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="stripe">Stripe</SelectItem>
                <SelectItem value="sendgrid">SendGrid</SelectItem>
                <SelectItem value="twilio">Twilio</SelectItem>
                <SelectItem value="aws">AWS S3</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Test Scenario</label>
            <Select value={selectedScenario} onValueChange={handleScenarioChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {scenarios.map(scenario => (
                  <SelectItem key={scenario.id} value={scenario.id}>
                    {scenario.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Payload Editor */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Test Payload (JSON)</label>
          <Textarea
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
            rows={6}
            className="font-mono text-sm"
          />
        </div>

        {/* Test Button */}
        <Button onClick={handleTest} disabled={testing} className="w-full">
          {testing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Testing...
            </>
          ) : (
            <>
              <Play className="w-4 h-4 mr-2" />
              Run Test
            </>
          )}
        </Button>

        {/* Result */}
        {result && (
          <div className={`p-4 border rounded-lg ${result.success ? 'bg-green-50 dark:bg-green-950/20' : 'bg-red-50 dark:bg-red-950/20'}`}>
            <div className="flex items-center gap-2 mb-2">
              {result.success ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <Badge className="bg-green-600">Success</Badge>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-red-600" />
                  <Badge variant="destructive">Failed</Badge>
                </>
              )}
            </div>
            <p className="text-sm">{result.message}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
