import { NextResponse } from 'next/server'
import { isDjangoAvailable } from '@/lib/django-config'

/**
 * Health check endpoint for Next.js application
 * Checks both Next.js and Django backend health
 */
export async function GET() {
  const startTime = Date.now()
  
  try {
    // Check Django backend
    const djangoAvailable = await isDjangoAvailable()
    
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        nextjs: 'healthy',
        django: djangoAvailable ? 'healthy' : 'unavailable',
        database: 'healthy', // Add actual DB check if needed
      },
      responseTime: Date.now() - startTime,
    }

    // If Django is down, mark as degraded
    if (!djangoAvailable) {
      health.status = 'degraded'
    }

    return NextResponse.json(health, {
      status: health.status === 'healthy' ? 200 : 503,
    })
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error',
        responseTime: Date.now() - startTime,
      },
      { status: 503 }
    )
  }
}
