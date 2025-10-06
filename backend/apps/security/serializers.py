"""
DRF Serializers for security
"""
from rest_framework import serializers
from .models import APIKey, RateLimitLog, SecurityEvent, IPWhitelist, IPBlacklist


class APIKeySerializer(serializers.ModelSerializer):
    """Serializer for API keys"""
    
    class Meta:
        model = APIKey
        fields = [
            'key_id', 'name', 'user_id', 'permissions', 'rate_limit',
            'is_active', 'created_at', 'last_used', 'expires_at', 'ip_whitelist'
        ]
        read_only_fields = ['key_id', 'created_at', 'last_used']


class RateLimitLogSerializer(serializers.ModelSerializer):
    """Serializer for rate limit logs"""
    
    class Meta:
        model = RateLimitLog
        fields = '__all__'
        read_only_fields = fields


class SecurityEventSerializer(serializers.ModelSerializer):
    """Serializer for security events"""
    
    class Meta:
        model = SecurityEvent
        fields = '__all__'
        read_only_fields = ['event_id', 'created_at']


class IPWhitelistSerializer(serializers.ModelSerializer):
    """Serializer for IP whitelist"""
    
    class Meta:
        model = IPWhitelist
        fields = '__all__'
        read_only_fields = ['created_at']


class IPBlacklistSerializer(serializers.ModelSerializer):
    """Serializer for IP blacklist"""
    
    class Meta:
        model = IPBlacklist
        fields = '__all__'
        read_only_fields = ['blocked_at']
