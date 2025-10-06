"""
REST API endpoints for security
"""
import logging
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from datetime import timedelta
from django.utils import timezone
from apps.core.utils import format_error_response, format_success_response
from .models import APIKey, SecurityEvent, IPWhitelist, IPBlacklist, RequestLog
from .serializers import APIKeySerializer, SecurityEventSerializer, IPWhitelistSerializer, IPBlacklistSerializer
from .utils import generate_api_key, hash_api_key, get_client_ip

logger = logging.getLogger(__name__)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_api_key_view(request):
    """Generate new API key"""
    try:
        name = request.data.get('name')
        permissions = request.data.get('permissions', ['read'])
        rate_limit = request.data.get('rate_limit', 1000)
        expires_in_days = request.data.get('expires_in_days', 365)
        ip_whitelist = request.data.get('ip_whitelist', [])
        
        if not name:
            return Response(
                format_error_response('name is required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Generate API key
        api_key = generate_api_key()
        key_hash = hash_api_key(api_key)
        
        # Calculate expiration
        expires_at = timezone.now() + timedelta(days=expires_in_days)
        
        # Create API key record
        api_key_obj = APIKey.objects.create(
            key_hash=key_hash,
            name=name,
            user_id=str(request.user.id),
            permissions=permissions,
            rate_limit=rate_limit,
            expires_at=expires_at,
            ip_whitelist=ip_whitelist
        )
        
        logger.info(f"API key generated: {api_key_obj.key_id}")
        
        return Response(
            format_success_response({
                'key_id': str(api_key_obj.key_id),
                'api_key': api_key,  # Only shown once
                'rate_limit': rate_limit,
                'expires_at': expires_at.isoformat()
            }, 'API key generated successfully'),
            status=status.HTTP_201_CREATED
        )
        
    except Exception as e:
        logger.error(f"Error generating API key: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to generate API key', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def revoke_api_key(request, key_id):
    """Revoke API key"""
    try:
        api_key = get_object_or_404(APIKey, key_id=key_id, user_id=str(request.user.id))
        api_key.is_active = False
        api_key.save()
        
        logger.info(f"API key revoked: {key_id}")
        
        return Response(
            format_success_response({'key_id': str(key_id)}, 'API key revoked')
        )
        
    except Exception as e:
        logger.error(f"Error revoking API key: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to revoke API key', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_api_keys(request):
    """List user's API keys"""
    try:
        keys = APIKey.objects.filter(user_id=str(request.user.id))
        serializer = APIKeySerializer(keys, many=True)
        
        return Response(
            format_success_response({'keys': serializer.data}, 'API keys retrieved')
        )
        
    except Exception as e:
        logger.error(f"Error listing API keys: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to list API keys', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_api_usage(request):
    """Get API usage statistics"""
    try:
        key_id = request.query_params.get('key_id')
        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')
        
        # Get request logs
        logs = RequestLog.objects.filter(user_id=str(request.user.id))
        
        if start_date:
            logs = logs.filter(created_at__gte=start_date)
        if end_date:
            logs = logs.filter(created_at__lte=end_date)
        
        # Calculate statistics
        total_requests = logs.count()
        endpoints = logs.values('endpoint').distinct().count()
        avg_response_time = logs.aggregate(avg=models.Avg('response_time'))['avg'] or 0
        
        return Response(
            format_success_response({
                'total_requests': total_requests,
                'unique_endpoints': endpoints,
                'avg_response_time': float(avg_response_time)
            }, 'Usage statistics retrieved')
        )
        
    except Exception as e:
        logger.error(f"Error getting usage: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to get usage', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_whitelist(request):
    """Add IP to whitelist"""
    try:
        ip_address = request.data.get('ip_address')
        description = request.data.get('description', '')
        
        if not ip_address:
            return Response(
                format_error_response('ip_address is required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        whitelist_entry = IPWhitelist.objects.create(
            ip_address=ip_address,
            description=description,
            created_by=str(request.user.id)
        )
        
        serializer = IPWhitelistSerializer(whitelist_entry)
        
        return Response(
            format_success_response(serializer.data, 'IP added to whitelist'),
            status=status.HTTP_201_CREATED
        )
        
    except Exception as e:
        logger.error(f"Error adding to whitelist: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to add to whitelist', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def remove_from_whitelist(request, ip):
    """Remove IP from whitelist"""
    try:
        IPWhitelist.objects.filter(ip_address=ip).delete()
        
        return Response(
            format_success_response({'ip_address': ip}, 'IP removed from whitelist')
        )
        
    except Exception as e:
        logger.error(f"Error removing from whitelist: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to remove from whitelist', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_blacklist(request):
    """Add IP to blacklist"""
    try:
        ip_address = request.data.get('ip_address')
        reason = request.data.get('reason', '')
        duration_hours = request.data.get('duration_hours')
        
        if not ip_address:
            return Response(
                format_error_response('ip_address is required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        expires_at = None
        if duration_hours:
            expires_at = timezone.now() + timedelta(hours=duration_hours)
        
        blacklist_entry = IPBlacklist.objects.create(
            ip_address=ip_address,
            reason=reason,
            blocked_by=str(request.user.id),
            expires_at=expires_at,
            is_permanent=not duration_hours
        )
        
        serializer = IPBlacklistSerializer(blacklist_entry)
        
        return Response(
            format_success_response(serializer.data, 'IP added to blacklist'),
            status=status.HTTP_201_CREATED
        )
        
    except Exception as e:
        logger.error(f"Error adding to blacklist: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to add to blacklist', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_security_events(request):
    """List security events"""
    try:
        severity = request.query_params.get('severity')
        resolved = request.query_params.get('resolved')
        limit = min(int(request.query_params.get('limit', 50)), 200)
        
        events = SecurityEvent.objects.all()
        
        if severity:
            events = events.filter(severity=severity)
        if resolved is not None:
            events = events.filter(resolved=resolved.lower() == 'true')
        
        events = events[:limit]
        
        serializer = SecurityEventSerializer(events, many=True)
        
        return Response(
            format_success_response({'events': serializer.data}, 'Security events retrieved')
        )
        
    except Exception as e:
        logger.error(f"Error listing security events: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to list security events', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
