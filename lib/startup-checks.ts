/**
 * Startup Checks for Django Integration
 * Validates configuration and connectivity on app startup
 */

import { getDjangoConfig, isDjangoAvailable } from './django-config'

interface StartupCheckResult {
  passed: boolean
  checks: {
    name: string
    status: 'pass' | 'fail' | 'warn'
    message: string
  }[]
}

/**
 * Run startup checks for Django integration
 */
export async function runStartupChecks(): Promise<StartupCheckResult> {
  const checks: StartupCheckResult['checks'] = []
  let allPassed = true

  // Check 1: Environment variables
  const config = getDjangoConfig()
  
  if (config.apiUrl) {
    checks.push({
      name: 'Django API URL',
      status: 'pass',
      message: `Configured: ${config.apiUrl}`,
    })
  } else {
    checks.push({
      name: 'Django API URL',
      status: 'warn',
      message: 'Not configured - using default',
    })
  }

  if (config.wsUrl) {
    checks.push({
      name: 'Django WebSocket URL',
      status: 'pass',
      message: `Configured: ${config.wsUrl}`,
    })
  } else {
    checks.push({
      name: 'Django WebSocket URL',
      status: 'warn',
      message: 'Not configured - using default',
    })
  }

  // Check 2: API Key (optional but recommended)
  if (config.apiKey) {
    checks.push({
      name: 'API Key',
      status: 'pass',
      message: 'Configured',
    })
  } else {
    checks.push({
      name: 'API Key',
      status: 'warn',
      message: 'Not configured - requests may be rejected',
    })
  }

  // Check 3: Django availability (only in browser)
  if (typeof window !== 'undefined') {
    try {
      const available = await isDjangoAvailable()
      if (available) {
        checks.push({
          name: 'Django Connectivity',
          status: 'pass',
          message: 'Django backend is reachable',
        })
      } else {
        checks.push({
          name: 'Django Connectivity',
          status: 'warn',
          message: 'Django backend is not responding',
        })
        allPassed = false
      }
    } catch (error) {
      checks.push({
        name: 'Django Connectivity',
        status: 'fail',
        message: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      })
      allPassed = false
    }
  }

  // Check 4: Feature flags
  const enabledFeatures = Object.entries(config.features)
    .filter(([_, enabled]) => enabled)
    .map(([feature]) => feature)

  checks.push({
    name: 'Enabled Features',
    status: 'pass',
    message: `${enabledFeatures.length} features enabled: ${enabledFeatures.join(', ')}`,
  })

  return {
    passed: allPassed,
    checks,
  }
}

/**
 * Log startup check results
 */
export function logStartupChecks(results: StartupCheckResult): void {
  console.log('\n🔍 Django Integration Startup Checks\n')
  
  results.checks.forEach(check => {
    const icon = check.status === 'pass' ? '✅' : check.status === 'warn' ? '⚠️' : '❌'
    console.log(`${icon} ${check.name}: ${check.message}`)
  })

  console.log(`\n${results.passed ? '✅ All checks passed' : '⚠️ Some checks failed'}\n`)
}

/**
 * Show startup warnings in UI
 */
export function getStartupWarnings(results: StartupCheckResult): string[] {
  return results.checks
    .filter(check => check.status === 'fail' || check.status === 'warn')
    .map(check => `${check.name}: ${check.message}`)
}
