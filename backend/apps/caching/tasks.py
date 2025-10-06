"""
Celery tasks for caching
"""
import logging
from celery import shared_task
from django.core.cache import cache
from .warming import cache_warmer
from .utils import get_cache_stats
from .models import CacheStats

logger = logging.getLogger(__name__)


@shared_task(queue='low')
def warm_cache_task():
    """Warm up cache with frequently accessed data"""
    try:
        count = cache_warmer.warm_all()
        logger.info(f"Cache warming completed: {count} entries")
        return {'entries_warmed': count}
    except Exception as e:
        logger.error(f"Error warming cache: {str(e)}", exc_info=True)
        raise


@shared_task(queue='normal')
def refresh_cache(key, fetch_func_name, timeout):
    """Refresh cache entry"""
    try:
        # This would need to dynamically call the fetch function
        # For now, just log
        logger.info(f"Refreshing cache key: {key}")
    except Exception as e:
        logger.error(f"Error refreshing cache: {str(e)}", exc_info=True)


@shared_task(queue='normal')
def write_to_database(key, value, save_func_name):
    """Write cache data to database (write-behind strategy)"""
    try:
        # This would need to dynamically call the save function
        logger.info(f"Writing to database for key: {key}")
    except Exception as e:
        logger.error(f"Error writing to database: {str(e)}", exc_info=True)


@shared_task(queue='low')
def collect_cache_stats():
    """Collect and store cache statistics"""
    try:
        stats = get_cache_stats('default')
        
        CacheStats.objects.create(
            cache_name='default',
            total_keys=stats.get('total_keys', 0),
            memory_used_mb=stats.get('memory_used_mb', 0),
            hit_count=stats.get('hits', 0),
            miss_count=stats.get('misses', 0),
            hit_rate=stats.get('hit_rate', 0),
            evictions=stats.get('evictions', 0)
        )
        
        logger.info("Cache statistics collected")
        return stats
    except Exception as e:
        logger.error(f"Error collecting cache stats: {str(e)}", exc_info=True)


@shared_task(queue='low')
def cleanup_expired_cache():
    """Clean up expired cache entries"""
    try:
        # Redis handles this automatically
        logger.info("Cache cleanup completed")
    except Exception as e:
        logger.error(f"Error cleaning up cache: {str(e)}", exc_info=True)
