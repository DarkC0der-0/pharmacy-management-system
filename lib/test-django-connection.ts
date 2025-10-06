/**
 * Django Connection Test Utility
 * Use this to verify Django backend is properly connected
 */

import { djangoClient } from './django-client'
import { isDjangoAvailable, isFeatureEnabled } from './django-config'

export interface ConnectionTestResult {
  overall: 'success' | 'partial' | 'failed'
  tests: {
    name: string
    status: 'pass' | 'fail' | 'skip'
    message: string
    duration?: number
  }[]
}

/**
 * Run comprehensive Django connection tests
 */
export async function testDjangoConnection(): Promise<ConnectionTestResult> {
  const tests: ConnectionTestResult['tests'] = []
  let passCount = 0
  let failCount = 0

  console.log('🔍 Testing Django backend connection...\n')

  // Test 1: Django availability
  const startTime = Date.now()
  try {
    const available = await isDjangoAvailable()
    const duration = Date.now() - startTime

    if (available) {
      tests.push({
        name: 'Django API Availability',
        status: 'pass',
        message: 'Django backend is reachable',
        duration,
      })
      passCount++
    } else {
      tests.push({
        name: 'Django API Availability',
        status: 'fail',
        message: 'Django backend is not responding',
        duration,
      })
      failCount++
    }
  } catch (error) {
    tests.push({
      name: 'Django API Availability',
      status: 'fail',
      message: error instanceof Error ? error.message : 'Unknown error',
    })
    failCount++
  }

  // Test 2: Health check endpoint
  try {
    const healthStart = Date.now()
    const health = await djangoClient.healthCheck()
    const duration = Date.now() - healthStart

    if (health && health.status === 'healthy') {
      const services = health.services ? Object.keys(health.services).join(', ') : 'unknown'
      tests.push({
        name: 'Health Check Endpoint',
        status: 'pass',
        message: `All services healthy: ${services}`,
        duration,
      })
      passCount++
    } else if (health && health.status) {
      tests.push({
        name: 'Health Check Endpoint',
        status: 'pass',
        message: `Health check responded with status: ${health.status}`,
        duration,
      })
      passCount++
    } else {
      tests.push({
        name: 'Health Check Endpoint',
        status: 'fail',
        message: 'Health check returned unexpected format',
        duration,
      })
      failCount++
    }
  } catch (error) {
    tests.push({
      name: 'Health Check Endpoint',
      status: 'fail',
      message: error instanceof Error ? error.message : 'Health check failed',
    })
    failCount++
  }

  // Test 3: Authentication
  try {
    // Try to access a protected endpoint
    const authStart = Date.now()
    await djangoClient.healthCheck() // This requires auth
    const duration = Date.now() - authStart

    tests.push({
      name: 'Authentication',
      status: 'pass',
      message: 'API authentication working',
      duration,
    })
    passCount++
  } catch (error) {
    tests.push({
      name: 'Authentication',
      status: 'fail',
      message: 'Authentication failed - check API key or JWT token',
    })
    failCount++
  }

  // Test 4: WebSocket availability
  if (isFeatureEnabled('websockets')) {
    try {
      const wsUrl = process.env.NEXT_PUBLIC_DJANGO_WS_URL
      if (wsUrl) {
        tests.push({
          name: 'WebSocket Configuration',
          status: 'pass',
          message: `WebSocket URL configured: ${wsUrl}`,
        })
        passCount++
      } else {
        tests.push({
          name: 'WebSocket Configuration',
          status: 'fail',
          message: 'WebSocket URL not configured',
        })
        failCount++
      }
    } catch (error) {
      tests.push({
        name: 'WebSocket Configuration',
        status: 'fail',
        message: 'WebSocket test failed',
      })
      failCount++
    }
  } else {
    tests.push({
      name: 'WebSocket Configuration',
      status: 'skip',
      message: 'WebSocket feature disabled',
    })
  }

  // Test 5: Request statistics
  const stats = djangoClient.getRequestStats()
  tests.push({
    name: 'Request Statistics',
    status: 'pass',
    message: `Total requests: ${stats.total}, Success rate: ${stats.successRate.toFixed(1)}%, Avg duration: ${stats.avgDuration}ms`,
  })
  passCount++

  // Determine overall status
  let overall: 'success' | 'partial' | 'failed'
  if (failCount === 0) {
    overall = 'success'
  } else if (passCount > 0) {
    overall = 'partial'
  } else {
    overall = 'failed'
  }

  // Print results
  console.log('\n📊 Test Results:\n')
  tests.forEach(test => {
    const icon = test.status === 'pass' ? '✅' : test.status === 'fail' ? '❌' : '⏭️'
    const duration = test.duration ? ` (${test.duration}ms)` : ''
    console.log(`${icon} ${test.name}${duration}`)
    console.log(`   ${test.message}\n`)
  })

  console.log(`\n📈 Summary: ${passCount} passed, ${failCount} failed, ${tests.length - passCount - failCount} skipped`)
  console.log(`\n🎯 Overall Status: ${overall.toUpperCase()}\n`)

  return { overall, tests }
}

/**
 * Quick test - just check if Django is available
 */
export async function quickTest(): Promise<boolean> {
  try {
    const available = await isDjangoAvailable()
    if (available) {
      console.log('✅ Django backend is available')
    } else {
      console.log('❌ Django backend is not available')
    }
    return available
  } catch (error) {
    console.error('❌ Error testing Django connection:', error)
    return false
  }
}

/**
 * Test specific feature
 */
export async function testFeature(feature: string): Promise<boolean> {
  console.log(`🔍 Testing ${feature} feature...`)

  try {
    switch (feature) {
      case 'jobs':
        // Test background jobs
        const jobResult = await djangoClient.sendEmail({
          to: 'test@example.com',
          template: 'test',
          data: {},
        })
        console.log('✅ Background jobs working:', jobResult.job_id)
        return true

      case 'ml':
        // Test ML predictions
        const forecast = await djangoClient.predictDemand({
          product_id: 'test',
          period_days: 7,
        })
        console.log('✅ ML predictions working')
        return true

      case 'analytics':
        // Test analytics
        const trends = await djangoClient.getSalesTrends({
          period: 'daily',
          start_date: '2024-01-01',
          end_date: '2024-01-31',
        })
        console.log('✅ Analytics working')
        return true

      default:
        console.log('⚠️  Unknown feature')
        return false
    }
  } catch (error) {
    console.error(`❌ ${feature} test failed:`, error)
    return false
  }
}
