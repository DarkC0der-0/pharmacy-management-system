"""
Webhook sender for Next.js integration
"""
import requests
import logging
from time import sleep
from django.conf import settings

logger = logging.getLogger(__name__)


class NextJSWebhookSender:
    """
    Sends webhooks to Next.js with retry logic
    """
    
    def __init__(self, max_retries=3, timeout=30):
        self.max_retries = max_retries
        self.timeout = timeout
        self.base_url = settings.NEXTJS_WEBHOOK_URL
    
    def send(self, url, data, event_type='job.completed'):
        """
        Send webhook with exponential backoff retry
        
        Args:
            url: Webhook URL (if None, uses default)
            data: Payload data
            event_type: Type of event
            
        Returns:
            tuple: (success: bool, response_data: dict)
        """
        webhook_url = url or self.base_url
        
        if not webhook_url:
            logger.warning("No webhook URL configured")
            return False, {'error': 'No webhook URL'}
        
        payload = {
            'event': event_type,
            'data': data,
            'source': 'django_celery'
        }
        
        headers = {
            'Content-Type': 'application/json',
            'User-Agent': 'Django-Celery-Worker/1.0'
        }
        
        # Add API key if configured
        if hasattr(settings, 'DJANGO_API_KEY') and settings.DJANGO_API_KEY:
            headers['X-API-Key'] = settings.DJANGO_API_KEY
        
        for attempt in range(self.max_retries):
            try:
                logger.info(f"Sending webhook to {webhook_url} (attempt {attempt + 1}/{self.max_retries})")
                
                response = requests.post(
                    webhook_url,
                    json=payload,
                    headers=headers,
                    timeout=self.timeout
                )
                
                response.raise_for_status()
                
                logger.info(f"Webhook sent successfully to {webhook_url}")
                
                try:
                    return True, response.json()
                except ValueError:
                    return True, {'status': 'success', 'text': response.text}
                    
            except requests.exceptions.Timeout:
                logger.warning(f"Webhook timeout on attempt {attempt + 1}")
                if attempt < self.max_retries - 1:
                    sleep(2 ** attempt)  # Exponential backoff: 1s, 2s, 4s
                    
            except requests.exceptions.RequestException as e:
                logger.error(f"Webhook error on attempt {attempt + 1}: {str(e)}")
                if attempt < self.max_retries - 1:
                    sleep(2 ** attempt)
                else:
                    return False, {'error': str(e)}
        
        logger.error(f"Failed to send webhook after {self.max_retries} attempts")
        return False, {'error': 'Max retries exceeded'}
    
    def send_job_completed(self, job_id, job_type, result, callback_url=None):
        """Send job completion webhook"""
        data = {
            'job_id': str(job_id),
            'job_type': job_type,
            'status': 'completed',
            'result': result
        }
        return self.send(callback_url, data, 'job.completed')
    
    def send_job_failed(self, job_id, job_type, error, callback_url=None):
        """Send job failure webhook"""
        data = {
            'job_id': str(job_id),
            'job_type': job_type,
            'status': 'failed',
            'error': error
        }
        return self.send(callback_url, data, 'job.failed')
    
    def send_job_progress(self, job_id, job_type, progress, callback_url=None):
        """Send job progress update"""
        data = {
            'job_id': str(job_id),
            'job_type': job_type,
            'status': 'running',
            'progress': progress
        }
        return self.send(callback_url, data, 'job.progress')


# Singleton instance
webhook_sender = NextJSWebhookSender()
