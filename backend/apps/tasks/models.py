"""
Background job tracking models
"""
import uuid
from django.db import models
from django.utils import timezone


class BackgroundJob(models.Model):
    """
    Tracks all background jobs processed by Celery
    """
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('running', 'Running'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('cancelled', 'Cancelled'),
    ]
    
    QUEUE_CHOICES = [
        ('high_priority', 'High Priority'),
        ('normal', 'Normal'),
        ('low', 'Low'),
        ('ml', 'Machine Learning'),
    ]
    
    job_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    celery_task_id = models.CharField(max_length=255, unique=True, null=True, blank=True)
    job_type = models.CharField(max_length=50, db_index=True)
    queue = models.CharField(max_length=50, choices=QUEUE_CHOICES, default='normal')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', db_index=True)
    progress = models.IntegerField(default=0)  # 0-100
    result = models.JSONField(null=True, blank=True)
    error_message = models.TextField(null=True, blank=True)
    callback_url = models.URLField(max_length=500, null=True, blank=True)
    retry_count = models.IntegerField(default=0)
    max_retries = models.IntegerField(default=3)
    
    # Metadata
    parameters = models.JSONField(default=dict)
    created_by = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'background_jobs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', 'created_at']),
            models.Index(fields=['job_type', 'status']),
            models.Index(fields=['created_by', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.job_type} - {self.status} ({self.job_id})"
    
    @property
    def duration(self):
        """Calculate job duration"""
        if self.started_at and self.completed_at:
            return (self.completed_at - self.started_at).total_seconds()
        elif self.started_at:
            return (timezone.now() - self.started_at).total_seconds()
        return None
    
    @property
    def is_complete(self):
        """Check if job is in a terminal state"""
        return self.status in ['completed', 'failed', 'cancelled']
    
    def mark_started(self):
        """Mark job as started"""
        self.status = 'running'
        self.started_at = timezone.now()
        self.save(update_fields=['status', 'started_at'])
    
    def mark_completed(self, result=None):
        """Mark job as completed"""
        self.status = 'completed'
        self.progress = 100
        self.completed_at = timezone.now()
        if result is not None:
            self.result = result
        self.save(update_fields=['status', 'progress', 'completed_at', 'result'])
    
    def mark_failed(self, error_message):
        """Mark job as failed"""
        self.status = 'failed'
        self.completed_at = timezone.now()
        self.error_message = error_message
        self.save(update_fields=['status', 'completed_at', 'error_message'])
    
    def update_progress(self, progress):
        """Update job progress"""
        self.progress = min(max(progress, 0), 100)
        self.save(update_fields=['progress'])
    
    @classmethod
    def create_job(cls, job_type, parameters, created_by, queue='normal', callback_url=None, celery_task_id=None):
        """Create a new background job"""
        return cls.objects.create(
            job_type=job_type,
            parameters=parameters,
            created_by=created_by,
            queue=queue,
            callback_url=callback_url,
            celery_task_id=celery_task_id
        )
    
    @classmethod
    def get_pending_jobs(cls, job_type=None):
        """Get all pending jobs"""
        queryset = cls.objects.filter(status='pending')
        if job_type:
            queryset = queryset.filter(job_type=job_type)
        return queryset
    
    @classmethod
    def get_running_jobs(cls):
        """Get all running jobs"""
        return cls.objects.filter(status='running')
    
    @classmethod
    def cleanup_old_jobs(cls, days=30):
        """Delete completed jobs older than specified days"""
        from datetime import timedelta
        
        cutoff = timezone.now() - timedelta(days=days)
        return cls.objects.filter(
            status__in=['completed', 'failed', 'cancelled'],
            completed_at__lt=cutoff
        ).delete()


class JobLog(models.Model):
    """
    Logs for background job execution
    """
    LOG_LEVEL_CHOICES = [
        ('debug', 'Debug'),
        ('info', 'Info'),
        ('warning', 'Warning'),
        ('error', 'Error'),
    ]
    
    id = models.BigAutoField(primary_key=True)
    job = models.ForeignKey(BackgroundJob, on_delete=models.CASCADE, related_name='logs')
    level = models.CharField(max_length=10, choices=LOG_LEVEL_CHOICES, default='info')
    message = models.TextField()
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        db_table = 'job_logs'
        ordering = ['created_at']
        indexes = [
            models.Index(fields=['job', 'created_at']),
            models.Index(fields=['level', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.level.upper()}: {self.message[:50]}"
    
    @classmethod
    def log(cls, job, level, message, metadata=None):
        """Create a log entry"""
        return cls.objects.create(
            job=job,
            level=level,
            message=message,
            metadata=metadata or {}
        )
