"""
Custom permissions for security
"""
from rest_framework.permissions import BasePermission
from .models import IPWhitelist
from .utils import get_client_ip


class HasAPIKeyPermission(BasePermission):
    """
    Check if user has valid API key with required permissions
    """
    
    def has_permission(self, request, view):
        """Check API key permissions"""
        if not hasattr(request, 'user') or not request.user.is_authenticated:
            return False
        
        # Check if user has required permissions
        required_permissions = getattr(view, 'required_permissions', [])
        
        if not required_permissions:
            return True
        
        user_permissions = getattr(request.user, 'permissions', [])
        
        return any(perm in user_permissions for perm in required_permissions)


class IsWhitelistedIP(BasePermission):
    """
    Check if request is from whitelisted IP
    """
    
    def has_permission(self, request, view):
        """Check IP whitelist"""
        ip = get_client_ip(request)
        return IPWhitelist.objects.filter(ip_address=ip, is_active=True).exists()


class HasRateLimit(BasePermission):
    """
    Check if user is within rate limits
    """
    
    def has_permission(self, request, view):
        """Check rate limits"""
        # Rate limiting is handled by throttles
        # This permission just checks if user has rate limit configured
        if hasattr(request.user, 'rate_limit'):
            return request.user.rate_limit > 0
        return True
