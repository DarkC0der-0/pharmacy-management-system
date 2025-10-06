"""
Celery tasks for notifications
"""
import logging
from celery import shared_task
from django.utils import timezone
from .models import NotificationLog, NotificationBatch
from .services.email import email_service
from .services.sms import sms_service

logger = logging.getLogger(__name__)


@shared_task(bind=True, queue='high_priority', max_retries=3)
def send_email_async(self, notification_id):
    """
    Send email asynchronously
    
    Args:
        notification_id: NotificationLog ID
    """
    try:
        notification = NotificationLog.objects.get(notification_id=notification_id)
        
        # Send email
        email_service.send(
            to=notification.recipient,
            template_id=notification.template_id,
            data=notification.metadata,
            callback_url=notification.callback_url
        )
        
        logger.info(f"Email sent async: {notification_id}")
        
    except NotificationLog.DoesNotExist:
        logger.error(f"Notification {notification_id} not found")
    except Exception as exc:
        logger.error(f"Error sending email async: {str(exc)}", exc_info=True)
        
        # Retry with exponential backoff
        try:
            notification = NotificationLog.objects.get(notification_id=notification_id)
            notification.retry_count += 1
            notification.save()
            
            if notification.retry_count < 3:
                raise self.retry(exc=exc, countdown=60 * (2 ** notification.retry_count))
            else:
                notification.mark_failed(str(exc))
        except:
            pass
        
        raise


@shared_task(bind=True, queue='high_priority', max_retries=3)
def send_sms_async(self, notification_id):
    """
    Send SMS asynchronously
    
    Args:
        notification_id: NotificationLog ID
    """
    try:
        notification = NotificationLog.objects.get(notification_id=notification_id)
        
        # Send SMS
        sms_service.send(
            to=notification.recipient,
            template_id=notification.template_id,
            data=notification.metadata,
            callback_url=notification.callback_url
        )
        
        logger.info(f"SMS sent async: {notification_id}")
        
    except NotificationLog.DoesNotExist:
        logger.error(f"Notification {notification_id} not found")
    except Exception as exc:
        logger.error(f"Error sending SMS async: {str(exc)}", exc_info=True)
        
        # Retry
        try:
            notification = NotificationLog.objects.get(notification_id=notification_id)
            notification.retry_count += 1
            notification.save()
            
            if notification.retry_count < 3:
                raise self.retry(exc=exc, countdown=60 * (2 ** notification.retry_count))
            else:
                notification.mark_failed(str(exc))
        except:
            pass
        
        raise


@shared_task(queue='normal')
def process_batch_notifications(batch_id):
    """
    Process batch notifications
    
    Args:
        batch_id: NotificationBatch ID
    """
    try:
        batch = NotificationBatch.objects.get(batch_id=batch_id)
        batch.status = 'processing'
        batch.save()
        
        # Get all notifications for this batch
        notifications = NotificationLog.objects.filter(
            metadata__batch_id=str(batch_id),
            status='queued'
        )
        
        for notification in notifications:
            try:
                if notification.type == 'email':
                    send_email_async.delay(str(notification.notification_id))
                elif notification.type == 'sms':
                    send_sms_async.delay(str(notification.notification_id))
                
                batch.sent_count += 1
            except Exception as e:
                logger.error(f"Error processing notification {notification.notification_id}: {str(e)}")
                batch.failed_count += 1
        
        batch.status = 'completed'
        batch.completed_at = timezone.now()
        batch.save()
        
        logger.info(f"Batch {batch_id} processed: {batch.sent_count}/{batch.total_recipients}")
        
    except NotificationBatch.DoesNotExist:
        logger.error(f"Batch {batch_id} not found")
    except Exception as e:
        logger.error(f"Error processing batch: {str(e)}", exc_info=True)
        try:
            batch = NotificationBatch.objects.get(batch_id=batch_id)
            batch.status = 'failed'
            batch.save()
        except:
            pass


@shared_task(queue='low')
def cleanup_old_logs():
    """
    Clean up old notification logs (older than 90 days)
    """
    try:
        from datetime import timedelta
        
        cutoff = timezone.now() - timedelta(days=90)
        
        # Delete old logs except important ones
        deleted_count = NotificationLog.objects.filter(
            created_at__lt=cutoff,
            status__in=['delivered', 'failed', 'bounced']
        ).delete()[0]
        
        logger.info(f"Cleaned up {deleted_count} old notification logs")
        
        return {'deleted': deleted_count}
        
    except Exception as e:
        logger.error(f"Error cleaning up logs: {str(e)}", exc_info=True)
        raise


@shared_task(queue='normal')
def send_scheduled_notifications():
    """
    Send scheduled notifications that are due
    """
    try:
        # Get notifications scheduled for now or earlier
        due_notifications = NotificationLog.objects.filter(
            status='queued',
            scheduled_for__lte=timezone.now()
        )
        
        count = 0
        for notification in due_notifications:
            try:
                if notification.type == 'email':
                    send_email_async.delay(str(notification.notification_id))
                elif notification.type == 'sms':
                    send_sms_async.delay(str(notification.notification_id))
                count += 1
            except Exception as e:
                logger.error(f"Error scheduling notification {notification.notification_id}: {str(e)}")
        
        logger.info(f"Scheduled {count} notifications")
        
        return {'scheduled': count}
        
    except Exception as e:
        logger.error(f"Error sending scheduled notifications: {str(e)}", exc_info=True)
        raise


@shared_task(queue='normal')
def update_delivery_statuses():
    """
    Update delivery statuses for pending notifications
    """
    try:
        # Get notifications sent but not yet delivered
        pending = NotificationLog.objects.filter(
            status='sent',
            type='sms',
            sent_at__isnull=False
        )
        
        updated = 0
        for notification in pending[:100]:  # Limit to 100 to avoid rate limits
            try:
                if notification.provider_id:
                    status_info = sms_service.get_delivery_status(notification.provider_id)
                    
                    if status_info['status'] == 'delivered':
                        notification.mark_delivered()
                        updated += 1
                    elif status_info['status'] in ['failed', 'undelivered']:
                        notification.mark_failed(status_info.get('error_message', 'Delivery failed'))
                        updated += 1
            except Exception as e:
                logger.error(f"Error updating status for {notification.notification_id}: {str(e)}")
        
        logger.info(f"Updated {updated} delivery statuses")
        
        return {'updated': updated}
        
    except Exception as e:
        logger.error(f"Error updating delivery statuses: {str(e)}", exc_info=True)
        raise
