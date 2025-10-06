"""
Cache decorators
"""
import logging
import hashlib
import json
from functools import wraps
from django.core.cache import cache

logger = logging.getLogger(__name__)


def cache_result(timeout=3600, key_prefix='', cache_alias='default'):
    """
    Cache function result
    
    Args:
        timeout: Cache timeout in seconds
        key_prefix: Prefix for cache key
        cache_alias: Cache alias to use
        
    Usage:
        @cache_result(timeout=3600, key_prefix='products')
        def get_product_list():
            return Product.objects.all()
    """
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            # Generate cache key from function name and arguments
            key_data = f"{key_prefix}:{func.__name__}:{str(args)}:{str(sorted(kwargs.items()))}"
            cache_key = hashlib.md5(key_data.encode()).hexdigest()
            
            # Try to get from cache
            try:
                cached = cache.get(cache_key, version=None)
                if cached is not None:
                    logger.debug(f"Cache hit for {func.__name__}")
                    return cached
            except Exception as e:
                logger.error(f"Cache get error: {str(e)}")
            
            # Execute function
            result = func(*args, **kwargs)
            
            # Store in cache
            try:
                cache.set(cache_key, result, timeout)
                logger.debug(f"Cached result for {func.__name__}")
            except Exception as e:
                logger.error(f"Cache set error: {str(e)}")
            
            return result
        return wrapper
    return decorator


def invalidate_cache(pattern):
    """
    Invalidate cache keys matching pattern after function execution
    
    Args:
        pattern: Pattern to match for invalidation
        
    Usage:
        @invalidate_cache(pattern='products:*')
        def update_product(product_id, data):
            product = Product.objects.get(id=product_id)
            product.update(data)
            return product
    """
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            result = func(*args, **kwargs)
            
            # Invalidate cache after function execution
            try:
                from .utils import clear_cache_pattern
                deleted = clear_cache_pattern(pattern)
                logger.info(f"Invalidated {deleted} cache keys matching '{pattern}'")
            except Exception as e:
                logger.error(f"Cache invalidation error: {str(e)}")
            
            return result
        return wrapper
    return decorator


def cache_page_conditional(timeout=300, condition=None, cache_alias='api_responses'):
    """
    Cache page response conditionally
    
    Args:
        timeout: Cache timeout in seconds
        condition: Function that returns True if caching should be applied
        cache_alias: Cache alias to use
        
    Usage:
        @cache_page_conditional(timeout=300, condition=lambda req: req.user.is_authenticated)
        def my_view(request):
            return Response(data)
    """
    def decorator(view_func):
        @wraps(view_func)
        def wrapper(request, *args, **kwargs):
            # Check condition
            if condition and not condition(request):
                return view_func(request, *args, **kwargs)
            
            # Generate cache key
            cache_key = f"page:{request.path}:{request.GET.urlencode()}"
            
            # Try to get cached response
            try:
                cached = cache.get(cache_key)
                if cached:
                    logger.debug(f"Cache hit for page {request.path}")
                    return cached
            except Exception as e:
                logger.error(f"Cache get error: {str(e)}")
            
            # Execute view
            response = view_func(request, *args, **kwargs)
            
            # Cache response
            try:
                cache.set(cache_key, response, timeout)
                logger.debug(f"Cached page {request.path}")
            except Exception as e:
                logger.error(f"Cache set error: {str(e)}")
            
            return response
        return wrapper
    return decorator


def cache_method(timeout=3600, key_prefix=''):
    """
    Cache method result (for class methods)
    
    Args:
        timeout: Cache timeout in seconds
        key_prefix: Prefix for cache key
        
    Usage:
        class MyService:
            @cache_method(timeout=3600, key_prefix='service')
            def get_data(self, param):
                return expensive_operation(param)
    """
    def decorator(method):
        @wraps(method)
        def wrapper(self, *args, **kwargs):
            # Generate cache key
            key_data = f"{key_prefix}:{self.__class__.__name__}:{method.__name__}:{str(args)}:{str(sorted(kwargs.items()))}"
            cache_key = hashlib.md5(key_data.encode()).hexdigest()
            
            # Try cache
            cached = cache.get(cache_key)
            if cached is not None:
                return cached
            
            # Execute method
            result = method(self, *args, **kwargs)
            
            # Cache result
            cache.set(cache_key, result, timeout)
            
            return result
        return wrapper
    return decorator
