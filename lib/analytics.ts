"use client"

import { useEffect } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { logger } from "./logger"

/**
 * Analytics event types
 */
export type EventType = 
  | "page_view"
  | "login"
  | "logout"
  | "error"
  | "search"
  | "click"
  | "form_submit"
  | "transaction"
  | "inventory_update"
  | "prescription_filled"
  | "custom"

/**
 * Analytics event interface
 */
export interface AnalyticsEvent {
  type: EventType
  name: string
  properties?: Record<string, any>
  timestamp?: number
  userId?: string
  sessionId?: string
}

/**
 * Analytics configuration
 */
interface AnalyticsConfig {
  enabled: boolean
  debug: boolean
  trackPageViews: boolean
  trackClicks: boolean
  trackErrors: boolean
  anonymizeIp: boolean
  sessionTimeout: number // minutes
}

/**
 * Default analytics configuration
 */
const defaultConfig: AnalyticsConfig = {
  enabled: process.env.NODE_ENV === "production",
  debug: process.env.NODE_ENV !== "production",
  trackPageViews: true,
  trackClicks: false,
  trackErrors: true,
  anonymizeIp: true,
  sessionTimeout: 30, // 30 minutes
}

/**
 * Analytics class for tracking events
 */
class Analytics {
  private static instance: Analytics
  private config: AnalyticsConfig
  private sessionId: string | null = null
  private initialized = false
  
  private constructor(config: Partial<AnalyticsConfig> = {}) {
    this.config = { ...defaultConfig, ...config }
    
    if (typeof window !== "undefined") {
      this.sessionId = this.getOrCreateSessionId()
      this.initialized = true
      
      // Set up error tracking if enabled
      if (this.config.trackErrors) {
        this.setupErrorTracking()
      }
      
      if (this.config.debug) {
        logger.debug("Analytics initialized", { 
          module: "analytics",
          metadata: { sessionId: this.sessionId }
        })
      }
    }
  }
  
  /**
   * Get the singleton instance
   */
  public static getInstance(config?: Partial<AnalyticsConfig>): Analytics {
    if (!Analytics.instance) {
      Analytics.instance = new Analytics(config)
    }
    return Analytics.instance
  }
  
  /**
   * Track an event
   */
  public track(event: Omit<AnalyticsEvent, "timestamp" | "sessionId">): void {
    if (!this.config.enabled || !this.initialized) return
    
    const fullEvent: AnalyticsEvent = {
      ...event,
      timestamp: Date.now(),
      sessionId: this.sessionId || undefined,
    }
    
    if (this.config.debug) {
      logger.debug(`Analytics event: ${event.type} - ${event.name}`, {
        module: "analytics",
        metadata: fullEvent
      })
    }
    
    // In a real implementation, this would send the event to an analytics service
    // For now, we'll just log it
    this.sendEvent(fullEvent)
  }
  
  /**
   * Track a page view
   */
  public trackPageView(path: string, properties?: Record<string, any>): void {
    this.track({
      type: "page_view",
      name: path,
      properties,
    })
  }
  
  /**
   * Track a user action
   */
  public trackAction(name: string, properties?: Record<string, any>): void {
    this.track({
      type: "click",
      name,
      properties,
    })
  }
  
  /**
   * Track an error
   */
  public trackError(error: Error, properties?: Record<string, any>): void {
    this.track({
      type: "error",
      name: error.name,
      properties: {
        message: error.message,
        stack: error.stack,
        ...properties,
      },
    })
  }
  
  /**
   * Get or create a session ID
   */
  private getOrCreateSessionId(): string {
    if (typeof window === "undefined") return "server"
    
    const storageKey = "analytics_session_id"
    const timestampKey = "analytics_session_timestamp"
    
    let sessionId = localStorage.getItem(storageKey)
    const timestamp = localStorage.getItem(timestampKey)
    const now = Date.now()
    
    // Check if session has expired
    if (sessionId && timestamp) {
      const elapsed = now - parseInt(timestamp, 10)
      const timeoutMs = this.config.sessionTimeout * 60 * 1000
      
      if (elapsed > timeoutMs) {
        // Session expired, create a new one
        sessionId = null
      }
    }
    
    if (!sessionId) {
      // Create a new session ID
      sessionId = `${now}-${Math.random().toString(36).substring(2, 15)}`
      localStorage.setItem(storageKey, sessionId)
    }
    
    // Update timestamp
    localStorage.setItem(timestampKey, now.toString())
    
    return sessionId
  }
  
  /**
   * Set up error tracking
   */
  private setupErrorTracking(): void {
    if (typeof window === "undefined") return
    
    window.addEventListener("error", (event) => {
      this.trackError(event.error || new Error(event.message), {
        source: event.filename,
        line: event.lineno,
        column: event.colno,
      })
    })
    
    window.addEventListener("unhandledrejection", (event) => {
      const error = event.reason instanceof Error 
        ? event.reason 
        : new Error(String(event.reason))
      
      this.trackError(error, {
        type: "unhandledrejection",
      })
    })
  }
  
  /**
   * Send event to analytics service
   */
  private sendEvent(event: AnalyticsEvent): void {
    // In a real implementation, this would send the event to an analytics service
    // For example, Google Analytics, Mixpanel, or a custom backend
    
    // For now, we'll just log it to the console in development
    if (this.config.debug) {
      console.log("[Analytics]", event)
    }
    
    // In production, you would implement actual sending logic here
    // Example:
    // fetch('/api/analytics', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(event),
    // }).catch(err => console.error('Failed to send analytics event', err))
  }
}

// Export singleton instance
export const analytics = Analytics.getInstance()

/**
 * React hook for page view tracking
 */
export function usePageViewTracking(): void {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  
  useEffect(() => {
    if (!analytics || !pathname) return
    
    // Combine pathname and search params
    const search = searchParams?.toString()
    const path = search ? `${pathname}?${search}` : pathname
    
    // Track page view
    analytics.trackPageView(path)
  }, [pathname, searchParams])
}
