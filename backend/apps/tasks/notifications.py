"""
Notification tasks - Email and SMS
"""
import logging
from celery import shared_task
from django.utils import timezone
from .models import BackgroundJob, JobLog
from .webhook import webhook_sender

logger = logging.getLogger(__name__)


@shared_task(bind=True, queue='high_priority', max_retries=3)
def send_email_task(self, job_id, to, template, data, callback_url=None):
    """
    Send email via SendGrid
    
    Args:
        job_id: BackgroundJob ID
        to: Recipient email
        template: Email template name
        data: Template data
        callback_url: Optional callback URL
    """
    try:
        # Get job
        job = BackgroundJob.objects.get(job_id=job_id)
        job.mark_started()
        
        JobLog.log(job, 'info', f'Starting email send to {to}')
        
        # TODO: Implement actual SendGrid integration
        # For now, simulate email sending
        import time
        time.sleep(2)  # Simulate API call
        
        result = {
            'to': to,
            'template': template,
            'sent': True,
            'sent_at': timezone.now().isoformat(),
            'message_id': f'msg_{job_id}'
        }
        
        JobLog.log(job, 'info', f'Email sent successfully to {to}')
        
        # Mark job as completed
        job.mark_completed(result)
        
        # Send webhook notification
        if callback_url:
            webhook_sender.send_job_completed(job_id, 'email', result, callback_url)
        
        return result
        
    except BackgroundJob.DoesNotExist:
        logger.error(f"Job {job_id} not found")
        raise
        
    except Exception as exc:
        logger.error(f"Error sending email: {str(exc)}", exc_info=True)
        
        try:
            job = BackgroundJob.objects.get(job_id=job_id)
            job.retry_count += 1
            job.save()
            
            JobLog.log(job, 'error', f'Email send failed: {str(exc)}')
            
            # Retry with exponential backoff
            if job.retry_count < job.max_retries:
                raise self.retry(exc=exc, countdown=60 * (2 ** job.retry_count))
            else:
                job.mark_failed(str(exc))
                if callback_url:
                    webhook_sender.send_job_failed(job_id, 'email', str(exc), callback_url)
        except:
            pass
        
        raise


@shared_task(bind=True, queue='high_priority', max_retries=3)
def send_sms_task(self, job_id, phone, message, callback_url=None):
    """
    Send SMS via Twilio
    
    Args:
        job_id: BackgroundJob ID
        phone: Phone number
        message: SMS message
        callback_url: Optional callback URL
    """
    try:
        job = BackgroundJob.objects.get(job_id=job_id)
        job.mark_started()
        
        JobLog.log(job, 'info', f'Starting SMS send to {phone}')
        
        # TODO: Implement actual Twilio integration
        # For now, simulate SMS sending
        import time
        time.sleep(1)
        
        result = {
            'phone': phone,
            'message': message,
            'sent': True,
            'sent_at': timezone.now().isoformat(),
            'sid': f'sms_{job_id}'
        }
        
        JobLog.log(job, 'info', f'SMS sent successfully to {phone}')
        
        job.mark_completed(result)
        
        if callback_url:
            webhook_sender.send_job_completed(job_id, 'sms', result, callback_url)
        
        return result
        
    except BackgroundJob.DoesNotExist:
        logger.error(f"Job {job_id} not found")
        raise
        
    except Exception as exc:
        logger.error(f"Error sending SMS: {str(exc)}", exc_info=True)
        
        try:
            job = BackgroundJob.objects.get(job_id=job_id)
            job.retry_count += 1
            job.save()
            
            JobLog.log(job, 'error', f'SMS send failed: {str(exc)}')
            
            if job.retry_count < job.max_retries:
                raise self.retry(exc=exc, countdown=60 * (2 ** job.retry_count))
            else:
                job.mark_failed(str(exc))
                if callback_url:
                    webhook_sender.send_job_failed(job_id, 'sms', str(exc), callback_url)
        except:
            pass
        
        raise


@shared_task(queue='high_priority')
def send_bulk_notifications(job_id, recipients, template, data):
    """
    Send bulk notifications (email or SMS)
    
    Args:
        job_id: BackgroundJob ID
        recipients: List of recipients with type (email/sms)
        template: Template name
        data: Template data
    """
    try:
        job = BackgroundJob.objects.get(job_id=job_id)
        job.mark_started()
        
        total = len(recipients)
        sent = 0
        failed = 0
        
        JobLog.log(job, 'info', f'Starting bulk send to {total} recipients')
        
        for i, recipient in enumerate(recipients):
            try:
                if recipient['type'] == 'email':
                    # Send email
                    pass  # Implement email sending
                elif recipient['type'] == 'sms':
                    # Send SMS
                    pass  # Implement SMS sending
                
                sent += 1
                
            except Exception as e:
                logger.error(f"Failed to send to {recipient}: {str(e)}")
                failed += 1
            
            # Update progress
            progress = int(((i + 1) / total) * 100)
            job.update_progress(progress)
        
        result = {
            'total': total,
            'sent': sent,
            'failed': failed,
            'success_rate': (sent / total * 100) if total > 0 else 0
        }
        
        JobLog.log(job, 'info', f'Bulk send completed: {sent}/{total} sent')
        
        job.mark_completed(result)
        
        return result
        
    except Exception as exc:
        logger.error(f"Error in bulk send: {str(exc)}", exc_info=True)
        try:
            job = BackgroundJob.objects.get(job_id=job_id)
            job.mark_failed(str(exc))
        except:
            pass
        raise
