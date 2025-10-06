"""
REST API endpoints for integrations
"""
import logging
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from apps.core.utils import format_error_response, format_success_response
from .models import Integration, IntegrationLog, SyncJob
from .serializers import IntegrationSerializer, IntegrationLogSerializer, SyncJobSerializer
from .oauth import oauth2_handler

logger = logging.getLogger(__name__)


@api_view(['POST'])
def connect_integration(request):
    """Connect new integration"""
    try:
        provider = request.data.get('provider')
        credentials = request.data.get('credentials', {})
        settings_data = request.data.get('settings', {})
        name = request.data.get('name', f'{provider.title()} Integration')
        
        if not provider:
            return Response(
                format_error_response('provider is required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # For OAuth providers, generate authorization URL
        if provider in ['quickbooks', 'xero']:
            redirect_uri = request.data.get('redirect_uri', 'http://localhost:3000/integrations/callback')
            auth_data = oauth2_handler.get_authorization_url(provider, redirect_uri)
            
            # Create integration with pending status
            integration = Integration.objects.create(
                provider=provider,
                name=name,
                credentials=credentials,
                settings=settings_data,
                is_active=False
            )
            
            return Response(
                format_success_response({
                    'integration_id': str(integration.integration_id),
                    'status': 'pending_authorization',
                    'authorization_url': auth_data['authorization_url']
                }, 'Authorization URL generated'),
                status=status.HTTP_201_CREATED
            )
        else:
            # Direct API key integration
            integration = Integration.objects.create(
                provider=provider,
                name=name,
                credentials=credentials,
                settings=settings_data,
                is_active=True
            )
            
            return Response(
                format_success_response({
                    'integration_id': str(integration.integration_id),
                    'status': 'connected'
                }, 'Integration connected'),
                status=status.HTTP_201_CREATED
            )
        
    except Exception as e:
        logger.error(f"Error connecting integration: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to connect integration', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def sync_integration(request):
    """Trigger integration sync"""
    try:
        integration_id = request.data.get('integration_id')
        sync_type = request.data.get('sync_type', 'incremental')
        
        if not integration_id:
            return Response(
                format_error_response('integration_id is required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        integration = get_object_or_404(Integration, integration_id=integration_id)
        
        # Create sync job
        job = SyncJob.objects.create(
            integration=integration,
            sync_type=sync_type,
            status='pending'
        )
        
        # Queue sync task
        from .tasks import sync_integration_task
        sync_integration_task.delay(str(integration_id), sync_type)
        
        return Response(
            format_success_response({
                'job_id': str(job.job_id),
                'status': 'queued'
            }, 'Sync job queued')
        )
        
    except Exception as e:
        logger.error(f"Error syncing integration: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to sync integration', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_integration_status(request):
    """Get status of all integrations"""
    try:
        integrations = Integration.objects.all()
        serializer = IntegrationSerializer(integrations, many=True)
        
        return Response(
            format_success_response({'integrations': serializer.data}, 'Integrations retrieved')
        )
        
    except Exception as e:
        logger.error(f"Error getting integration status: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to get integration status', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['DELETE'])
def disconnect_integration(request, integration_id):
    """Disconnect integration"""
    try:
        integration = get_object_or_404(Integration, integration_id=integration_id)
        integration.is_active = False
        integration.save()
        
        return Response(
            format_success_response({'integration_id': str(integration_id)}, 'Integration disconnected')
        )
        
    except Exception as e:
        logger.error(f"Error disconnecting integration: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to disconnect integration', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_integration_logs(request, integration_id):
    """Get integration logs"""
    try:
        integration = get_object_or_404(Integration, integration_id=integration_id)
        
        limit = min(int(request.query_params.get('limit', 50)), 200)
        log_status = request.query_params.get('status')
        
        logs = IntegrationLog.objects.filter(integration=integration)
        
        if log_status:
            logs = logs.filter(status=log_status)
        
        logs = logs[:limit]
        
        serializer = IntegrationLogSerializer(logs, many=True)
        
        return Response(
            format_success_response({'logs': serializer.data}, 'Logs retrieved')
        )
        
    except Exception as e:
        logger.error(f"Error getting integration logs: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to get integration logs', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
