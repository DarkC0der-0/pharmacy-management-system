"""
SMS service using Twilio
"""
import logging
import phonenumbers
from twilio.rest import Client
from twilio.base.exceptions import TwilioRestException
from django.conf import settings
from django.utils import timezone
from ..models import SMSTemplate, NotificationLog, NotificationPreference
from .templates import TemplateRenderer

logger = logging.getLogger(__name__)


class SMSService:
    """
    Twilio SMS service
    """
    
    def __init__(self):
        self._client = None
        self.from_number = getattr(settings, 'TWILIO_PHONE_NUMBER', None)
        self.renderer = TemplateRenderer()
    
    @property
    def client(self):
        """Lazy initialization of Twilio client"""
        if self._client is None:
            account_sid = getattr(settings, 'TWILIO_ACCOUNT_SID', None)
            auth_token = getattr(settings, 'TWILIO_AUTH_TOKEN', None)
            
            if not account_sid or not auth_token:
                logger.warning("Twilio credentials not configured")
                return None
            
            self._client = Client(account_sid, auth_token)
        return self._client
    
    def send(self, to, template_id, data, callback_url=None, user_id=None):
        """
        Send SMS
        
        Args:
            to: Recipient phone number
            template_id: Template ID
            data: Template data dict
            callback_url: Optional callback URL
            user_id: Optional user ID for preferences
            
        Returns:
            NotificationLog instance
        """
        try:
            # Validate phone number
            phone = self.validate_phone(to)
            
            # Get template
            template = SMSTemplate.objects.get(template_id=template_id, is_active=True)
            
            # Check user preferences
            if user_id and not NotificationPreference.can_send_sms(user_id):
                logger.warning(f"User {user_id} has disabled SMS")
                raise ValueError(f"User has disabled SMS notifications")
            
            # Render template
            content = self.renderer.render_sms(template, data)
            
            # Create notification log
            notification = NotificationLog.objects.create(
                type='sms',
                recipient=phone,
                template_id=template_id,
                status='queued',
                callback_url=callback_url,
                metadata=data,
                provider='twilio'
            )
            
            # Send SMS
            message = self.client.messages.create(
                body=content,
                from_=self.from_number,
                to=phone,
                status_callback=f"{settings.NEXTJS_API_URL}/api/notifications/webhooks/twilio/"
            )
            
            # Update notification
            notification.mark_sent(provider_id=message.sid)
            
            # Calculate cost (approximate)
            notification.cost = 0.0075  # $0.0075 per SMS
            notification.save(update_fields=['cost'])
            
            logger.info(f"SMS sent: {notification.notification_id} to {phone}")
            
            return notification
            
        except SMSTemplate.DoesNotExist:
            logger.error(f"Template {template_id} not found")
            raise
        except TwilioRestException as e:
            logger.error(f"Twilio error: {str(e)}", exc_info=True)
            if 'notification' in locals():
                notification.mark_failed(str(e))
            raise
        except Exception as e:
            logger.error(f"Error sending SMS: {str(e)}", exc_info=True)
            if 'notification' in locals():
                notification.mark_failed(str(e))
            raise
    
    def validate_phone(self, phone_number):
        """
        Validate and format phone number
        
        Args:
            phone_number: Phone number string
            
        Returns:
            Formatted phone number in E.164 format
        """
        try:
            # Parse phone number
            parsed = phonenumbers.parse(phone_number, "US")
            
            # Validate
            if not phonenumbers.is_valid_number(parsed):
                raise ValueError(f"Invalid phone number: {phone_number}")
            
            # Format to E.164
            formatted = phonenumbers.format_number(
                parsed,
                phonenumbers.PhoneNumberFormat.E164
            )
            
            return formatted
            
        except phonenumbers.NumberParseException as e:
            logger.error(f"Phone number parse error: {str(e)}")
            raise ValueError(f"Invalid phone number format: {phone_number}")
    
    def get_delivery_status(self, provider_id):
        """
        Get SMS delivery status from Twilio
        
        Args:
            provider_id: Twilio message SID
            
        Returns:
            dict with status information
        """
        try:
            message = self.client.messages(provider_id).fetch()
            
            return {
                'status': message.status,
                'error_code': message.error_code,
                'error_message': message.error_message,
                'price': message.price,
                'date_sent': message.date_sent,
                'date_updated': message.date_updated
            }
            
        except TwilioRestException as e:
            logger.error(f"Error fetching SMS status: {str(e)}", exc_info=True)
            raise
    
    def track_delivery(self, notification_id, status, error_message=None):
        """
        Track SMS delivery status
        
        Args:
            notification_id: Notification ID
            status: Delivery status
            error_message: Optional error message
        """
        try:
            notification = NotificationLog.objects.get(notification_id=notification_id)
            
            if status == 'delivered':
                notification.mark_delivered()
            elif status in ['failed', 'undelivered']:
                notification.mark_failed(error_message or f"SMS {status}")
            
            # Send callback if configured
            if notification.callback_url and not notification.callback_sent:
                self._send_callback(notification)
            
            logger.info(f"Tracked {status} for SMS {notification_id}")
            
        except NotificationLog.DoesNotExist:
            logger.error(f"Notification {notification_id} not found")
        except Exception as e:
            logger.error(f"Error tracking SMS delivery: {str(e)}", exc_info=True)
    
    def _send_callback(self, notification):
        """Send callback to webhook URL"""
        import requests
        
        try:
            data = {
                'notification_id': str(notification.notification_id),
                'type': notification.type,
                'status': notification.status,
                'recipient': notification.recipient,
                'template_id': notification.template_id,
                'sent_at': notification.sent_at.isoformat() if notification.sent_at else None,
                'delivered_at': notification.delivered_at.isoformat() if notification.delivered_at else None
            }
            
            response = requests.post(
                notification.callback_url,
                json=data,
                timeout=10
            )
            
            response.raise_for_status()
            
            notification.callback_sent = True
            notification.save(update_fields=['callback_sent'])
            
            logger.info(f"Callback sent for SMS {notification.notification_id}")
            
        except Exception as e:
            logger.error(f"Error sending callback: {str(e)}", exc_info=True)


# Singleton instance
sms_service = SMSService()
