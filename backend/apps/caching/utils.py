"""
Cache utilities
"""
import logging
import redis
from django.conf import settings
from django.core.cache import cache

logger = logging.getLogger(__name__)


def get_redis_client(cache_alias='default'):
    """
    Get Redis client for direct access
    
    Args:
        cache_alias: Cache alias name
        
    Returns:
        Redis client
    """
    try:
        cache_config = settings.CACHES.get(cache_alias, settings.CACHES['default'])
        return redis.from_url(cache_config['LOCATION'])
    except Exception as e:
        logger.error(f"Error getting Redis client: {str(e)}")
        raise


def get_cache_stats(cache_alias='default'):
    """
    Get cache statistics
    
    Args:
        cache_alias: Cache alias name
        
    Returns:
        dict with cache statistics
    """
    try:
        client = get_redis_client(cache_alias)
        info = client.info('stats')
        memory_info = client.info('memory')
        
        total_hits = info.get('keyspace_hits', 0)
        total_misses = info.get('keyspace_misses', 0)
        total_requests = total_hits + total_misses
        
        return {
            'total_keys': client.dbsize(),
            'memory_used': memory_info.get('used_memory_human', '0M'),
            'memory_used_mb': float(memory_info.get('used_memory', 0)) / (1024 * 1024),
            'hit_rate': total_hits / max(total_requests, 1),
            'miss_rate': total_misses / max(total_requests, 1),
            'hits': total_hits,
            'misses': total_misses,
            'evictions': info.get('evicted_keys', 0),
            'connected_clients': client.info('clients').get('connected_clients', 0)
        }
    except Exception as e:
        logger.error(f"Error getting cache stats: {str(e)}")
        return {}


def clear_cache_pattern(pattern, cache_alias='default'):
    """
    Clear cache keys matching pattern
    
    Args:
        pattern: Pattern to match (e.g., 'product:*')
        cache_alias: Cache alias name
        
    Returns:
        Number of keys deleted
    """
    try:
        client = get_redis_client(cache_alias)
        key_prefix = settings.CACHES[cache_alias].get('KEY_PREFIX', '')
        
        # Build full pattern with prefix
        full_pattern = f"{key_prefix}:{pattern}" if key_prefix else pattern
        
        # Get matching keys
        keys = list(client.scan_iter(match=full_pattern, count=100))
        
        if keys:
            client.delete(*keys)
            logger.info(f"Deleted {len(keys)} cache keys matching '{pattern}'")
        
        return len(keys)
    except Exception as e:
        logger.error(f"Error clearing cache pattern: {str(e)}")
        return 0


def get_cache_keys(pattern='*', cache_alias='default'):
    """
    Get all cache keys matching pattern
    
    Args:
        pattern: Pattern to match
        cache_alias: Cache alias name
        
    Returns:
        List of matching keys
    """
    try:
        client = get_redis_client(cache_alias)
        key_prefix = settings.CACHES[cache_alias].get('KEY_PREFIX', '')
        
        full_pattern = f"{key_prefix}:{pattern}" if key_prefix else pattern
        
        return [key.decode() if isinstance(key, bytes) else key for key in client.scan_iter(match=full_pattern, count=100)]
    except Exception as e:
        logger.error(f"Error getting cache keys: {str(e)}")
        return []


def warm_cache_key(key, value, timeout=3600, cache_alias='default'):
    """
    Warm a specific cache key
    
    Args:
        key: Cache key
        value: Value to cache
        timeout: Cache timeout in seconds
        cache_alias: Cache alias name
    """
    try:
        cache.set(key, value, timeout, cache_alias=cache_alias)
        logger.info(f"Warmed cache key: {key}")
    except Exception as e:
        logger.error(f"Error warming cache key: {str(e)}")


def invalidate_cache_key(key, cache_alias='default'):
    """
    Invalidate a specific cache key
    
    Args:
        key: Cache key
        cache_alias: Cache alias name
    """
    try:
        cache.delete(key, cache_alias=cache_alias)
        logger.info(f"Invalidated cache key: {key}")
    except Exception as e:
        logger.error(f"Error invalidating cache key: {str(e)}")
