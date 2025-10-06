"""
Authentication classes for JWT, API keys, and service-to-service
"""
import logging
import jwt
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from django.conf import settings
from django.contrib.auth.models import AnonymousUser
from .models import APIKey, SecurityEvent, IPBlacklist
from .utils import get_client_ip, verify_api_key

logger = logging.getLogger(__name__)


class JWTAuthentication(BaseAuthentication):
    """
    JWT token authentication from Next.js
    """
    
    def authenticate(self, request):
        """
        Authenticate request using JWT token
        
        Args:
            request: Django request object
            
        Returns:
            tuple: (user, token) or None
        """
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        
        if not auth_header.startswith('Bearer '):
            return None
        
        token = auth_header.split(' ')[1]
        
        try:
            # Decode and validate JWT
            payload = jwt.decode(
                token,
                settings.JWT_SECRET_KEY,
                algorithms=[settings.JWT_ALGORITHM]
            )
            
            # Extract user information
            user_id = payload.get('user_id')
            permissions = payload.get('permissions', [])
            
            if not user_id:
                raise AuthenticationFailed('Invalid token payload')
            
            # Create user object (simplified)
            user = type('User', (), {
                'id': user_id,
                'is_authenticated': True,
                'permissions': permissions
            })()
            
            return (user, token)
            
        except jwt.ExpiredSignatureError:
            logger.warning(f"Expired JWT token from {get_client_ip(request)}")
            SecurityEvent.objects.create(
                event_type='invalid_token',
                severity='medium',
                ip_address=get_client_ip(request),
                details={'error': 'Token expired'}
            )
            raise AuthenticationFailed('Token has expired')
            
        except jwt.InvalidTokenError as e:
            logger.warning(f"Invalid JWT token from {get_client_ip(request)}: {str(e)}")
            SecurityEvent.objects.create(
                event_type='invalid_token',
                severity='high',
                ip_address=get_client_ip(request),
                details={'error': str(e)}
            )
            raise AuthenticationFailed('Invalid token')


class APIKeyAuthentication(BaseAuthentication):
    """
    API key authentication
    """
    
    def authenticate(self, request):
        """
        Authenticate request using API key
        
        Args:
            request: Django request object
            
        Returns:
            tuple: (user, api_key) or None
        """
        api_key = request.META.get('HTTP_X_API_KEY', '')
        
        if not api_key:
            return None
        
        # Check IP blacklist
        ip_address = get_client_ip(request)
        if IPBlacklist.is_blocked(ip_address):
            logger.warning(f"Blocked IP attempted access: {ip_address}")
            raise AuthenticationFailed('Access denied')
        
        try:
            # Find API key by hash
            from .utils import hash_api_key
            key_hash = hash_api_key(api_key)
            
            api_key_obj = APIKey.objects.get(
                key_hash=key_hash,
                is_active=True
            )
            
            # Check expiration
            if api_key_obj.is_expired():
                logger.warning(f"Expired API key used: {api_key_obj.key_id}")
                raise AuthenticationFailed('API key has expired')
            
            # Check IP whitelist if configured
            if api_key_obj.ip_whitelist:
                if ip_address not in api_key_obj.ip_whitelist:
                    logger.warning(f"API key used from non-whitelisted IP: {ip_address}")
                    SecurityEvent.objects.create(
                        event_type='suspicious_activity',
                        severity='high',
                        user_id=api_key_obj.user_id,
                        ip_address=ip_address,
                        details={'reason': 'IP not in whitelist'}
                    )
                    raise AuthenticationFailed('Access denied from this IP')
            
            # Update last used
            api_key_obj.mark_used()
            
            # Create user object
            user = type('User', (), {
                'id': api_key_obj.user_id,
                'is_authenticated': True,
                'permissions': api_key_obj.permissions,
                'rate_limit': api_key_obj.rate_limit
            })()
            
            return (user, api_key_obj)
            
        except APIKey.DoesNotExist:
            logger.warning(f"Invalid API key from {ip_address}")
            SecurityEvent.objects.create(
                event_type='failed_auth',
                severity='medium',
                ip_address=ip_address,
                details={'error': 'Invalid API key'}
            )
            raise AuthenticationFailed('Invalid API key')


class ServiceAuthentication(BaseAuthentication):
    """
    Service-to-service authentication
    """
    
    def authenticate(self, request):
        """
        Authenticate service-to-service requests
        
        Args:
            request: Django request object
            
        Returns:
            tuple: (service, token) or None
        """
        service_token = request.META.get('HTTP_X_SERVICE_TOKEN', '')
        
        if not service_token:
            return None
        
        # Verify service token
        if service_token != settings.SERVICE_SECRET_TOKEN:
            logger.warning(f"Invalid service token from {get_client_ip(request)}")
            raise AuthenticationFailed('Invalid service token')
        
        # Check IP whitelist for services
        ip_address = get_client_ip(request)
        from .models import IPWhitelist
        
        if not IPWhitelist.objects.filter(ip_address=ip_address, is_active=True).exists():
            logger.warning(f"Service request from non-whitelisted IP: {ip_address}")
            raise AuthenticationFailed('Service IP not whitelisted')
        
        # Create service identity
        service = type('Service', (), {
            'id': 'service',
            'is_authenticated': True,
            'is_service': True,
            'permissions': ['admin']
        })()
        
        return (service, service_token)
