"""
Health check endpoints
"""
import logging
from django.db import connection
from django.core.cache import cache
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings

logger = logging.getLogger(__name__)


@api_view(['GET'])
def health_check(request):
    """
    Basic health check endpoint
    
    GET /api/health/
    
    Returns:
        200 OK if service is healthy
    """
    return Response({
        'status': 'healthy',
        'service': 'pharmacy-django-backend',
        'version': '1.0.0'
    })


@api_view(['GET'])
def detailed_health_check(request):
    """
    Detailed health check with service dependencies
    
    GET /api/health/detailed/
    
    Returns:
        Detailed health status of all services
    """
    health_status = {
        'status': 'healthy',
        'service': 'pharmacy-django-backend',
        'version': '1.0.0',
        'services': {}
    }
    
    overall_healthy = True
    
    # Check database connection
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        health_status['services']['database'] = {
            'status': 'healthy',
            'type': 'postgresql'
        }
    except Exception as e:
        logger.error(f"Database health check failed: {str(e)}")
        health_status['services']['database'] = {
            'status': 'unhealthy',
            'error': str(e)
        }
        overall_healthy = False
    
    # Check Redis/Cache connection
    try:
        cache.set('health_check', 'ok', 10)
        cache_value = cache.get('health_check')
        if cache_value == 'ok':
            health_status['services']['redis'] = {
                'status': 'healthy',
                'type': 'redis'
            }
        else:
            raise Exception("Cache read/write test failed")
    except Exception as e:
        logger.error(f"Redis health check failed: {str(e)}")
        health_status['services']['redis'] = {
            'status': 'unhealthy',
            'error': str(e)
        }
        overall_healthy = False
    
    # Check Next.js connectivity
    try:
        from apps.integration.nextjs_client import nextjs_client
        # We don't actually call Next.js here to avoid circular dependencies
        # Just check if the client is configured
        if settings.NEXTJS_API_URL:
            health_status['services']['nextjs'] = {
                'status': 'configured',
                'url': settings.NEXTJS_API_URL
            }
        else:
            health_status['services']['nextjs'] = {
                'status': 'not_configured'
            }
    except Exception as e:
        logger.error(f"Next.js client check failed: {str(e)}")
        health_status['services']['nextjs'] = {
            'status': 'error',
            'error': str(e)
        }
    
    # Set overall status
    health_status['status'] = 'healthy' if overall_healthy else 'degraded'
    
    response_status = status.HTTP_200_OK if overall_healthy else status.HTTP_503_SERVICE_UNAVAILABLE
    
    return Response(health_status, status=response_status)


@api_view(['GET'])
def readiness_check(request):
    """
    Kubernetes readiness probe endpoint
    
    GET /api/health/ready/
    
    Returns:
        200 OK if service is ready to accept traffic
    """
    try:
        # Check database
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        
        return Response({'ready': True})
    except Exception as e:
        logger.error(f"Readiness check failed: {str(e)}")
        return Response(
            {'ready': False, 'error': str(e)},
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )


@api_view(['GET'])
def liveness_check(request):
    """
    Kubernetes liveness probe endpoint
    
    GET /api/health/live/
    
    Returns:
        200 OK if service is alive
    """
    return Response({'alive': True})
