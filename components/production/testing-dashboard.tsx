'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useState } from 'react'
import { CheckCircle, XCircle, Play, Loader2 } from 'lucide-react'

interface TestSuite {
  name: string
  tests: number
  passed: number
  failed: number
  duration: string
  status: 'passed' | 'failed' | 'running' | 'pending'
}

const testSuites: TestSuite[] = [
  { name: 'Unit Tests', tests: 145, passed: 145, failed: 0, duration: '2.3s', status: 'passed' },
  { name: 'Integration Tests', tests: 67, passed: 65, failed: 2, duration: '8.7s', status: 'failed' },
  { name: 'E2E Tests', tests: 32, passed: 32, failed: 0, duration: '45.2s', status: 'passed' },
  { name: 'API Tests', tests: 89, passed: 89, failed: 0, duration: '5.1s', status: 'passed' },
]

export function TestingDashboard() {
  const [running, setRunning] = useState(false)

  const totalTests = testSuites.reduce((sum, suite) => sum + suite.tests, 0)
  const totalPassed = testSuites.reduce((sum, suite) => sum + suite.passed, 0)
  const totalFailed = testSuites.reduce((sum, suite) => sum + suite.failed, 0)
  const passRate = (totalPassed / totalTests) * 100

  const handleRunTests = async () => {
    setRunning(true)
    await new Promise(resolve => setTimeout(resolve, 3000))
    setRunning(false)
  }

  return (
    <div className="space-y-6">
      {/* Test Summary */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tests</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTests}</div>
            <p className="text-xs text-muted-foreground">Across all suites</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Passed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{totalPassed}</div>
            <p className="text-xs text-green-600">{passRate.toFixed(1)}% pass rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{totalFailed}</div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Coverage</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87.5%</div>
            <p className="text-xs text-green-600">Above target</p>
          </CardContent>
        </Card>
      </div>

      {/* Run Tests Button */}
      <Card>
        <CardHeader>
          <CardTitle>Test Execution</CardTitle>
          <CardDescription>Run all test suites</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleRunTests} disabled={running} className="w-full">
            {running ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Running Tests...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Run All Tests
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Test Suites */}
      <Card>
        <CardHeader>
          <CardTitle>Test Suites</CardTitle>
          <CardDescription>Detailed test results by suite</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {testSuites.map((suite, index) => (
              <div key={index} className="p-4 border rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {suite.status === 'passed' ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                    <div>
                      <p className="font-medium">{suite.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {suite.tests} tests • {suite.duration}
                      </p>
                    </div>
                  </div>
                  <Badge className={suite.status === 'passed' ? 'bg-green-500' : 'bg-red-500'}>
                    {suite.passed}/{suite.tests}
                  </Badge>
                </div>
                <Progress value={(suite.passed / suite.tests) * 100} />
                {suite.failed > 0 && (
                  <p className="text-xs text-red-600">{suite.failed} tests failed</p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
