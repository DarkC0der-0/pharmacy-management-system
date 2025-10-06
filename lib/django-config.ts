/**
 * Django Backend Configuration
 * Centralized configuration for Django integration
 */

export interface DjangoConfig {
  apiUrl: string
  wsUrl: string
  apiKey?: string
  webhookSecret?: string
  timeout: number
  retryAttempts: number
  retryDelay: number
  features: {
    websockets: boolean
    backgroundJobs: boolean
    mlPredictions: boolean
    fileStorage: boolean
    notifications: boolean
    payments: boolean
    analytics: boolean
    integrations: boolean
    caching: boolean
  }
}

/**
 * Validate environment variables
 */
function validateEnv(): void {
  const required = [
    'NEXT_PUBLIC_DJANGO_API_URL',
    'NEXT_PUBLIC_DJANGO_WS_URL',
  ]

  const missing = required.filter(key => !process.env[key])

  if (missing.length > 0) {
    console.warn(
      `⚠️  Missing Django environment variables: ${missing.join(', ')}\n` +
      `Django features will be disabled. Add these to your .env.local file.`
    )
  }
}

/**
 * Get Django configuration from environment
 */
export function getDjangoConfig(): DjangoConfig {
  // Validate environment on first load
  if (typeof window === 'undefined') {
    validateEnv()
  }

  const apiUrl = process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'
  const wsUrl = process.env.NEXT_PUBLIC_DJANGO_WS_URL || 'ws://localhost:8000'

  return {
    apiUrl,
    wsUrl,
    apiKey: process.env.DJANGO_API_KEY,
    webhookSecret: process.env.DJANGO_WEBHOOK_SECRET,
    timeout: parseInt(process.env.DJANGO_TIMEOUT || '30000', 10),
    retryAttempts: parseInt(process.env.DJANGO_RETRY_ATTEMPTS || '3', 10),
    retryDelay: parseInt(process.env.DJANGO_RETRY_DELAY || '1000', 10),
    features: {
      websockets: process.env.NEXT_PUBLIC_DJANGO_FEATURE_WEBSOCKETS !== 'false',
      backgroundJobs: process.env.NEXT_PUBLIC_DJANGO_FEATURE_JOBS !== 'false',
      mlPredictions: process.env.NEXT_PUBLIC_DJANGO_FEATURE_ML !== 'false',
      fileStorage: process.env.NEXT_PUBLIC_DJANGO_FEATURE_STORAGE !== 'false',
      notifications: process.env.NEXT_PUBLIC_DJANGO_FEATURE_NOTIFICATIONS !== 'false',
      payments: process.env.NEXT_PUBLIC_DJANGO_FEATURE_PAYMENTS !== 'false',
      analytics: process.env.NEXT_PUBLIC_DJANGO_FEATURE_ANALYTICS !== 'false',
      integrations: process.env.NEXT_PUBLIC_DJANGO_FEATURE_INTEGRATIONS !== 'false',
      caching: process.env.NEXT_PUBLIC_DJANGO_FEATURE_CACHING !== 'false',
    },
  }
}

/**
 * Check if Django is available
 */
export async function isDjangoAvailable(): Promise<boolean> {
  const config = getDjangoConfig()
  
  try {
    const response = await fetch(`${config.apiUrl}/api/health/`, {
      method: 'GET',
      signal: AbortSignal.timeout(5000),
    })
    return response.ok
  } catch (error) {
    return false
  }
}

/**
 * Check if a specific Django feature is enabled
 */
export function isFeatureEnabled(feature: keyof DjangoConfig['features']): boolean {
  const config = getDjangoConfig()
  return config.features[feature]
}

/**
 * Get feature flag with fallback
 */
export function useFeature<T>(
  feature: keyof DjangoConfig['features'],
  djangoValue: T,
  fallbackValue: T
): T {
  return isFeatureEnabled(feature) ? djangoValue : fallbackValue
}

// Export singleton config
export const djangoConfig = getDjangoConfig()
