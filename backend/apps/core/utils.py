"""
Utility functions for the core app
"""
import hashlib
import hmac
import logging
from django.conf import settings

logger = logging.getLogger(__name__)


def verify_webhook_signature(payload: str, signature: str) -> bool:
    """
    Verify webhook signature from Next.js
    
    Args:
        payload: The raw request body as string
        signature: The signature from X-Webhook-Signature header
        
    Returns:
        bool: True if signature is valid, False otherwise
    """
    if not settings.WEBHOOK_SECRET:
        logger.warning("WEBHOOK_SECRET not configured, skipping signature verification")
        return True
    
    expected_signature = hmac.new(
        settings.WEBHOOK_SECRET.encode('utf-8'),
        payload.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()
    
    return hmac.compare_digest(expected_signature, signature)


def get_client_ip(request) -> str:
    """
    Get client IP address from request
    
    Args:
        request: Django request object
        
    Returns:
        str: Client IP address
    """
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


def format_error_response(message: str, details: dict = None) -> dict:
    """
    Format error response consistently
    
    Args:
        message: Error message
        details: Additional error details
        
    Returns:
        dict: Formatted error response
    """
    response = {
        'error': True,
        'message': message
    }
    if details:
        response['details'] = details
    return response


def format_success_response(data: dict, message: str = None) -> dict:
    """
    Format success response consistently
    
    Args:
        data: Response data
        message: Optional success message
        
    Returns:
        dict: Formatted success response
    """
    response = {
        'success': True,
        'data': data
    }
    if message:
        response['message'] = message
    return response
