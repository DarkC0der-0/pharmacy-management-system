"""
Django admin interface for file storage
"""
from django.contrib import admin
from django.utils.html import format_html
from django.utils import timezone
from .models import FileUpload, PrescriptionDocument, ProductImage, FileAccessLog


@admin.register(FileUpload)
class FileUploadAdmin(admin.ModelAdmin):
    """Admin interface for file uploads"""
    
    list_display = [
        'file_id',
        'file_name_display',
        'bucket_badge',
        'file_size_display',
        'status_badge',
        'uploaded_by',
        'uploaded_at',
        'download_count'
    ]
    list_filter = ['bucket', 'is_deleted', 'uploaded_at', 'file_type']
    search_fields = ['file_id', 'file_name', 'uploaded_by', 's3_key']
    readonly_fields = [
        'file_id',
        's3_key',
        's3_url',
        'cdn_url',
        'uploaded_at',
        'deleted_at',
        'file_size_display',
        'download_count',
        'last_accessed_at'
    ]
    date_hierarchy = 'uploaded_at'
    
    fieldsets = (
        ('File Info', {
            'fields': ('file_id', 'file_name', 'file_type', 'file_size_display', 'bucket')
        }),
        ('S3 Storage', {
            'fields': ('s3_key', 's3_url', 'cdn_url')
        }),
        ('Status', {
            'fields': ('is_deleted', 'deleted_at', 'deleted_by')
        }),
        ('Access', {
            'fields': ('download_count', 'last_accessed_at')
        }),
        ('Metadata', {
            'fields': ('uploaded_by', 'uploaded_at', 'metadata'),
            'classes': ('collapse',)
        }),
    )
    
    actions = ['soft_delete_files', 'restore_files', 'permanently_delete_files']
    
    def file_name_display(self, obj):
        """Display file name with icon"""
        icon = '📄'
        if obj.is_image:
            icon = '🖼️'
        elif obj.file_type == 'application/pdf':
            icon = '📋'
        return format_html('{} {}', icon, obj.file_name)
    file_name_display.short_description = 'File Name'
    
    def bucket_badge(self, obj):
        """Display bucket as colored badge"""
        colors = {
            'prescriptions': '#dc3545',
            'products': '#28a745',
            'reports': '#007bff',
            'backups': '#6c757d',
            'invoices': '#ffc107'
        }
        color = colors.get(obj.bucket, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_bucket_display()
        )
    bucket_badge.short_description = 'Bucket'
    
    def status_badge(self, obj):
        """Display status as badge"""
        if obj.is_deleted:
            return format_html(
                '<span style="background-color: #dc3545; color: white; padding: 3px 10px; border-radius: 3px;">Deleted</span>'
            )
        return format_html(
            '<span style="background-color: #28a745; color: white; padding: 3px 10px; border-radius: 3px;">Active</span>'
        )
    status_badge.short_description = 'Status'
    
    def file_size_display(self, obj):
        """Display file size in human-readable format"""
        return f"{obj.file_size_mb} MB"
    file_size_display.short_description = 'File Size'
    
    def soft_delete_files(self, request, queryset):
        """Soft delete selected files"""
        count = 0
        for file_upload in queryset.filter(is_deleted=False):
            file_upload.soft_delete(deleted_by=request.user.username)
            count += 1
        
        self.message_user(request, f"Soft deleted {count} files")
    soft_delete_files.short_description = "Soft delete selected files"
    
    def restore_files(self, request, queryset):
        """Restore soft-deleted files"""
        count = 0
        for file_upload in queryset.filter(is_deleted=True):
            file_upload.restore()
            count += 1
        
        self.message_user(request, f"Restored {count} files")
    restore_files.short_description = "Restore selected files"
    
    def permanently_delete_files(self, request, queryset):
        """Permanently delete files from S3 and database"""
        from .services.s3 import s3_manager
        
        count = 0
        for file_upload in queryset:
            try:
                # Delete from S3
                s3_manager.delete_file(file_upload.bucket, file_upload.s3_key)
                # Delete from database
                file_upload.delete()
                count += 1
            except Exception as e:
                self.message_user(request, f"Error deleting {file_upload.file_name}: {str(e)}", level='error')
        
        self.message_user(request, f"Permanently deleted {count} files")
    permanently_delete_files.short_description = "Permanently delete selected files"


