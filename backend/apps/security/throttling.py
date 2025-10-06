"""
Rate limiting throttles
"""
import logging
from rest_framework.throttling import BaseThrottle
from django.core.cache import cache
from django.conf import settings
from .utils import get_client_ip
from .models import RateLimitLog, SecurityEvent
from django.utils import timezone

logger = logging.getLogger(__name__)


class UserRateThrottle(BaseThrottle):
    """
    User-based rate limiting
    """
    rate = '100/minute'
    
    def parse_rate(self, rate):
        """Parse rate string"""
        num, period = rate.split('/')
        num = int(num)
        
        if period == 'second':
            duration = 1
        elif period == 'minute':
            duration = 60
        elif period == 'hour':
            duration = 3600
        elif period == 'day':
            duration = 86400
        else:
            duration = 60
        
        return num, duration
    
    def allow_request(self, request, view):
        """
        Check if request should be allowed
        
        Args:
            request: Django request object
            view: View being accessed
            
        Returns:
            bool: True if allowed, False if rate limit exceeded
        """
        if not getattr(settings, 'RATE_LIMIT_ENABLE', True):
            return True
        
        # Get user identifier
        if hasattr(request, 'user') and request.user.is_authenticated:
            user_id = str(request.user.id)
        else:
            user_id = get_client_ip(request)
        
        # Parse rate
        num_requests, duration = self.parse_rate(self.rate)
        
        # Create cache key
        cache_key = f"throttle_user_{user_id}_{view.__class__.__name__}"
        
        # Get current count
        current_count = cache.get(cache_key, 0)
        
        if current_count >= num_requests:
            # Log rate limit violation
            logger.warning(f"Rate limit exceeded for {user_id}")
            
            RateLimitLog.objects.create(
                user_id=user_id if hasattr(request, 'user') else None,
                ip_address=get_client_ip(request),
                endpoint=request.path,
                requests_count=current_count,
                window_start=timezone.now(),
                window_end=timezone.now(),
                blocked=True
            )
            
            # Create security event for high violations
            if current_count > num_requests * 2:
                SecurityEvent.objects.create(
                    event_type='rate_limit',
                    severity='high',
                    user_id=user_id if hasattr(request, 'user') else None,
                    ip_address=get_client_ip(request),
                    endpoint=request.path,
                    details={'count': current_count, 'limit': num_requests}
                )
            
            # Add rate limit headers
            self.add_rate_limit_headers(request, num_requests, 0, duration)
            
            return False
        
        # Increment counter
        cache.set(cache_key, current_count + 1, duration)
        
        # Add rate limit headers
        remaining = num_requests - current_count - 1
        self.add_rate_limit_headers(request, num_requests, remaining, duration)
        
        return True
    
    def add_rate_limit_headers(self, request, limit, remaining, reset_time):
        """Add rate limit headers to response"""
        if not hasattr(request, '_rate_limit_headers'):
            request._rate_limit_headers = {}
        
        request._rate_limit_headers.update({
            'X-RateLimit-Limit': str(limit),
            'X-RateLimit-Remaining': str(remaining),
            'X-RateLimit-Reset': str(reset_time)
        })


class IPRateThrottle(UserRateThrottle):
    """
    IP-based rate limiting
    """
    rate = '1000/hour'
    
    def allow_request(self, request, view):
        """Check IP-based rate limit"""
        ip_address = get_client_ip(request)
        
        # Override user_id with IP
        request._original_user = getattr(request, 'user', None)
        request.user = type('User', (), {'id': ip_address, 'is_authenticated': True})()
        
        result = super().allow_request(request, view)
        
        # Restore original user
        if hasattr(request, '_original_user'):
            request.user = request._original_user
        
        return result


class EndpointRateThrottle(BaseThrottle):
    """
    Endpoint-specific rate limiting
    """
    rates = {
        '/api/ml/': '10/minute',
        '/api/payments/': '50/minute',
        '/api/analytics/': '20/minute',
    }
    
    def allow_request(self, request, view):
        """Check endpoint-specific rate limit"""
        endpoint = request.path
        
        # Find matching rate
        rate = None
        for prefix, endpoint_rate in self.rates.items():
            if endpoint.startswith(prefix):
                rate = endpoint_rate
                break
        
        if not rate:
            return True  # No specific rate limit
        
        # Use UserRateThrottle logic with custom rate
        throttle = UserRateThrottle()
        throttle.rate = rate
        return throttle.allow_request(request, view)


class BurstThrottle(BaseThrottle):
    """
    Burst protection with average rate enforcement
    """
    rate = '100/minute'
    burst_rate = '20/10seconds'
    
    def allow_request(self, request, view):
        """Check both burst and average rates"""
        # Check burst rate
        burst_throttle = UserRateThrottle()
        burst_throttle.rate = self.burst_rate
        
        if not burst_throttle.allow_request(request, view):
            return False
        
        # Check average rate
        avg_throttle = UserRateThrottle()
        avg_throttle.rate = self.rate
        
        return avg_throttle.allow_request(request, view)
