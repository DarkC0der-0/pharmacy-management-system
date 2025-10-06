"""
Real-time WebSocket models
"""
import uuid
from django.db import models


class WebSocketConnection(models.Model):
    """
    Tracks active WebSocket connections
    """
    connection_id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    user_id = models.CharField(max_length=255, db_index=True)
    channel_name = models.CharField(max_length=255, unique=True)
    channel_type = models.CharField(max_length=50, db_index=True)
    connected_at = models.DateTimeField(auto_now_add=True)
    last_activity = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True, db_index=True)
    metadata = models.JSONField(default=dict, blank=True)
    
    class Meta:
        db_table = 'websocket_connections'
        ordering = ['-connected_at']
        indexes = [
            models.Index(fields=['user_id', 'is_active']),
            models.Index(fields=['channel_type', 'is_active']),
        ]
    
    def __str__(self):
        return f"{self.channel_type} - {self.user_id} ({self.connection_id})"
    
    @classmethod
    def get_active_connections(cls, channel_type=None, user_id=None):
        """Get active connections with optional filters"""
        queryset = cls.objects.filter(is_active=True)
        if channel_type:
            queryset = queryset.filter(channel_type=channel_type)
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        return queryset
    
    @classmethod
    def cleanup_inactive(cls, hours=24):
        """Remove connections inactive for specified hours"""
        from django.utils import timezone
        from datetime import timedelta
        
        cutoff = timezone.now() - timedelta(hours=hours)
        return cls.objects.filter(
            last_activity__lt=cutoff,
            is_active=True
        ).update(is_active=False)


class RealtimeEvent(models.Model):
    """
    Logs real-time events for auditing and replay
    """
    event_id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    event_type = models.CharField(max_length=50, db_index=True)
    channel = models.CharField(max_length=255, db_index=True)
    payload = models.JSONField()
    user_id = models.CharField(max_length=255, null=True, blank=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    processed = models.BooleanField(default=False, db_index=True)
    error_message = models.TextField(null=True, blank=True)
    
    class Meta:
        db_table = 'realtime_events'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['event_type', 'created_at']),
            models.Index(fields=['channel', 'processed']),
        ]
    
    def __str__(self):
        return f"{self.event_type} - {self.channel} ({self.created_at})"
    
    @classmethod
    def log_event(cls, event_type, channel, payload, user_id=None):
        """Log a real-time event"""
        return cls.objects.create(
            event_type=event_type,
            channel=channel,
            payload=payload,
            user_id=user_id
        )
    
    @classmethod
    def get_recent_events(cls, event_type=None, channel=None, limit=100):
        """Get recent events with optional filters"""
        queryset = cls.objects.all()
        if event_type:
            queryset = queryset.filter(event_type=event_type)
        if channel:
            queryset = queryset.filter(channel=channel)
        return queryset[:limit]


class UserPresence(models.Model):
    """
    Tracks user presence across the system
    """
    user_id = models.CharField(max_length=255, primary_key=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('online', 'Online'),
            ('away', 'Away'),
            ('offline', 'Offline'),
        ],
        default='offline'
    )
    last_seen = models.DateTimeField(auto_now=True)
    current_page = models.CharField(max_length=255, null=True, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    
    class Meta:
        db_table = 'user_presence'
    
    def __str__(self):
        return f"{self.user_id} - {self.status}"
    
    @classmethod
    def set_online(cls, user_id, current_page=None, metadata=None):
        """Set user as online"""
        obj, created = cls.objects.update_or_create(
            user_id=user_id,
            defaults={
                'status': 'online',
                'current_page': current_page,
                'metadata': metadata or {}
            }
        )
        return obj
    
    @classmethod
    def set_offline(cls, user_id):
        """Set user as offline"""
        return cls.objects.filter(user_id=user_id).update(status='offline')


class ResourceLock(models.Model):
    """
    Manages collaborative editing locks
    """
    lock_id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    resource_type = models.CharField(max_length=50)
    resource_id = models.CharField(max_length=255)
    user_id = models.CharField(max_length=255)
    locked_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_active = models.BooleanField(default=True)
    
    class Meta:
        db_table = 'resource_locks'
        unique_together = [('resource_type', 'resource_id')]
        indexes = [
            models.Index(fields=['resource_type', 'resource_id', 'is_active']),
        ]
    
    def __str__(self):
        return f"{self.resource_type}/{self.resource_id} locked by {self.user_id}"
    
    @classmethod
    def acquire_lock(cls, resource_type, resource_id, user_id, duration_minutes=15):
        """Acquire a lock on a resource"""
        from django.utils import timezone
        from datetime import timedelta
        
        # Release expired locks
        cls.release_expired_locks()
        
        # Try to acquire lock
        expires_at = timezone.now() + timedelta(minutes=duration_minutes)
        
        try:
            lock = cls.objects.create(
                resource_type=resource_type,
                resource_id=resource_id,
                user_id=user_id,
                expires_at=expires_at
            )
            return lock, True
        except:
            # Lock already exists
            existing_lock = cls.objects.filter(
                resource_type=resource_type,
                resource_id=resource_id,
                is_active=True
            ).first()
            return existing_lock, False
    
    @classmethod
    def release_lock(cls, resource_type, resource_id, user_id):
        """Release a lock"""
        return cls.objects.filter(
            resource_type=resource_type,
            resource_id=resource_id,
            user_id=user_id,
            is_active=True
        ).update(is_active=False)
    
    @classmethod
    def release_expired_locks(cls):
        """Release all expired locks"""
        from django.utils import timezone
        
        return cls.objects.filter(
            expires_at__lt=timezone.now(),
            is_active=True
        ).update(is_active=False)
