"""
Backup models
"""
import uuid
from django.db import models
from django.utils import timezone


class BackupJob(models.Model):
    """
    Backup job tracking
    """
    BACKUP_TYPE_CHOICES = [
        ('full', 'Full Backup'),
        ('incremental', 'Incremental Backup'),
        ('differential', 'Differential Backup'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('running', 'Running'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]
    
    backup_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    backup_type = models.CharField(max_length=20, choices=BACKUP_TYPE_CHOICES, db_index=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', db_index=True)
    file_path = models.CharField(max_length=500, null=True, blank=True)
    file_size_mb = models.FloatField(null=True, blank=True)
    s3_url = models.URLField(max_length=500, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    duration_seconds = models.IntegerField(null=True, blank=True)
    error_message = models.TextField(null=True, blank=True)
    created_by = models.CharField(max_length=255, default='system')
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        db_table = 'backup_jobs'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_backup_type_display()} - {self.status}"
    
    def mark_running(self):
        """Mark backup as running"""
        self.status = 'running'
        self.started_at = timezone.now()
        self.save(update_fields=['status', 'started_at'])
    
    def mark_completed(self, file_path, file_size_mb, s3_url):
        """Mark backup as completed"""
        self.status = 'completed'
        self.file_path = file_path
        self.file_size_mb = file_size_mb
        self.s3_url = s3_url
        self.completed_at = timezone.now()
        if self.started_at:
            self.duration_seconds = int((self.completed_at - self.started_at).total_seconds())
        self.save(update_fields=['status', 'file_path', 'file_size_mb', 's3_url', 'completed_at', 'duration_seconds'])
    
    def mark_failed(self, error_message):
        """Mark backup as failed"""
        self.status = 'failed'
        self.error_message = error_message
        self.completed_at = timezone.now()
        self.save(update_fields=['status', 'error_message', 'completed_at'])


class RestoreJob(models.Model):
    """
    Restore job tracking
    """
    RESTORE_TYPE_CHOICES = [
        ('full', 'Full Restore'),
        ('selective', 'Selective Restore'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('running', 'Running'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]
    
    restore_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    backup = models.ForeignKey(BackupJob, on_delete=models.CASCADE, related_name='restores')
    restore_type = models.CharField(max_length=20, choices=RESTORE_TYPE_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', db_index=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(null=True, blank=True)
    created_by = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'restore_jobs'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Restore {self.restore_id} - {self.status}"


class BackupSchedule(models.Model):
    """
    Backup schedule configuration
    """
    FREQUENCY_CHOICES = [
        ('hourly', 'Hourly'),
        ('daily', 'Daily'),
        ('weekly', 'Weekly'),
        ('monthly', 'Monthly'),
    ]
    
    schedule_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    backup_type = models.CharField(max_length=20)
    frequency = models.CharField(max_length=20, choices=FREQUENCY_CHOICES)
    time = models.TimeField()
    retention_days = models.IntegerField(default=30)
    is_active = models.BooleanField(default=True, db_index=True)
    last_run = models.DateTimeField(null=True, blank=True)
    next_run = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'backup_schedules'
    
    def __str__(self):
        return f"{self.backup_type} - {self.frequency}"


class BackupVerification(models.Model):
    """
    Backup verification results
    """
    verification_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    backup = models.ForeignKey(BackupJob, on_delete=models.CASCADE, related_name='verifications')
    is_valid = models.BooleanField()
    integrity_check = models.CharField(max_length=20)  # passed, failed
    checksum = models.CharField(max_length=64)
    verified_at = models.DateTimeField(auto_now_add=True)
    error_message = models.TextField(null=True, blank=True)
    
    class Meta:
        db_table = 'backup_verifications'
        ordering = ['-verified_at']
    
    def __str__(self):
        return f"Verification {self.verification_id} - {self.integrity_check}"
