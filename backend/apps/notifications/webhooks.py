"""
Webhook handlers for SendGrid and Twilio
"""
import logging
import json
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.views.decorators.csrf import csrf_exempt
from .services.email import email_service
from .services.sms import sms_service

logger = logging.getLogger(__name__)


@api_view(['POST'])
@csrf_exempt
def sendgrid_webhook(request):
    """
    Handle SendGrid webhook events
    
    POST /api/notifications/webhooks/sendgrid/
    
    Events: delivered, opened, clicked, bounced, spam_report, unsubscribe
    """
    try:
        events = request.data
        
        if not isinstance(events, list):
            events = [events]
        
        for event in events:
            event_type = event.get('event')
            notification_id = event.get('notification_id') or event.get('sg_message_id')
            timestamp = event.get('timestamp')
            
            logger.info(f"SendGrid webhook: {event_type} for {notification_id}")
            
            if event_type == 'delivered':
                email_service.track_delivery(notification_id, 'delivered', timestamp)
            
            elif event_type == 'open':
                email_service.track_delivery(notification_id, 'opened', timestamp)
            
            elif event_type == 'click':
                email_service.track_delivery(notification_id, 'clicked', timestamp)
            
            elif event_type == 'bounce':
                email_service.track_delivery(notification_id, 'bounced', timestamp)
            
            elif event_type == 'unsubscribe':
                # Handle unsubscribe
                email = event.get('email')
                if email:
                    from .models import UnsubscribeList
                    UnsubscribeList.add(email, reason='User unsubscribed via email')
                    logger.info(f"Added {email} to unsubscribe list")
            
            elif event_type == 'spam_report':
                # Handle spam report
                email = event.get('email')
                if email:
                    from .models import UnsubscribeList
                    UnsubscribeList.add(email, reason='Marked as spam')
                    logger.warning(f"Email {email} marked as spam")
        
        return Response({'status': 'success', 'processed': len(events)})
        
    except Exception as e:
        logger.error(f"Error processing SendGrid webhook: {str(e)}", exc_info=True)
        return Response(
            {'status': 'error', 'message': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@csrf_exempt
def twilio_webhook(request):
    """
    Handle Twilio webhook events
    
    POST /api/notifications/webhooks/twilio/
    
    Events: delivered, failed, undelivered
    """
    try:
        # Twilio sends form data, not JSON
        message_sid = request.POST.get('MessageSid') or request.data.get('MessageSid')
        message_status = request.POST.get('MessageStatus') or request.data.get('MessageStatus')
        error_message = request.POST.get('ErrorMessage') or request.data.get('ErrorMessage')
        
        logger.info(f"Twilio webhook: {message_status} for {message_sid}")
        
        # Find notification by provider_id
        from .models import NotificationLog
        
        try:
            notification = NotificationLog.objects.get(provider_id=message_sid)
            
            if message_status == 'delivered':
                sms_service.track_delivery(notification.notification_id, 'delivered')
            
            elif message_status in ['failed', 'undelivered']:
                sms_service.track_delivery(
                    notification.notification_id,
                    message_status,
                    error_message
                )
        
        except NotificationLog.DoesNotExist:
            logger.warning(f"Notification not found for Twilio SID: {message_sid}")
        
        return Response({'status': 'success'})
        
    except Exception as e:
        logger.error(f"Error processing Twilio webhook: {str(e)}", exc_info=True)
        return Response(
            {'status': 'error', 'message': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
