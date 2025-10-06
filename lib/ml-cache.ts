/**
 * ML Result Caching
 * Cache ML predictions to avoid redundant API calls
 */

interface CacheEntry<T> {
  data: T
  timestamp: number
  expiresAt: number
}

class MLCache {
  private cache: Map<string, CacheEntry<any>> = new Map()
  private defaultTTL = 3600000 // 1 hour in milliseconds

  /**
   * Generate cache key from parameters
   */
  private generateKey(prefix: string, params: Record<string, any>): string {
    const sortedParams = Object.keys(params)
      .sort()
      .map(key => `${key}:${JSON.stringify(params[key])}`)
      .join('|')
    return `${prefix}:${sortedParams}`
  }

  /**
   * Get cached result
   */
  get<T>(prefix: string, params: Record<string, any>): T | null {
    const key = this.generateKey(prefix, params)
    const entry = this.cache.get(key)

    if (!entry) {
      return null
    }

    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key)
      return null
    }

    return entry.data as T
  }

  /**
   * Set cache entry
   */
  set<T>(prefix: string, params: Record<string, any>, data: T, ttl?: number): void {
    const key = this.generateKey(prefix, params)
    const timestamp = Date.now()
    const expiresAt = timestamp + (ttl || this.defaultTTL)

    this.cache.set(key, {
      data,
      timestamp,
      expiresAt,
    })
  }

  /**
   * Invalidate cache by prefix
   */
  invalidate(prefix: string): void {
    const keysToDelete: string[] = []
    
    this.cache.forEach((_, key) => {
      if (key.startsWith(prefix)) {
        keysToDelete.push(key)
      }
    })

    keysToDelete.forEach(key => this.cache.delete(key))
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.cache.clear()
  }

  /**
   * Get cache statistics
   */
  getStats() {
    let totalSize = 0
    let expiredCount = 0
    const now = Date.now()

    this.cache.forEach(entry => {
      totalSize += JSON.stringify(entry.data).length
      if (now > entry.expiresAt) {
        expiredCount++
      }
    })

    return {
      totalEntries: this.cache.size,
      expiredEntries: expiredCount,
      totalSizeBytes: totalSize,
      totalSizeKB: (totalSize / 1024).toFixed(2),
    }
  }

  /**
   * Clean up expired entries
   */
  cleanup(): void {
    const now = Date.now()
    const keysToDelete: string[] = []

    this.cache.forEach((entry, key) => {
      if (now > entry.expiresAt) {
        keysToDelete.push(key)
      }
    })

    keysToDelete.forEach(key => this.cache.delete(key))
  }
}

// Export singleton instance
export const mlCache = new MLCache()

// Auto cleanup every 5 minutes
if (typeof window !== 'undefined') {
  setInterval(() => {
    mlCache.cleanup()
  }, 300000)
}

/**
 * Hook to use ML cache with automatic caching
 */
export function useCachedML<T>(
  prefix: string,
  params: Record<string, any>,
  fetchFn: () => Promise<T>,
  ttl?: number
): {
  data: T | null
  loading: boolean
  error: Error | null
  refetch: () => Promise<void>
} {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const fetchData = async () => {
    // Check cache first
    const cached = mlCache.get<T>(prefix, params)
    if (cached) {
      setData(cached)
      return
    }

    // Fetch from API
    try {
      setLoading(true)
      setError(null)
      const result = await fetchFn()
      mlCache.set(prefix, params, result, ttl)
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'))
    } finally {
      setLoading(false)
    }
  }

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  }
}

// Import useState
import { useState } from 'react'
