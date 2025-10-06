"""
File storage models
"""
import uuid
from django.db import models
from django.utils import timezone


class FileUpload(models.Model):
    """
    Tracks all file uploads to S3
    """
    BUCKET_CHOICES = [
        ('prescriptions', 'Prescriptions'),
        ('products', 'Products'),
        ('reports', 'Reports'),
        ('backups', 'Backups'),
        ('invoices', 'Invoices'),
    ]
    
    file_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    file_name = models.CharField(max_length=255)
    file_type = models.CharField(max_length=100)
    file_size = models.BigIntegerField()  # Size in bytes
    bucket = models.CharField(max_length=50, choices=BUCKET_CHOICES)
    s3_key = models.CharField(max_length=500, unique=True)
    s3_url = models.URLField(max_length=1000)
    cdn_url = models.URLField(max_length=1000, null=True, blank=True)
    
    # Metadata
    uploaded_by = models.CharField(max_length=255)
    uploaded_at = models.DateTimeField(auto_now_add=True, db_index=True)
    is_deleted = models.BooleanField(default=False, db_index=True)
    deleted_at = models.DateTimeField(null=True, blank=True)
    deleted_by = models.CharField(max_length=255, null=True, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    
    # Access tracking
    download_count = models.IntegerField(default=0)
    last_accessed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'file_uploads'
        ordering = ['-uploaded_at']
        indexes = [
            models.Index(fields=['bucket', 'uploaded_at']),
            models.Index(fields=['uploaded_by', 'uploaded_at']),
            models.Index(fields=['is_deleted', 'uploaded_at']),
        ]
    
    def __str__(self):
        return f"{self.file_name} ({self.bucket})"
    
    @property
    def file_size_mb(self):
        """Get file size in MB"""
        return round(self.file_size / (1024 * 1024), 2)
    
    @property
    def is_image(self):
        """Check if file is an image"""
        return self.file_type.startswith('image/')
    
    def soft_delete(self, deleted_by):
        """Soft delete file"""
        self.is_deleted = True
        self.deleted_at = timezone.now()
        self.deleted_by = deleted_by
        self.save(update_fields=['is_deleted', 'deleted_at', 'deleted_by'])
    
    def restore(self):
        """Restore soft-deleted file"""
        self.is_deleted = False
        self.deleted_at = None
        self.deleted_by = None
        self.save(update_fields=['is_deleted', 'deleted_at', 'deleted_by'])
    
    def increment_download_count(self):
        """Increment download counter"""
        self.download_count += 1
        self.last_accessed_at = timezone.now()
        self.save(update_fields=['download_count', 'last_accessed_at'])
    
    @classmethod
    def get_storage_usage(cls, bucket=None):
        """Get total storage usage"""
        queryset = cls.objects.filter(is_deleted=False)
        if bucket:
            queryset = queryset.filter(bucket=bucket)
        
        total_size = queryset.aggregate(
            total=models.Sum('file_size')
        )['total'] or 0
        
        return {
            'total_files': queryset.count(),
            'total_size_bytes': total_size,
            'total_size_mb': round(total_size / (1024 * 1024), 2),
            'total_size_gb': round(total_size / (1024 * 1024 * 1024), 2)
        }


class PrescriptionDocument(models.Model):
    """
    Prescription documents (images/PDFs)
    """
    DOCUMENT_TYPE_CHOICES = [
        ('image', 'Image'),
        ('pdf', 'PDF'),
        ('scan', 'Scanned Document'),
    ]
    
    document_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    prescription_id = models.CharField(max_length=255, db_index=True)
    file = models.ForeignKey(FileUpload, on_delete=models.CASCADE, related_name='prescription_documents')
    document_type = models.CharField(max_length=50, choices=DOCUMENT_TYPE_CHOICES)
    
    # Verification
    verified = models.BooleanField(default=False, db_index=True)
    verified_by = models.CharField(max_length=255, null=True, blank=True)
    verified_at = models.DateTimeField(null=True, blank=True)
    verification_notes = models.TextField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'prescription_documents'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['prescription_id', 'verified']),
        ]
    
    def __str__(self):
        return f"Prescription {self.prescription_id} - {self.document_type}"
    
    def verify(self, verified_by, notes=None):
        """Mark document as verified"""
        self.verified = True
        self.verified_by = verified_by
        self.verified_at = timezone.now()
        self.verification_notes = notes
        self.save(update_fields=['verified', 'verified_by', 'verified_at', 'verification_notes'])


class ProductImage(models.Model):
    """
    Product images with CDN support
    """
    image_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product_id = models.CharField(max_length=255, db_index=True)
    file = models.ForeignKey(FileUpload, on_delete=models.CASCADE, related_name='product_images')
    
    # Display settings
    is_primary = models.BooleanField(default=False)
    display_order = models.IntegerField(default=0)
    alt_text = models.CharField(max_length=255, blank=True)
    
    # Thumbnail
    thumbnail_url = models.URLField(max_length=1000, null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'product_images'
        ordering = ['display_order', '-created_at']
        indexes = [
            models.Index(fields=['product_id', 'is_primary']),
        ]
    
    def __str__(self):
        return f"Product {self.product_id} - Image {self.display_order}"
    
    def set_as_primary(self):
        """Set this image as primary"""
        # Remove primary flag from other images
        ProductImage.objects.filter(
            product_id=self.product_id,
            is_primary=True
        ).update(is_primary=False)
        
        # Set this as primary
        self.is_primary = True
        self.save(update_fields=['is_primary'])


class FileAccessLog(models.Model):
    """
    Audit log for file access
    """
    log_id = models.BigAutoField(primary_key=True)
    file = models.ForeignKey(FileUpload, on_delete=models.CASCADE, related_name='access_logs')
    action = models.CharField(max_length=50)  # upload, download, delete, restore
    user_id = models.CharField(max_length=255)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        db_table = 'file_access_logs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['file', 'action', 'created_at']),
            models.Index(fields=['user_id', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.action} - {self.file.file_name} by {self.user_id}"
    
    @classmethod
    def log_access(cls, file, action, user_id, ip_address=None, user_agent=None, metadata=None):
        """Create access log entry"""
        return cls.objects.create(
            file=file,
            action=action,
            user_id=user_id,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata=metadata or {}
        )
