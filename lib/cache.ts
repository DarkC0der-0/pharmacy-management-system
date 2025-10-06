/**
 * Caching utility for improved performance
 */

import { logger } from "./logger"

interface CacheOptions {
  /** Time-to-live in milliseconds */
  ttl?: number
  /** Cache key prefix */
  prefix?: string
}

interface CacheEntry<T> {
  value: T
  expires: number | null
}

/**
 * Simple in-memory cache implementation
 */
class MemoryCache {
  private cache: Map<string, CacheEntry<any>> = new Map()
  private defaultTtl: number = 5 * 60 * 1000 // 5 minutes
  private prefix: string = "cache:"
  
  constructor(options?: CacheOptions) {
    if (options?.ttl) {
      this.defaultTtl = options.ttl
    }
    
    if (options?.prefix) {
      this.prefix = options.prefix
    }
    
    // Setup periodic cleanup of expired items
    setInterval(() => this.cleanup(), 60 * 1000) // Run cleanup every minute
  }
  
  /**
   * Set a value in the cache
   * @param key Cache key
   * @param value Value to cache
   * @param ttl Time-to-live in milliseconds (optional, uses default if not specified)
   */
  set<T>(key: string, value: T, ttl?: number): void {
    const prefixedKey = this.getPrefixedKey(key)
    const expires = ttl !== undefined ? Date.now() + ttl : 
                   (this.defaultTtl ? Date.now() + this.defaultTtl : null)
    
    this.cache.set(prefixedKey, { value, expires })
    
    logger.debug(`Cache set: ${key}`, { 
      module: "cache",
      metadata: { ttl: ttl || this.defaultTtl }
    })
  }
  
  /**
   * Get a value from the cache
   * @param key Cache key
   * @returns Cached value or undefined if not found or expired
   */
  get<T>(key: string): T | undefined {
    const prefixedKey = this.getPrefixedKey(key)
    const entry = this.cache.get(prefixedKey)
    
    if (!entry) {
      logger.debug(`Cache miss: ${key}`, { module: "cache" })
      return undefined
    }
    
    // Check if entry has expired
    if (entry.expires && entry.expires < Date.now()) {
      this.cache.delete(prefixedKey)
      logger.debug(`Cache expired: ${key}`, { module: "cache" })
      return undefined
    }
    
    logger.debug(`Cache hit: ${key}`, { module: "cache" })
    return entry.value as T
  }
  
  /**
   * Delete a value from the cache
   * @param key Cache key
   */
  delete(key: string): void {
    const prefixedKey = this.getPrefixedKey(key)
    this.cache.delete(prefixedKey)
    logger.debug(`Cache delete: ${key}`, { module: "cache" })
  }
  
  /**
   * Clear all values from the cache
   */
  clear(): void {
    this.cache.clear()
    logger.debug("Cache cleared", { module: "cache" })
  }
  
  /**
   * Get cache stats
   * @returns Object with cache statistics
   */
  stats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()).map(key => key.substring(this.prefix.length))
    }
  }
  
  /**
   * Remove expired entries from the cache
   */
  private cleanup(): void {
    const now = Date.now()
    let expiredCount = 0
    
    for (const [key, entry] of this.cache.entries()) {
      if (entry.expires && entry.expires < now) {
        this.cache.delete(key)
        expiredCount++
      }
    }
    
    if (expiredCount > 0) {
      logger.debug(`Cache cleanup: removed ${expiredCount} expired entries`, { module: "cache" })
    }
  }
  
  /**
   * Get prefixed cache key
   */
  private getPrefixedKey(key: string): string {
    return `${this.prefix}${key}`
  }
}

/**
 * Memoize a function with caching
 * @param fn Function to memoize
 * @param keyFn Function to generate cache key from arguments
 * @param options Cache options
 * @returns Memoized function
 */
export function memoize<T extends (...args: any[]) => any>(
  fn: T,
  keyFn?: (...args: Parameters<T>) => string,
  options?: CacheOptions
): (...args: Parameters<T>) => ReturnType<T> {
  const cache = new MemoryCache(options)
  
  return function(...args: Parameters<T>): ReturnType<T> {
    const key = keyFn ? keyFn(...args) : JSON.stringify(args)
    
    const cached = cache.get<ReturnType<T>>(key)
    if (cached !== undefined) {
      return cached
    }
    
    const result = fn(...args)
    
    // Handle promises
    if (result instanceof Promise) {
      return result.then(value => {
        cache.set(key, value)
        return value
      }) as ReturnType<T>
    }
    
    cache.set(key, result)
    return result
  }
}

// Export singleton instance for app-wide caching
export const appCache = new MemoryCache()

// Export convenience functions
export const cacheGet = <T>(key: string): T | undefined => appCache.get<T>(key)
export const cacheSet = <T>(key: string, value: T, ttl?: number): void => appCache.set(key, value, ttl)
export const cacheDelete = (key: string): void => appCache.delete(key)
export const cacheClear = (): void => appCache.clear()
export const cacheStats = () => appCache.stats()
