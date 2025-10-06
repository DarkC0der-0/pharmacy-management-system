"""
REST API endpoints for notifications
"""
import logging
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.dateparse import parse_datetime
from apps.core.utils import format_error_response, format_success_response
from .models import EmailTemplate, SMSTemplate, NotificationLog, NotificationPreference
from .serializers import EmailTemplateSerializer, SMSTemplateSerializer, NotificationLogSerializer, NotificationPreferenceSerializer
from .services.email import email_service
from .services.sms import sms_service
from .services.templates import template_renderer
from .tasks import send_email_async, send_sms_async

logger = logging.getLogger(__name__)


@api_view(['POST'])
def send_email(request):
    """
    Send email notification
    
    POST /api/notifications/email/send/
    
    Body:
    {
        "to": "user@example.com",
        "template_id": "adherence_reminder",
        "data": {"patient_name": "John", "medication": "Metformin"},
        "send_at": "2024-01-20T10:00:00Z",  // Optional
        "callback_url": "http://localhost:3000/api/webhooks/django"
    }
    """
    try:
        to = request.data.get('to')
        template_id = request.data.get('template_id')
        data = request.data.get('data', {})
        send_at = request.data.get('send_at')
        callback_url = request.data.get('callback_url')
        user_id = request.data.get('user_id')
        
        if not all([to, template_id]):
            return Response(
                format_error_response('to and template_id are required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Parse send_at if provided
        scheduled_time = None
        if send_at:
            scheduled_time = parse_datetime(send_at)
        
        # Send email (async if scheduled, otherwise sync)
        if scheduled_time and scheduled_time > timezone.now():
            # Create notification log for scheduled send
            notification = NotificationLog.objects.create(
                type='email',
                recipient=to,
                template_id=template_id,
                status='queued',
                scheduled_for=scheduled_time,
                callback_url=callback_url,
                metadata=data
            )
            
            # Queue for later
            send_email_async.apply_async(
                args=[str(notification.notification_id)],
                eta=scheduled_time
            )
            
            message = f'Email scheduled for {scheduled_time.isoformat()}'
        else:
            # Send immediately
            notification = email_service.send(
                to=to,
                template_id=template_id,
                data=data,
                callback_url=callback_url,
                user_id=user_id
            )
            message = 'Email sent successfully'
        
        logger.info(f"Email queued: {notification.notification_id}")
        
        return Response(
            format_success_response(
                {
                    'notification_id': str(notification.notification_id),
                    'status': notification.status,
                    'scheduled_for': notification.scheduled_for.isoformat() if notification.scheduled_for else None
                },
                message
            ),
            status=status.HTTP_201_CREATED
        )
        
    except Exception as e:
        logger.error(f"Error sending email: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to send email', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def send_sms(request):
    """
    Send SMS notification
    
    POST /api/notifications/sms/send/
    """
    try:
        to = request.data.get('to')
        template_id = request.data.get('template_id')
        data = request.data.get('data', {})
        callback_url = request.data.get('callback_url')
        user_id = request.data.get('user_id')
        
        if not all([to, template_id]):
            return Response(
                format_error_response('to and template_id are required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Send SMS
        notification = sms_service.send(
            to=to,
            template_id=template_id,
            data=data,
            callback_url=callback_url,
            user_id=user_id
        )
        
        logger.info(f"SMS sent: {notification.notification_id}")
        
        return Response(
            format_success_response(
                {
                    'notification_id': str(notification.notification_id),
                    'status': notification.status
                },
                'SMS sent successfully'
            ),
            status=status.HTTP_201_CREATED
        )
        
    except Exception as e:
        logger.error(f"Error sending SMS: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to send SMS', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def send_batch(request):
    """
    Send batch notifications
    
    POST /api/notifications/batch/
    """
    try:
        notification_type = request.data.get('type')
        recipients = request.data.get('recipients', [])
        template_id = request.data.get('template_id')
        data = request.data.get('data', {})
        
        if not all([notification_type, recipients, template_id]):
            return Response(
                format_error_response('type, recipients, and template_id are required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if notification_type == 'email':
            notifications = email_service.send_batch(recipients, template_id, data)
        elif notification_type == 'sms':
            # SMS batch sending
            notifications = []
            for recipient in recipients:
                try:
                    notif = sms_service.send(recipient, template_id, data)
                    notifications.append(notif)
                except Exception as e:
                    logger.error(f"Failed to send SMS to {recipient}: {str(e)}")
        else:
            return Response(
                format_error_response('Invalid notification type'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        return Response(
            format_success_response(
                {
                    'total': len(recipients),
                    'sent': len(notifications),
                    'notification_ids': [str(n.notification_id) for n in notifications]
                },
                f'Batch sent: {len(notifications)}/{len(recipients)}'
            )
        )
        
    except Exception as e:
        logger.error(f"Error sending batch: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to send batch', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_notification_status(request, notification_id):
    """
    Get notification status
    
    GET /api/notifications/{notification_id}/status/
    """
    try:
        notification = get_object_or_404(NotificationLog, notification_id=notification_id)
        
        serializer = NotificationLogSerializer(notification)
        
        return Response(
            format_success_response(serializer.data, 'Notification status retrieved')
        )
        
    except Exception as e:
        logger.error(f"Error getting notification status: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to get notification status', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_notification_history(request):
    """
    Get notification history
    
    GET /api/notifications/history/
    
    Query params: ?user_id=...&type=email&status=delivered&limit=50
    """
    try:
        user_id = request.query_params.get('user_id')
        notification_type = request.query_params.get('type')
        notification_status = request.query_params.get('status')
        limit = min(int(request.query_params.get('limit', 50)), 200)
        
        queryset = NotificationLog.objects.all()
        
        if user_id:
            queryset = queryset.filter(metadata__user_id=user_id)
        
        if notification_type:
            queryset = queryset.filter(type=notification_type)
        
        if notification_status:
            queryset = queryset.filter(status=notification_status)
        
        queryset = queryset[:limit]
        
        serializer = NotificationLogSerializer(queryset, many=True)
        
        return Response(
            format_success_response(
                {'notifications': serializer.data, 'count': len(serializer.data)},
                f'Found {len(serializer.data)} notifications'
            )
        )
        
    except Exception as e:
        logger.error(f"Error getting notification history: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to get notification history', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# Template Management Endpoints

@api_view(['POST'])
def create_template(request):
    """Create email or SMS template"""
    try:
        template_type = request.data.get('type')  # email or sms
        
        if template_type == 'email':
            serializer = EmailTemplateSerializer(data=request.data)
        elif template_type == 'sms':
            serializer = SMSTemplateSerializer(data=request.data)
        else:
            return Response(
                format_error_response('Invalid template type'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if serializer.is_valid():
            serializer.save()
            return Response(
                format_success_response(serializer.data, 'Template created successfully'),
                status=status.HTTP_201_CREATED
            )
        
        return Response(
            format_error_response('Validation error', serializer.errors),
            status=status.HTTP_400_BAD_REQUEST
        )
        
    except Exception as e:
        logger.error(f"Error creating template: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to create template', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def preview_template(request, template_id):
    """Preview template with sample data"""
    try:
        template_type = request.data.get('type')
        sample_data = request.data.get('data', {})
        
        if template_type == 'email':
            template = get_object_or_404(EmailTemplate, template_id=template_id)
            preview = template_renderer.preview('email', {
                'subject': template.subject,
                'html_content': template.html_content,
                'text_content': template.text_content
            }, sample_data)
        elif template_type == 'sms':
            template = get_object_or_404(SMSTemplate, template_id=template_id)
            preview = template_renderer.preview('sms', {
                'content': template.content
            }, sample_data)
        else:
            return Response(
                format_error_response('Invalid template type'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        return Response(
            format_success_response(preview, 'Template preview generated')
        )
        
    except Exception as e:
        logger.error(f"Error previewing template: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to preview template', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def list_templates(request):
    """List all templates"""
    try:
        template_type = request.query_params.get('type')
        
        if template_type == 'email':
            templates = EmailTemplate.objects.filter(is_active=True)
            serializer = EmailTemplateSerializer(templates, many=True)
        elif template_type == 'sms':
            templates = SMSTemplate.objects.filter(is_active=True)
            serializer = SMSTemplateSerializer(templates, many=True)
        else:
            # Return both
            email_templates = EmailTemplate.objects.filter(is_active=True)
            sms_templates = SMSTemplate.objects.filter(is_active=True)
            
            return Response(
                format_success_response({
                    'email': EmailTemplateSerializer(email_templates, many=True).data,
                    'sms': SMSTemplateSerializer(sms_templates, many=True).data
                }, 'Templates retrieved')
            )
        
        return Response(
            format_success_response(serializer.data, 'Templates retrieved')
        )
        
    except Exception as e:
        logger.error(f"Error listing templates: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to list templates', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['PUT'])
def update_template(request, template_id):
    """Update template"""
    try:
        template_type = request.data.get('type')
        
        if template_type == 'email':
            template = get_object_or_404(EmailTemplate, template_id=template_id)
            serializer = EmailTemplateSerializer(template, data=request.data, partial=True)
        elif template_type == 'sms':
            template = get_object_or_404(SMSTemplate, template_id=template_id)
            serializer = SMSTemplateSerializer(template, data=request.data, partial=True)
        else:
            return Response(
                format_error_response('Invalid template type'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if serializer.is_valid():
            serializer.save()
            return Response(
                format_success_response(serializer.data, 'Template updated successfully')
            )
        
        return Response(
            format_error_response('Validation error', serializer.errors),
            status=status.HTTP_400_BAD_REQUEST
        )
        
    except Exception as e:
        logger.error(f"Error updating template: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to update template', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['DELETE'])
def delete_template(request, template_id):
    """Delete (deactivate) template"""
    try:
        template_type = request.query_params.get('type')
        
        if template_type == 'email':
            template = get_object_or_404(EmailTemplate, template_id=template_id)
        elif template_type == 'sms':
            template = get_object_or_404(SMSTemplate, template_id=template_id)
        else:
            return Response(
                format_error_response('Invalid template type'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        template.is_active = False
        template.save()
        
        return Response(
            format_success_response({'template_id': template_id}, 'Template deactivated')
        )
        
    except Exception as e:
        logger.error(f"Error deleting template: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to delete template', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET', 'PUT'])
def manage_preferences(request, user_id):
    """Get or update notification preferences"""
    try:
        if request.method == 'GET':
            prefs, created = NotificationPreference.objects.get_or_create(user_id=user_id)
            serializer = NotificationPreferenceSerializer(prefs)
            return Response(
                format_success_response(serializer.data, 'Preferences retrieved')
            )
        
        elif request.method == 'PUT':
            prefs, created = NotificationPreference.objects.get_or_create(user_id=user_id)
            serializer = NotificationPreferenceSerializer(prefs, data=request.data, partial=True)
            
            if serializer.is_valid():
                serializer.save()
                return Response(
                    format_success_response(serializer.data, 'Preferences updated')
                )
            
            return Response(
                format_error_response('Validation error', serializer.errors),
                status=status.HTTP_400_BAD_REQUEST
            )
        
    except Exception as e:
        logger.error(f"Error managing preferences: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to manage preferences', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
