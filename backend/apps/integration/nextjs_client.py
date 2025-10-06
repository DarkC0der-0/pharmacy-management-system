"""
Next.js API Client
Handles communication with Next.js webhooks and API endpoints
"""
import requests
import logging
from typing import Dict, Any, Optional
from django.conf import settings
from apps.core.exceptions import NextJSAPIError

logger = logging.getLogger(__name__)


class NextJSClient:
    """
    Client for making requests to Next.js API
    """

    def __init__(self):
        self.base_url = settings.NEXTJS_API_URL
        self.webhook_url = settings.NEXTJS_WEBHOOK_URL
        self.api_key = settings.DJANGO_API_KEY
        self.timeout = 30

    def _make_request(
        self,
        method: str,
        url: str,
        data: Optional[Dict[str, Any]] = None,
        headers: Optional[Dict[str, str]] = None
    ) -> Dict[str, Any]:
        """
        Make HTTP request to Next.js API
        
        Args:
            method: HTTP method (GET, POST, etc.)
            url: Full URL to request
            data: Request payload
            headers: Additional headers
            
        Returns:
            Response data as dictionary
            
        Raises:
            NextJSAPIError: If request fails
        """
        default_headers = {
            'Content-Type': 'application/json',
            'User-Agent': 'Django-Pharmacy-Backend/1.0',
        }
        
        if self.api_key:
            default_headers['X-API-Key'] = self.api_key
        
        if headers:
            default_headers.update(headers)

        try:
            response = requests.request(
                method=method,
                url=url,
                json=data,
                headers=default_headers,
                timeout=self.timeout
            )
            
            response.raise_for_status()
            
            # Try to parse JSON response
            try:
                return response.json()
            except ValueError:
                return {'success': True, 'data': response.text}
                
        except requests.exceptions.Timeout:
            logger.error(f"Timeout calling Next.js API: {url}")
            raise NextJSAPIError(f"Request to Next.js timed out")
            
        except requests.exceptions.RequestException as e:
            logger.error(f"Error calling Next.js API: {str(e)}")
            raise NextJSAPIError(f"Failed to call Next.js API: {str(e)}")

    def send_webhook_event(
        self,
        event_type: str,
        data: Dict[str, Any],
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Send webhook event to Next.js
        
        Args:
            event_type: Type of event (e.g., 'job.completed', 'email.sent')
            data: Event data
            metadata: Optional metadata
            
        Returns:
            Response from Next.js
        """
        payload = {
            'event': event_type,
            'data': data,
            'metadata': metadata or {},
            'source': 'django'
        }
        
        logger.info(f"Sending webhook event to Next.js: {event_type}")
        
        try:
            return self._make_request('POST', self.webhook_url, payload)
        except NextJSAPIError as e:
            logger.error(f"Failed to send webhook event: {str(e)}")
            # Don't raise - webhook failures shouldn't break Django operations
            return {'success': False, 'error': str(e)}

    def notify_job_completed(
        self,
        job_id: str,
        job_type: str,
        result: Any,
        callback_url: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Notify Next.js that a background job has completed
        
        Args:
            job_id: Job identifier
            job_type: Type of job
            result: Job result data
            callback_url: Optional callback URL (overrides default webhook URL)
            
        Returns:
            Response from Next.js
        """
        data = {
            'job_id': job_id,
            'job_type': job_type,
            'status': 'completed',
            'result': result
        }
        
        if callback_url:
            # Use custom callback URL if provided
            try:
                return self._make_request('POST', callback_url, data)
            except NextJSAPIError as e:
                logger.error(f"Failed to call callback URL: {str(e)}")
                return {'success': False, 'error': str(e)}
        else:
            return self.send_webhook_event('job.completed', data)

    def notify_job_failed(
        self,
        job_id: str,
        job_type: str,
        error: str,
        callback_url: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Notify Next.js that a background job has failed
        
        Args:
            job_id: Job identifier
            job_type: Type of job
            error: Error message
            callback_url: Optional callback URL
            
        Returns:
            Response from Next.js
        """
        data = {
            'job_id': job_id,
            'job_type': job_type,
            'status': 'failed',
            'error': error
        }
        
        if callback_url:
            try:
                return self._make_request('POST', callback_url, data)
            except NextJSAPIError as e:
                logger.error(f"Failed to call callback URL: {str(e)}")
                return {'success': False, 'error': str(e)}
        else:
            return self.send_webhook_event('job.failed', data)

    def sync_data(
        self,
        entity_type: str,
        entity_id: str,
        action: str,
        data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Sync data changes to Next.js
        
        Args:
            entity_type: Type of entity (e.g., 'product', 'customer')
            entity_id: Entity identifier
            action: Action performed ('created', 'updated', 'deleted')
            data: Entity data
            
        Returns:
            Response from Next.js
        """
        return self.send_webhook_event(
            f'{entity_type}.{action}',
            {
                'entity_type': entity_type,
                'entity_id': entity_id,
                'action': action,
                'data': data
            }
        )


# Singleton instance
nextjs_client = NextJSClient()
