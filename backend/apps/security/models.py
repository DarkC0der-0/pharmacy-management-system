"""
Security models for API keys, rate limiting, and monitoring
"""
import uuid
from django.db import models
from django.utils import timezone


class APIKey(models.Model):
    """
    API key for authentication
    """
    key_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    key_hash = models.CharField(max_length=255, unique=True, db_index=True)  # Hashed API key
    name = models.CharField(max_length=255)
    user_id = models.CharField(max_length=255, db_index=True)
    permissions = models.JSONField(default=list)  # ['read', 'write', 'admin']
    rate_limit = models.IntegerField(default=1000)  # requests per hour
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    last_used = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField(null=True, blank=True, db_index=True)
    ip_whitelist = models.JSONField(default=list, blank=True)
    
    class Meta:
        db_table = 'api_keys'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user_id', 'is_active']),
        ]
    
    def __str__(self):
        return f"{self.name} - {self.user_id}"
    
    def is_expired(self):
        """Check if API key is expired"""
        if self.expires_at:
            return timezone.now() > self.expires_at
        return False
    
    def mark_used(self):
        """Update last used timestamp"""
        self.last_used = timezone.now()
        self.save(update_fields=['last_used'])


class RateLimitLog(models.Model):
    """
    Rate limit logging
    """
    log_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_id = models.CharField(max_length=255, null=True, blank=True, db_index=True)
    ip_address = models.GenericIPAddressField(db_index=True)
    endpoint = models.CharField(max_length=255, db_index=True)
    requests_count = models.IntegerField()
    window_start = models.DateTimeField()
    window_end = models.DateTimeField()
    blocked = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'rate_limit_logs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['ip_address', 'created_at']),
            models.Index(fields=['user_id', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.ip_address} - {self.endpoint} - {self.requests_count}"


class SecurityEvent(models.Model):
    """
    Security event logging
    """
    EVENT_TYPE_CHOICES = [
        ('failed_auth', 'Failed Authentication'),
        ('rate_limit', 'Rate Limit Exceeded'),
        ('suspicious_activity', 'Suspicious Activity'),
        ('brute_force', 'Brute Force Attempt'),
        ('invalid_token', 'Invalid Token'),
        ('ip_blocked', 'IP Blocked'),
    ]
    
    SEVERITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('critical', 'Critical'),
    ]
    
    event_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    event_type = models.CharField(max_length=50, choices=EVENT_TYPE_CHOICES, db_index=True)
    severity = models.CharField(max_length=20, choices=SEVERITY_CHOICES, db_index=True)
    user_id = models.CharField(max_length=255, null=True, blank=True, db_index=True)
    ip_address = models.GenericIPAddressField(db_index=True)
    endpoint = models.CharField(max_length=255, null=True, blank=True)
    details = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    resolved = models.BooleanField(default=False, db_index=True)
    resolved_at = models.DateTimeField(null=True, blank=True)
    resolved_by = models.CharField(max_length=255, null=True, blank=True)
    
    class Meta:
        db_table = 'security_events'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['event_type', 'severity', 'created_at']),
            models.Index(fields=['resolved', 'severity']),
        ]
    
    def __str__(self):
        return f"{self.get_event_type_display()} - {self.get_severity_display()}"
    
    def mark_resolved(self, resolved_by):
        """Mark event as resolved"""
        self.resolved = True
        self.resolved_at = timezone.now()
        self.resolved_by = resolved_by
        self.save(update_fields=['resolved', 'resolved_at', 'resolved_by'])


class IPWhitelist(models.Model):
    """
    IP whitelist for trusted sources
    """
    ip_address = models.GenericIPAddressField(unique=True, db_index=True)
    description = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.CharField(max_length=255)
    
    class Meta:
        db_table = 'ip_whitelist'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.ip_address} - {self.description}"


class IPBlacklist(models.Model):
    """
    IP blacklist for blocked sources
    """
    ip_address = models.GenericIPAddressField(unique=True, db_index=True)
    reason = models.TextField()
    blocked_at = models.DateTimeField(auto_now_add=True)
    blocked_by = models.CharField(max_length=255)
    expires_at = models.DateTimeField(null=True, blank=True, db_index=True)
    is_permanent = models.BooleanField(default=False)
    
    class Meta:
        db_table = 'ip_blacklist'
        ordering = ['-blocked_at']
    
    def __str__(self):
        return f"{self.ip_address} - {self.reason[:50]}"
    
    def is_expired(self):
        """Check if block has expired"""
        if self.is_permanent:
            return False
        if self.expires_at:
            return timezone.now() > self.expires_at
        return False
    
    @classmethod
    def is_blocked(cls, ip_address):
        """Check if IP is currently blocked"""
        blocked = cls.objects.filter(ip_address=ip_address).first()
        if blocked:
            if blocked.is_permanent:
                return True
            if not blocked.is_expired():
                return True
            else:
                # Remove expired block
                blocked.delete()
        return False


class RequestLog(models.Model):
    """
    API request logging
    """
    log_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_id = models.CharField(max_length=255, null=True, blank=True, db_index=True)
    ip_address = models.GenericIPAddressField(db_index=True)
    method = models.CharField(max_length=10)
    endpoint = models.CharField(max_length=255, db_index=True)
    status_code = models.IntegerField()
    response_time = models.FloatField()  # milliseconds
    user_agent = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        db_table = 'request_logs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['endpoint', 'created_at']),
            models.Index(fields=['user_id', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.method} {self.endpoint} - {self.status_code}"
