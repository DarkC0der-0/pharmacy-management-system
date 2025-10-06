"""
Security middleware
"""
import logging
import time
from django.utils.deprecation import MiddlewareMixin
from .models import IPBlacklist, RequestLog, SecurityEvent
from .utils import get_client_ip

logger = logging.getLogger(__name__)


class RateLimitMiddleware(MiddlewareMixin):
    """
    Rate limiting middleware
    """
    
    def process_request(self, request):
        """Process incoming request"""
        # Check IP blacklist
        ip_address = get_client_ip(request)
        
        if IPBlacklist.is_blocked(ip_address):
            from django.http import JsonResponse
            logger.warning(f"Blocked IP attempted access: {ip_address}")
            return JsonResponse({'error': 'Access denied'}, status=403)
        
        # Store request start time
        request._start_time = time.time()
        
        return None
    
    def process_response(self, request, response):
        """Process response and add rate limit headers"""
        # Add rate limit headers if available
        if hasattr(request, '_rate_limit_headers'):
            for header, value in request._rate_limit_headers.items():
                response[header] = value
        
        return response


class SecurityHeadersMiddleware(MiddlewareMixin):
    """
    Add security headers to responses
    """
    
    def process_response(self, request, response):
        """Add security headers"""
        # Prevent MIME type sniffing
        response['X-Content-Type-Options'] = 'nosniff'
        
        # Prevent clickjacking
        response['X-Frame-Options'] = 'DENY'
        
        # XSS protection
        response['X-XSS-Protection'] = '1; mode=block'
        
        # HSTS
        if not request.is_secure():
            response['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'
        
        # Content Security Policy
        response['Content-Security-Policy'] = "default-src 'self'"
        
        # Referrer Policy
        response['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        
        # Permissions Policy
        response['Permissions-Policy'] = 'geolocation=(), microphone=(), camera=()'
        
        return response


class RequestLoggingMiddleware(MiddlewareMixin):
    """
    Log all API requests
    """
    
    def process_response(self, request, response):
        """Log request details"""
        try:
            # Calculate response time
            if hasattr(request, '_start_time'):
                response_time = (time.time() - request._start_time) * 1000  # ms
            else:
                response_time = 0
            
            # Get user ID
            user_id = None
            if hasattr(request, 'user') and request.user.is_authenticated:
                user_id = str(request.user.id)
            
            # Log request
            RequestLog.objects.create(
                user_id=user_id,
                ip_address=get_client_ip(request),
                method=request.method,
                endpoint=request.path,
                status_code=response.status_code,
                response_time=response_time,
                user_agent=request.META.get('HTTP_USER_AGENT', '')[:500]
            )
            
        except Exception as e:
            logger.error(f"Error logging request: {str(e)}")
        
        return response


class IPFilterMiddleware(MiddlewareMixin):
    """
    IP filtering middleware
    """
    
    def process_request(self, request):
        """Filter requests by IP"""
        ip_address = get_client_ip(request)
        
        # Check blacklist
        if IPBlacklist.is_blocked(ip_address):
            from django.http import JsonResponse
            
            SecurityEvent.objects.create(
                event_type='ip_blocked',
                severity='high',
                ip_address=ip_address,
                endpoint=request.path,
                details={'reason': 'IP in blacklist'}
            )
            
            return JsonResponse({'error': 'Access denied'}, status=403)
        
        return None
