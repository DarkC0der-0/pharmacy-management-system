"""
Email service using SendGrid
"""
import logging
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail, Email, To, Content
from django.conf import settings
from django.utils import timezone
from ..models import EmailTemplate, NotificationLog, UnsubscribeList, NotificationPreference
from .templates import TemplateRenderer

logger = logging.getLogger(__name__)


class EmailService:
    """
    SendGrid email service
    """
    
    def __init__(self):
        self._client = None
        self.from_email = getattr(settings, 'SENDGRID_FROM_EMAIL', 'noreply@pharmacy.com')
        self.from_name = getattr(settings, 'SENDGRID_FROM_NAME', 'Pharmacy System')
        self.renderer = TemplateRenderer()
    
    @property
    def client(self):
        """Lazy initialization of SendGrid client"""
        if self._client is None:
            api_key = getattr(settings, 'SENDGRID_API_KEY', None)
            
            if not api_key:
                logger.warning("SendGrid API key not configured")
                return None
            
            self._client = SendGridAPIClient(api_key)
        return self._client
    
    def send(self, to, template_id, data, send_at=None, callback_url=None, user_id=None):
        """
        Send email
        
        Args:
            to: Recipient email
            template_id: Template ID
            data: Template data dict
            send_at: Optional scheduled send time
            callback_url: Optional callback URL
            user_id: Optional user ID for preferences
            
        Returns:
            NotificationLog instance
        """
        try:
            # Check unsubscribe list
            if UnsubscribeList.is_unsubscribed(to):
                logger.warning(f"Email {to} is unsubscribed")
                raise ValueError(f"Email {to} is in unsubscribe list")
            
            # Get template
            template = EmailTemplate.objects.get(template_id=template_id, is_active=True)
            
            # Check user preferences
            if user_id and not NotificationPreference.can_send_email(user_id, template.category):
                logger.warning(f"User {user_id} has disabled {template.category} emails")
                raise ValueError(f"User has disabled {template.category} emails")
            
            # Render template
            rendered = self.renderer.render_email(template, data)
            
            # Create notification log
            notification = NotificationLog.objects.create(
                type='email',
                recipient=to,
                template_id=template_id,
                status='queued',
                scheduled_for=send_at,
                callback_url=callback_url,
                metadata=data,
                provider='sendgrid'
            )
            
            # Prepare email
            message = Mail(
                from_email=Email(self.from_email, self.from_name),
                to_emails=To(to),
                subject=rendered['subject'],
                html_content=Content("text/html", rendered['html']),
                plain_text_content=Content("text/plain", rendered['text'])
            )
            
            # Add unsubscribe link
            unsubscribe_url = f"{settings.NEXTJS_API_URL}/unsubscribe?token={notification.notification_id}"
            message.add_custom_arg('unsubscribe_url', unsubscribe_url)
            
            # Add tracking
            message.tracking_settings = {
                'click_tracking': {'enable': True},
                'open_tracking': {'enable': True}
            }
            
            # Schedule if needed
            if send_at:
                message.send_at = int(send_at.timestamp())
            
            # Send email
            response = self.client.send(message)
            
            # Update notification
            notification.mark_sent(provider_id=response.headers.get('X-Message-Id'))
            
            logger.info(f"Email sent: {notification.notification_id} to {to}")
            
            return notification
            
        except EmailTemplate.DoesNotExist:
            logger.error(f"Template {template_id} not found")
            raise
        except Exception as e:
            logger.error(f"Error sending email: {str(e)}", exc_info=True)
            if 'notification' in locals():
                notification.mark_failed(str(e))
            raise
    
    def send_batch(self, recipients, template_id, data):
        """
        Send batch emails (up to 1000 recipients)
        
        Args:
            recipients: List of email addresses
            template_id: Template ID
            data: Template data dict
            
        Returns:
            List of NotificationLog instances
        """
        from ..models import NotificationBatch
        
        try:
            # Validate batch size
            if len(recipients) > settings.MAX_BATCH_SIZE:
                raise ValueError(f"Batch size exceeds maximum of {settings.MAX_BATCH_SIZE}")
            
            # Get template
            template = EmailTemplate.objects.get(template_id=template_id, is_active=True)
            
            # Create batch record
            batch = NotificationBatch.objects.create(
                type='email',
                template_id=template_id,
                total_recipients=len(recipients),
                status='processing'
            )
            
            notifications = []
            
            # Filter out unsubscribed emails
            valid_recipients = [
                email for email in recipients
                if not UnsubscribeList.is_unsubscribed(email)
            ]
            
            # Send to each recipient
            for recipient in valid_recipients:
                try:
                    notification = self.send(recipient, template_id, data)
                    notifications.append(notification)
                    batch.sent_count += 1
                except Exception as e:
                    logger.error(f"Failed to send to {recipient}: {str(e)}")
                    batch.failed_count += 1
            
            # Update batch
            batch.status = 'completed'
            batch.completed_at = timezone.now()
            batch.save()
            
            logger.info(f"Batch {batch.batch_id} completed: {batch.sent_count}/{batch.total_recipients} sent")
            
            return notifications
            
        except Exception as e:
            logger.error(f"Error sending batch emails: {str(e)}", exc_info=True)
            raise
    
    def track_delivery(self, notification_id, event_type, timestamp=None):
        """
        Track email delivery events
        
        Args:
            notification_id: Notification ID
            event_type: Event type (delivered, opened, clicked, bounced)
            timestamp: Event timestamp
        """
        try:
            notification = NotificationLog.objects.get(notification_id=notification_id)
            
            if event_type == 'delivered':
                notification.mark_delivered()
            elif event_type == 'opened':
                notification.mark_opened()
            elif event_type == 'clicked':
                notification.mark_clicked()
            elif event_type == 'bounced':
                notification.status = 'bounced'
                notification.bounced_at = timestamp or timezone.now()
                notification.save()
            
            # Send callback if configured
            if notification.callback_url and not notification.callback_sent:
                self._send_callback(notification)
            
            logger.info(f"Tracked {event_type} for notification {notification_id}")
            
        except NotificationLog.DoesNotExist:
            logger.error(f"Notification {notification_id} not found")
        except Exception as e:
            logger.error(f"Error tracking delivery: {str(e)}", exc_info=True)
    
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
            
            logger.info(f"Callback sent for notification {notification.notification_id}")
            
        except Exception as e:
            logger.error(f"Error sending callback: {str(e)}", exc_info=True)


# Singleton instance
email_service = EmailService()
