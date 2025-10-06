"""
Base integration class
"""
import logging
import time
import requests
from django.conf import settings

logger = logging.getLogger(__name__)


class BaseIntegration:
    """
    Abstract base class for all integrations
    """
    
    def __init__(self):
        self.name = None
        self.base_url = None
        self.api_key = None
        self.is_active = False
        self.timeout = getattr(settings, 'INTEGRATION_TIMEOUT', 30)
        self.retry_attempts = getattr(settings, 'INTEGRATION_RETRY_ATTEMPTS', 3)
        self.retry_delay = getattr(settings, 'INTEGRATION_RETRY_DELAY', 5)
    
    def authenticate(self):
        """
        Authenticate with external service
        Should be implemented by subclasses
        """
        raise NotImplementedError("Subclasses must implement authenticate()")
    
    def make_request(self, method, endpoint, data=None, params=None, headers=None):
        """
        Make HTTP request with retry logic
        
        Args:
            method: HTTP method (GET, POST, PUT, DELETE)
            endpoint: API endpoint
            data: Request body data
            params: Query parameters
            headers: Request headers
            
        Returns:
            Response object
        """
        url = f"{self.base_url}/{endpoint.lstrip('/')}"
        
        if headers is None:
            headers = {}
        
        # Add authentication headers
        if self.api_key:
            headers['Authorization'] = f"Bearer {self.api_key}"
        
        for attempt in range(self.retry_attempts):
            try:
                start_time = time.time()
                
                response = requests.request(
                    method=method,
                    url=url,
                    json=data,
                    params=params,
                    headers=headers,
                    timeout=self.timeout
                )
                
                duration_ms = int((time.time() - start_time) * 1000)
                
                # Log request
                self.log_request(method, endpoint, data, response, duration_ms)
                
                # Handle rate limiting
                if response.status_code == 429:
                    retry_after = int(response.headers.get('Retry-After', self.retry_delay))
                    logger.warning(f"Rate limited, waiting {retry_after}s")
                    time.sleep(retry_after)
                    continue
                
                response.raise_for_status()
                return response
                
            except requests.exceptions.RequestException as e:
                logger.error(f"Request failed (attempt {attempt + 1}/{self.retry_attempts}): {str(e)}")
                
                if attempt < self.retry_attempts - 1:
                    time.sleep(self.retry_delay * (attempt + 1))  # Exponential backoff
                else:
                    raise
        
        raise Exception(f"Failed after {self.retry_attempts} attempts")
    
    def log_request(self, method, endpoint, data, response, duration_ms):
        """Log API request"""
        from .models import IntegrationLog
        
        try:
            IntegrationLog.objects.create(
                integration_id=getattr(self, 'integration_id', None),
                action='api_call',
                status='success' if response.status_code < 400 else 'error',
                request_data={'method': method, 'endpoint': endpoint, 'data': data},
                response_data={'status_code': response.status_code, 'body': response.json() if response.content else None},
                duration_ms=duration_ms
            )
        except Exception as e:
            logger.error(f"Error logging request: {str(e)}")
    
    def sync(self):
        """
        Bi-directional data synchronization
        Should be implemented by subclasses
        """
        raise NotImplementedError("Subclasses must implement sync()")
    
    def handle_webhook(self, payload):
        """
        Process incoming webhook
        Should be implemented by subclasses
        
        Args:
            payload: Webhook payload
        """
        raise NotImplementedError("Subclasses must implement handle_webhook()")
