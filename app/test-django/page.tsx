'use client'

import { useState } from 'react'
import { testDjangoConnection, quickTest, type ConnectionTestResult } from '@/lib/test-django-connection'
import { djangoClient } from '@/lib/django-client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function TestDjangoPage() {
  const [testResults, setTestResults] = useState<ConnectionTestResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [quickTestResult, setQuickTestResult] = useState<boolean | null>(null)

  const runQuickTest = async () => {
    setLoading(true)
    try {
      const result = await quickTest()
      setQuickTestResult(result)
    } catch (error) {
      console.error('Quick test error:', error)
      setQuickTestResult(false)
    } finally {
      setLoading(false)
    }
  }

  const runFullTest = async () => {
    setLoading(true)
    try {
      const results = await testDjangoConnection()
      setTestResults(results)
    } catch (error) {
      console.error('Full test error:', error)
    } finally {
      setLoading(false)
    }
  }

  const testHealthCheck = async () => {
    setLoading(true)
    try {
      const health = await djangoClient.healthCheck()
      console.log('Health check result:', health)
      alert(`Django Status: ${health.status}\nServices: ${JSON.stringify(health.services, null, 2)}`)
    } catch (error) {
      console.error('Health check error:', error)
      alert(`Health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  const getRequestStats = () => {
    const stats = djangoClient.getRequestStats()
    alert(`Request Statistics:
Total Requests: ${stats.total}
Errors: ${stats.errors}
Success Rate: ${stats.successRate.toFixed(1)}%
Avg Duration: ${stats.avgDuration}ms`)
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Django Connection Test</h1>
        <p className="text-muted-foreground mt-2">
          Test the connection between Next.js and Django backend
        </p>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Tests</CardTitle>
          <CardDescription>Run quick tests to verify Django connection</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 flex-wrap">
            <Button onClick={runQuickTest} disabled={loading}>
              Quick Test
            </Button>
            <Button onClick={runFullTest} disabled={loading} variant="outline">
              Full Test Suite
            </Button>
            <Button onClick={testHealthCheck} disabled={loading} variant="outline">
              Health Check
            </Button>
            <Button onClick={getRequestStats} variant="outline">
              Request Stats
            </Button>
          </div>

          {quickTestResult !== null && (
            <div className="mt-4">
              <Badge variant={quickTestResult ? 'default' : 'destructive'}>
                {quickTestResult ? '✅ Django is available' : '❌ Django is not available'}
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test Results */}
      {testResults && (
        <Card>
          <CardHeader>
            <CardTitle>Test Results</CardTitle>
            <CardDescription>
              Overall Status:{' '}
              <Badge
                variant={
                  testResults.overall === 'success'
                    ? 'default'
                    : testResults.overall === 'partial'
                    ? 'secondary'
                    : 'destructive'
                }
              >
                {testResults.overall.toUpperCase()}
              </Badge>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {testResults.tests.map((test, index) => (
                <div key={index} className="border-l-4 pl-4 py-2" style={{
                  borderColor: test.status === 'pass' ? '#22c55e' : test.status === 'fail' ? '#ef4444' : '#94a3b8'
                }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">
                        {test.status === 'pass' ? '✅' : test.status === 'fail' ? '❌' : '⏭️'}
                      </span>
                      <span className="font-semibold">{test.name}</span>
                      {test.duration && (
                        <Badge variant="outline" className="text-xs">
                          {test.duration}ms
                        </Badge>
                      )}
                    </div>
                    <Badge variant={test.status === 'pass' ? 'default' : test.status === 'fail' ? 'destructive' : 'secondary'}>
                      {test.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{test.message}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Environment Info */}
      <Card>
        <CardHeader>
          <CardTitle>Environment Configuration</CardTitle>
          <CardDescription>Current Django configuration</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 font-mono text-sm">
            <div>
              <span className="text-muted-foreground">API URL:</span>{' '}
              <span className="font-semibold">{process.env.NEXT_PUBLIC_DJANGO_API_URL || 'Not set'}</span>
            </div>
            <div>
              <span className="text-muted-foreground">WebSocket URL:</span>{' '}
              <span className="font-semibold">{process.env.NEXT_PUBLIC_DJANGO_WS_URL || 'Not set'}</span>
            </div>
            <div>
              <span className="text-muted-foreground">API Key:</span>{' '}
              <span className="font-semibold">{process.env.DJANGO_API_KEY ? '✅ Set' : '❌ Not set'}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Setup Instructions</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <ol>
            <li>Ensure Django backend is running on port 8000</li>
            <li>Check <code>.env.local</code> has required variables</li>
            <li>Run "Quick Test" to verify connection</li>
            <li>Run "Full Test Suite" for comprehensive testing</li>
          </ol>
          <p className="text-sm text-muted-foreground mt-4">
            See <code>ENV_SETUP.md</code> for detailed setup instructions.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
