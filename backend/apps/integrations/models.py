"""
Integration models
"""
import uuid
from django.db import models
from django.utils import timezone


class Integration(models.Model):
    """
    External system integration
    """
    PROVIDER_CHOICES = [
        ('quickbooks', 'QuickBooks'),
        ('xero', 'Xero'),
        ('dhl', 'DHL'),
        ('fedex', 'FedEx'),
        ('fda', 'FDA Drug Database'),
        ('who', 'WHO Medication Database'),
        ('insurance', 'Insurance Verification'),
    ]
    
    SYNC_FREQUENCY_CHOICES = [
        ('manual', 'Manual'),
        ('hourly', 'Hourly'),
        ('daily', 'Daily'),
        ('weekly', 'Weekly'),
    ]
    
    integration_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    provider = models.CharField(max_length=50, choices=PROVIDER_CHOICES, db_index=True)
    name = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True, db_index=True)
    credentials = models.JSONField(default=dict)  # Should be encrypted in production
    settings = models.JSONField(default=dict, blank=True)
    last_sync = models.DateTimeField(null=True, blank=True)
    sync_frequency = models.CharField(max_length=20, choices=SYNC_FREQUENCY_CHOICES, default='daily')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'integrations'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_provider_display()} - {self.name}"
    
    def mark_synced(self):
        """Update last sync timestamp"""
        self.last_sync = timezone.now()
        self.save(update_fields=['last_sync'])


class IntegrationLog(models.Model):
    """
    Integration activity logging
    """
    STATUS_CHOICES = [
        ('success', 'Success'),
        ('error', 'Error'),
        ('pending', 'Pending'),
    ]
    
    log_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    integration = models.ForeignKey(Integration, on_delete=models.CASCADE, related_name='logs')
    action = models.CharField(max_length=50, db_index=True)  # sync, webhook, api_call
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, db_index=True)
    request_data = models.JSONField(null=True, blank=True)
    response_data = models.JSONField(null=True, blank=True)
    error_message = models.TextField(null=True, blank=True)
    duration_ms = models.IntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        db_table = 'integration_logs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['integration', 'status', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.action} - {self.status}"


class WebhookEvent(models.Model):
    """
    Incoming webhook events
    """
    event_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    integration = models.ForeignKey(Integration, on_delete=models.CASCADE, related_name='webhook_events')
    event_type = models.CharField(max_length=100, db_index=True)
    payload = models.JSONField()
    processed = models.BooleanField(default=False, db_index=True)
    processed_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        db_table = 'webhook_events'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.event_type} - {self.processed}"
    
    def mark_processed(self):
        """Mark webhook as processed"""
        self.processed = True
        self.processed_at = timezone.now()
        self.save(update_fields=['processed', 'processed_at'])


class SyncJob(models.Model):
    """
    Data synchronization jobs
    """
    SYNC_TYPE_CHOICES = [
        ('full', 'Full Sync'),
        ('incremental', 'Incremental Sync'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('running', 'Running'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]
    
    job_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    integration = models.ForeignKey(Integration, on_delete=models.CASCADE, related_name='sync_jobs')
    sync_type = models.CharField(max_length=20, choices=SYNC_TYPE_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', db_index=True)
    records_synced = models.IntegerField(default=0)
    records_failed = models.IntegerField(default=0)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'sync_jobs'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.integration.name} - {self.sync_type} - {self.status}"
    
    def mark_running(self):
        """Mark job as running"""
        self.status = 'running'
        self.started_at = timezone.now()
        self.save(update_fields=['status', 'started_at'])
    
    def mark_completed(self, records_synced, records_failed=0):
        """Mark job as completed"""
        self.status = 'completed'
        self.records_synced = records_synced
        self.records_failed = records_failed
        self.completed_at = timezone.now()
        self.save(update_fields=['status', 'records_synced', 'records_failed', 'completed_at'])
    
    def mark_failed(self, error_message):
        """Mark job as failed"""
        self.status = 'failed'
        self.error_message = error_message
        self.completed_at = timezone.now()
        self.save(update_fields=['status', 'error_message', 'completed_at'])
