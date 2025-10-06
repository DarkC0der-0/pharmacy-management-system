"""
REST API endpoints for cache management
"""
import logging
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from apps.core.utils import format_error_response, format_success_response
from .utils import get_cache_stats, clear_cache_pattern
from .warming import cache_warmer
from .models import CacheInvalidation

logger = logging.getLogger(__name__)


@api_view(['POST'])
def warm_cache(request):
    """Warm cache with frequently accessed data"""
    try:
        cache_type = request.data.get('cache_type', 'all')
        force = request.data.get('force', False)
        
        if cache_type == 'products':
            count = cache_warmer.warm_products()
        elif cache_type == 'analytics':
            count = cache_warmer.warm_analytics()
        elif cache_type == 'ml':
            count = cache_warmer.warm_ml_predictions()
        else:
            count = cache_warmer.warm_all()
        
        return Response(
            format_success_response({
                'status': 'completed',
                'entries_warmed': count
            }, 'Cache warmed successfully')
        )
    except Exception as e:
        logger.error(f"Error warming cache: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to warm cache', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['DELETE'])
def clear_cache(request):
    """Clear cache"""
    try:
        cache_type = request.data.get('cache_type', 'all')
        
        if cache_type == 'all':
            pattern = '*'
        else:
            pattern = f"{cache_type}:*"
        
        keys_deleted = clear_cache_pattern(pattern)
        
        return Response(
            format_success_response({
                'status': 'cleared',
                'keys_deleted': keys_deleted
            }, 'Cache cleared successfully')
        )
    except Exception as e:
        logger.error(f"Error clearing cache: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to clear cache', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_cache_statistics(request):
    """Get cache statistics"""
    try:
        cache_alias = request.query_params.get('cache', 'default')
        stats = get_cache_stats(cache_alias)
        
        return Response(
            format_success_response(stats, 'Cache statistics retrieved')
        )
    except Exception as e:
        logger.error(f"Error getting cache stats: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to get cache statistics', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def invalidate_cache(request):
    """Invalidate cache keys matching pattern"""
    try:
        pattern = request.data.get('pattern')
        reason = request.data.get('reason', 'Manual invalidation')
        triggered_by = request.data.get('triggered_by', 'api')
        
        if not pattern:
            return Response(
                format_error_response('pattern is required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        keys_invalidated = clear_cache_pattern(pattern)
        
        # Log invalidation
        CacheInvalidation.objects.create(
            pattern=pattern,
            reason=reason,
            keys_invalidated=keys_invalidated,
            triggered_by=triggered_by
        )
        
        return Response(
            format_success_response({
                'keys_invalidated': keys_invalidated,
                'pattern': pattern
            }, 'Cache invalidated successfully')
        )
    except Exception as e:
        logger.error(f"Error invalidating cache: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to invalidate cache', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
