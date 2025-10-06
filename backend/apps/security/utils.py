"""
Security utilities
"""
import hashlib
import secrets
import logging
from django.conf import settings

logger = logging.getLogger(__name__)


def generate_api_key():
    """
    Generate secure API key
    
    Returns:
        str: API key in format pk_live_... or pk_test_...
    """
    prefix = 'live' if not settings.DEBUG else 'test'
    random_part = secrets.token_urlsafe(32)
    key = f"pk_{prefix}_{random_part}"
    return key


def hash_api_key(key):
    """
    Hash API key for secure storage
    
    Args:
        key: API key string
        
    Returns:
        str: SHA256 hash of the key
    """
    return hashlib.sha256(key.encode()).hexdigest()


def verify_api_key(key, key_hash):
    """
    Verify API key matches hash
    
    Args:
        key: API key to verify
        key_hash: Stored hash
        
    Returns:
        bool: True if key matches hash
    """
    return hash_api_key(key) == key_hash


def get_client_ip(request):
    """
    Get real client IP address (handle proxies)
    
    Args:
        request: Django request object
        
    Returns:
        str: Client IP address
    """
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0].strip()
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


def check_suspicious_activity(user_id, ip_address):
    """
    Check for suspicious activity patterns
    
    Args:
        user_id: User identifier
        ip_address: IP address
        
    Returns:
        dict: Risk assessment with score and flags
    """
    from .models import SecurityEvent, RequestLog
    from datetime import timedelta
    from django.utils import timezone
    
    risk_score = 0
    flags = []
    
    # Check failed auth attempts in last hour
    one_hour_ago = timezone.now() - timedelta(hours=1)
    failed_attempts = SecurityEvent.objects.filter(
        user_id=user_id,
        event_type='failed_auth',
        created_at__gte=one_hour_ago
    ).count()
    
    if failed_attempts > 5:
        risk_score += 30
        flags.append('multiple_failed_auth')
    
    # Check requests from multiple IPs
    if user_id:
        recent_ips = RequestLog.objects.filter(
            user_id=user_id,
            created_at__gte=one_hour_ago
        ).values_list('ip_address', flat=True).distinct()
        
        if len(recent_ips) > 5:
            risk_score += 20
            flags.append('multiple_ips')
    
    # Check request rate
    request_count = RequestLog.objects.filter(
        ip_address=ip_address,
        created_at__gte=one_hour_ago
    ).count()
    
    if request_count > 1000:
        risk_score += 40
        flags.append('high_request_rate')
    
    # Determine risk level
    if risk_score >= 70:
        risk_level = 'critical'
    elif risk_score >= 50:
        risk_level = 'high'
    elif risk_score >= 30:
        risk_level = 'medium'
    else:
        risk_level = 'low'
    
    return {
        'risk_score': risk_score,
        'risk_level': risk_level,
        'flags': flags
    }


def generate_request_signature(data, secret_key):
    """
    Generate HMAC signature for request
    
    Args:
        data: Request data
        secret_key: Secret key
        
    Returns:
        str: HMAC signature
    """
    import hmac
    import json
    
    message = json.dumps(data, sort_keys=True).encode()
    signature = hmac.new(
        secret_key.encode(),
        message,
        hashlib.sha256
    ).hexdigest()
    
    return signature


def verify_request_signature(data, signature, secret_key):
    """
    Verify request signature
    
    Args:
        data: Request data
        signature: Provided signature
        secret_key: Secret key
        
    Returns:
        bool: True if signature is valid
    """
    expected_signature = generate_request_signature(data, secret_key)
    return hmac.compare_digest(signature, expected_signature)
