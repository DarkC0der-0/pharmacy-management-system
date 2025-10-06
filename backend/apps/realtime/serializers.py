"""
DRF Serializers for real-time models
"""
from rest_framework import serializers
from .models import WebSocketConnection, RealtimeEvent, UserPresence, ResourceLock


class WebSocketConnectionSerializer(serializers.ModelSerializer):
    """Serializer for WebSocket connections"""
    
    class Meta:
        model = WebSocketConnection
        fields = [
            'connection_id',
            'user_id',
            'channel_name',
            'channel_type',
            'connected_at',
            'last_activity',
            'is_active',
            'metadata'
        ]
        read_only_fields = fields


class RealtimeEventSerializer(serializers.ModelSerializer):
    """Serializer for real-time events"""
    
    class Meta:
        model = RealtimeEvent
        fields = [
            'event_id',
            'event_type',
            'channel',
            'payload',
            'user_id',
            'created_at',
            'processed',
            'error_message'
        ]
        read_only_fields = fields


class UserPresenceSerializer(serializers.ModelSerializer):
    """Serializer for user presence"""
    
    class Meta:
        model = UserPresence
        fields = [
            'user_id',
            'status',
            'last_seen',
            'current_page',
            'metadata'
        ]
        read_only_fields = fields


class ResourceLockSerializer(serializers.ModelSerializer):
    """Serializer for resource locks"""
    
    is_expired = serializers.SerializerMethodField()
    
    class Meta:
        model = ResourceLock
        fields = [
            'lock_id',
            'resource_type',
            'resource_id',
            'user_id',
            'locked_at',
            'expires_at',
            'is_active',
            'is_expired'
        ]
        read_only_fields = fields
    
    def get_is_expired(self, obj):
        """Check if lock is expired"""
        from django.utils import timezone
        return obj.expires_at < timezone.now() if obj.expires_at else False
