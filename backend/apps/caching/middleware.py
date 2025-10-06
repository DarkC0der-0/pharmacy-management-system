"""
Cache middleware
"""
import logging
from django.core.cache import cache
from django.utils.deprecation import MiddlewareMixin

logger = logging.getLogger(__name__)


class CacheMiddleware(MiddlewareMixin):
    """
    Cache middleware for API responses
    """
    
    def process_request(self, request):
        """Check if response is cached"""
        # Only cache GET requests
        if request.method != 'GET':
            return None
        
        # Generate cache key
        cache_key = f"response:{request.path}:{request.GET.urlencode()}"
        
        # Try to get cached response
        try:
            cached_response = cache.get(cache_key)
            
            if cached_response:
                logger.debug(f"Cache hit for {request.path}")
                return cached_response
        except Exception as e:
            logger.error(f"Cache middleware error: {str(e)}")
        
        return None
    
    def process_response(self, request, response):
        """Cache GET responses"""
        # Only cache successful GET responses
        if request.method == 'GET' and response.status_code == 200:
            cache_key = f"response:{request.path}:{request.GET.urlencode()}"
            
            try:
                # Cache for 5 minutes
                cache.set(cache_key, response, 300)
                logger.debug(f"Cached response for {request.path}")
            except Exception as e:
                logger.error(f"Cache middleware error: {str(e)}")
        
        return response
