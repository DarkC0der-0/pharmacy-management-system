"""
Cache strategies
"""
import logging
from django.core.cache import cache

logger = logging.getLogger(__name__)


class CacheStrategy:
    """Base cache strategy"""
    
    def __init__(self, cache_alias='default'):
        self.cache_alias = cache_alias
    
    def get(self, key):
        """Get value from cache"""
        return cache.get(key)
    
    def set(self, key, value, timeout=None):
        """Set value in cache"""
        cache.set(key, value, timeout)
    
    def delete(self, key):
        """Delete key from cache"""
        cache.delete(key)


class CacheAsideStrategy(CacheStrategy):
    """
    Cache-aside (lazy loading) strategy
    Data is loaded into cache only when requested
    """
    
    def get_or_fetch(self, key, fetch_func, timeout=3600):
        """
        Get from cache or fetch from source
        
        Args:
            key: Cache key
            fetch_func: Function to fetch data if not in cache
            timeout: Cache timeout
            
        Returns:
            Cached or fetched value
        """
        try:
            # Try cache first
            value = self.get(key)
            if value is not None:
                logger.debug(f"Cache hit: {key}")
                return value
            
            # Fetch from source
            logger.debug(f"Cache miss: {key}")
            value = fetch_func()
            
            # Store in cache
            self.set(key, value, timeout)
            
            return value
        except Exception as e:
            logger.error(f"Cache-aside error: {str(e)}")
            # Fallback to direct fetch
            return fetch_func()


class WriteThroughStrategy(CacheStrategy):
    """
    Write-through cache strategy
    Data is written to cache and database synchronously
    """
    
    def save(self, key, value, save_func, timeout=3600):
        """
        Save to database and cache
        
        Args:
            key: Cache key
            value: Value to save
            save_func: Function to save to database
            timeout: Cache timeout
            
        Returns:
            Saved value
        """
        try:
            # Write to database first
            result = save_func(value)
            
            # Then update cache
            self.set(key, result, timeout)
            
            logger.debug(f"Write-through: {key}")
            
            return result
        except Exception as e:
            logger.error(f"Write-through error: {str(e)}")
            raise


class WriteBehindStrategy(CacheStrategy):
    """
    Write-behind (write-back) cache strategy
    Data is written to cache immediately, database write is queued
    """
    
    def save(self, key, value, save_func, timeout=3600):
        """
        Save to cache immediately, queue database write
        
        Args:
            key: Cache key
            value: Value to save
            save_func: Function to save to database
            timeout: Cache timeout
            
        Returns:
            Value
        """
        try:
            # Update cache immediately
            self.set(key, value, timeout)
            
            # Queue database write
            from .tasks import write_to_database
            write_to_database.delay(key, value, save_func.__name__)
            
            logger.debug(f"Write-behind: {key}")
            
            return value
        except Exception as e:
            logger.error(f"Write-behind error: {str(e)}")
            raise


class RefreshAheadStrategy(CacheStrategy):
    """
    Refresh-ahead cache strategy
    Cache is refreshed before expiration
    """
    
    def get_with_refresh(self, key, fetch_func, timeout=3600, refresh_threshold=0.8):
        """
        Get from cache with proactive refresh
        
        Args:
            key: Cache key
            fetch_func: Function to fetch data
            timeout: Cache timeout
            refresh_threshold: Refresh when TTL < threshold * timeout
            
        Returns:
            Cached value
        """
        try:
            value = self.get(key)
            
            # Check if cache is about to expire
            from .utils import get_redis_client
            client = get_redis_client(self.cache_alias)
            ttl = client.ttl(key)
            
            if ttl and ttl > 0 and ttl < (timeout * refresh_threshold):
                # Refresh cache in background
                from .tasks import refresh_cache
                refresh_cache.delay(key, fetch_func.__name__, timeout)
                logger.debug(f"Scheduled refresh for: {key}")
            
            if value is None:
                value = fetch_func()
                self.set(key, value, timeout)
            
            return value
        except Exception as e:
            logger.error(f"Refresh-ahead error: {str(e)}")
            return fetch_func()


class ReadThroughStrategy(CacheStrategy):
    """
    Read-through cache strategy
    Cache automatically loads data from database on miss
    """
    
    def get_or_load(self, key, load_func, timeout=3600):
        """
        Get from cache or load from database
        
        Args:
            key: Cache key
            load_func: Function to load from database
            timeout: Cache timeout
            
        Returns:
            Value
        """
        try:
            value = self.get(key)
            
            if value is None:
                # Load from database
                value = load_func()
                
                # Store in cache
                if value is not None:
                    self.set(key, value, timeout)
                    logger.debug(f"Read-through loaded: {key}")
            
            return value
        except Exception as e:
            logger.error(f"Read-through error: {str(e)}")
            return load_func()


# Singleton instances
cache_aside = CacheAsideStrategy()
write_through = WriteThroughStrategy()
write_behind = WriteBehindStrategy()
refresh_ahead = RefreshAheadStrategy()
read_through = ReadThroughStrategy()
