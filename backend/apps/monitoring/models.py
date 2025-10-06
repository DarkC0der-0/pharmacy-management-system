"""
Monitoring models
"""
import uuid
from django.db import models


class ApplicationLog(models.Model):
    """
    Application log storage
    """
    LEVEL_CHOICES = [
        ('DEBUG', 'Debug'),
        ('INFO', 'Info'),
        ('WARNING', 'Warning'),
        ('ERROR', 'Error'),
        ('CRITICAL', 'Critical'),
    ]
    
    log_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    level = models.CharField(max_length=20, choices=LEVEL_CHOICES, db_index=True)
    logger = models.CharField(max_length=100, db_index=True)
    message = models.TextField()
    user_id = models.CharField(max_length=255, null=True, blank=True, db_index=True)
    request_id = models.CharField(max_length=100, null=True, blank=True)
    exception = models.TextField(null=True, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        db_table = 'application_logs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['level', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.level} - {self.logger} - {self.message[:50]}"


class PerformanceMetric(models.Model):
    """
    Performance metrics tracking
    """
    metric_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    metric_name = models.CharField(max_length=100, db_index=True)
    value = models.FloatField()
    unit = models.CharField(max_length=20)  # ms, seconds, count, percentage
    endpoint = models.CharField(max_length=255, null=True, blank=True, db_index=True)
    recorded_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        db_table = 'performance_metrics'
        ordering = ['-recorded_at']
    
    def __str__(self):
        return f"{self.metric_name}: {self.value} {self.unit}"


class ErrorReport(models.Model):
    """
    Error report storage
    """
    error_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    error_type = models.CharField(max_length=100, db_index=True)
    error_message = models.TextField()
    stack_trace = models.TextField()
    endpoint = models.CharField(max_length=255, null=True, blank=True)
    user_id = models.CharField(max_length=255, null=True, blank=True)
    sentry_event_id = models.CharField(max_length=100, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    resolved = models.BooleanField(default=False, db_index=True)
    
    class Meta:
        db_table = 'error_reports'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.error_type} - {self.error_message[:50]}"