@admin.register(PrescriptionDocument)
class PrescriptionDocumentAdmin(admin.ModelAdmin):
    """Admin interface for prescription documents"""
    
    list_display = [
        'document_id',
        'prescription_id',
        'document_type',
        'verification_badge',
        'created_at'
    ]
    list_filter = ['document_type', 'verified', 'created_at']
    search_fields = ['document_id', 'prescription_id']
    readonly_fields = ['document_id', 'created_at', 'verified_at']
    
    fieldsets = (
        ('Document Info', {
            'fields': ('document_id', 'prescription_id', 'file', 'document_type', 'created_at')
        }),
        ('Verification', {
            'fields': ('verified', 'verified_by', 'verified_at', 'verification_notes')
        }),
    )
    
    actions = ['verify_documents']
    
    def verification_badge(self, obj):
        """Display verification status"""
        if obj.verified:
            return format_html(
                '<span style="background-color: #28a745; color: white; padding: 3px 10px; border-radius: 3px;">✓ Verified</span>'
            )
        return format_html(
            '<span style="background-color: #ffc107; color: white; padding: 3px 10px; border-radius: 3px;">Pending</span>'
        )
    verification_badge.short_description = 'Verification'
    
    def verify_documents(self, request, queryset):
        """Verify selected documents"""
        count = 0
        for doc in queryset.filter(verified=False):
            doc.verify(verified_by=request.user.username)
            count += 1
        
        self.message_user(request, f"Verified {count} documents")
    verify_documents.short_description = "Verify selected documents"


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    """Admin interface for product images"""
    
    list_display = [
        'image_id',
        'product_id',
        'image_preview',
        'is_primary',
        'display_order',
        'created_at'
    ]
    list_filter = ['is_primary', 'created_at']
    search_fields = ['image_id', 'product_id']
    readonly_fields = ['image_id', 'created_at', 'image_preview']
    
    fieldsets = (
        ('Image Info', {
            'fields': ('image_id', 'product_id', 'file', 'created_at')
        }),
        ('Display Settings', {
            'fields': ('is_primary', 'display_order', 'alt_text', 'thumbnail_url')
        }),
        ('Preview', {
            'fields': ('image_preview',)
        }),
    )
    
    actions = ['set_as_primary']
    
    def image_preview(self, obj):
        """Display image preview"""
        if obj.thumbnail_url:
            return format_html(
                '<img src="{}" style="max-width: 200px; max-height: 200px;" />',
                obj.thumbnail_url
            )
        elif obj.file.cdn_url:
            return format_html(
                '<img src="{}" style="max-width: 200px; max-height: 200px;" />',
                obj.file.cdn_url
            )
        return "No preview available"
    image_preview.short_description = 'Preview'
    
    def set_as_primary(self, request, queryset):
        """Set selected image as primary"""
        if queryset.count() != 1:
            self.message_user(request, "Please select exactly one image", level='error')
            return
        
        image = queryset.first()
        image.set_as_primary()
        
        self.message_user(request, f"Set image {image.image_id} as primary for product {image.product_id}")
    set_as_primary.short_description = "Set as primary image"


@admin.register(FileAccessLog)
class FileAccessLogAdmin(admin.ModelAdmin):
    """Admin interface for file access logs"""
    
    list_display = [
        'log_id',
        'file',
        'action_badge',
        'user_id',
        'ip_address',
        'created_at'
    ]
    list_filter = ['action', 'created_at']
    search_fields = ['user_id', 'ip_address', 'file__file_name']
    readonly_fields = ['log_id', 'file', 'action', 'user_id', 'ip_address', 'user_agent', 'metadata', 'created_at']
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Log Info', {
            'fields': ('log_id', 'file', 'action', 'created_at')
        }),
        ('User Info', {
            'fields': ('user_id', 'ip_address', 'user_agent')
        }),
        ('Metadata', {
            'fields': ('metadata',),
            'classes': ('collapse',)
        }),
    )
    
    def action_badge(self, obj):
        """Display action as badge"""
        colors = {
            'upload': '#28a745',
            'download': '#007bff',
            'delete': '#dc3545',
            'restore': '#ffc107'
        }
        color = colors.get(obj.action, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.action.upper()
        )
    action_badge.short_description = 'Action'
    
    def has_add_permission(self, request):
        """Disable manual log creation"""
        return False
    
    def has_change_permission(self, request, obj=None):
        """Disable log editing"""
        return False


# Customize admin site
admin.site.site_header = "Pharmacy File Storage"
admin.site.index_title = "Storage Management"
