"""
Django admin interface for background jobs
"""
from django.contrib import admin
from django.utils.html import format_html
from django.utils import timezone
from .models import BackgroundJob, JobLog


@admin.register(BackgroundJob)
class BackgroundJobAdmin(admin.ModelAdmin):
    """Admin interface for background jobs"""
    
    list_display = [
        'job_id',
        'job_type',
        'queue_badge',
        'status_badge',
        'progress_bar',
        'created_by',
        'created_at',
        'duration_display'
    ]
    list_filter = ['status', 'queue', 'job_type', 'created_at']
    search_fields = ['job_id', 'job_type', 'created_by', 'celery_task_id']
    readonly_fields = [
        'job_id',
        'celery_task_id',
        'created_at',
        'started_at',
        'completed_at',
        'duration_display',
        'retry_count'
    ]
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Job Info', {
            'fields': ('job_id', 'celery_task_id', 'job_type', 'queue')
        }),
        ('Status', {
            'fields': ('status', 'progress', 'retry_count', 'max_retries')
        }),
        ('Timing', {
            'fields': ('created_at', 'started_at', 'completed_at', 'duration_display')
        }),
        ('Data', {
            'fields': ('parameters', 'result', 'error_message'),
            'classes': ('collapse',)
        }),
        ('Metadata', {
            'fields': ('created_by', 'callback_url')
        }),
    )
    
    actions = ['cancel_jobs', 'retry_failed_jobs', 'delete_completed_jobs']
    
    def queue_badge(self, obj):
        """Display queue as colored badge"""
        colors = {
            'high_priority': '#dc3545',
            'normal': '#007bff',
            'low': '#6c757d',
            'ml': '#28a745'
        }
        color = colors.get(obj.queue, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_queue_display()
        )
    queue_badge.short_description = 'Queue'
    
    def status_badge(self, obj):
        """Display status as colored badge"""
        colors = {
            'pending': '#ffc107',
            'running': '#17a2b8',
            'completed': '#28a745',
            'failed': '#dc3545',
            'cancelled': '#6c757d'
        }
        color = colors.get(obj.status, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'
    
    def progress_bar(self, obj):
        """Display progress as a progress bar"""
        if obj.status == 'completed':
            color = '#28a745'
        elif obj.status == 'failed':
            color = '#dc3545'
        elif obj.status == 'running':
            color = '#17a2b8'
        else:
            color = '#6c757d'
        
        return format_html(
            '<div style="width: 100px; background-color: #e9ecef; border-radius: 3px;">'
            '<div style="width: {}%; background-color: {}; color: white; text-align: center; border-radius: 3px; padding: 2px 0;">{}%</div>'
            '</div>',
            obj.progress,
            color,
            obj.progress
        )
    progress_bar.short_description = 'Progress'
    
    def duration_display(self, obj):
        """Display job duration"""
        duration = obj.duration
        if duration is None:
            return 'N/A'
        
        if duration < 60:
            return f"{duration:.1f}s"
        elif duration < 3600:
            minutes = duration / 60
            return f"{minutes:.1f}m"
        else:
            hours = duration / 3600
            return f"{hours:.1f}h"
    duration_display.short_description = 'Duration'
    
    def cancel_jobs(self, request, queryset):
        """Cancel selected jobs"""
        from celery import current_app
        
        count = 0
        for job in queryset.filter(status__in=['pending', 'running']):
            if job.celery_task_id:
                current_app.control.revoke(job.celery_task_id, terminate=True)
            job.status = 'cancelled'
            job.completed_at = timezone.now()
            job.save()
            count += 1
        
        self.message_user(request, f"Cancelled {count} jobs")
    cancel_jobs.short_description = "Cancel selected jobs"
    
    def retry_failed_jobs(self, request, queryset):
        """Retry failed jobs"""
        count = 0
        for job in queryset.filter(status='failed'):
            # Reset job status
            job.status = 'pending'
            job.retry_count = 0
            job.error_message = None
            job.save()
            count += 1
        
        self.message_user(request, f"Reset {count} jobs for retry")
    retry_failed_jobs.short_description = "Retry failed jobs"
    
    def delete_completed_jobs(self, request, queryset):
        """Delete completed jobs older than 7 days"""
        from datetime import timedelta
        
        cutoff = timezone.now() - timedelta(days=7)
        count = queryset.filter(
            status__in=['completed', 'cancelled'],
            completed_at__lt=cutoff
        ).delete()[0]
        
        self.message_user(request, f"Deleted {count} old jobs")
    delete_completed_jobs.short_description = "Delete old completed jobs (7+ days)"


@admin.register(JobLog)
class JobLogAdmin(admin.ModelAdmin):
    """Admin interface for job logs"""
    
    list_display = ['id', 'job', 'level_badge', 'message_preview', 'created_at']
    list_filter = ['level', 'created_at']
    search_fields = ['message', 'job__job_id']
    readonly_fields = ['job', 'level', 'message', 'metadata', 'created_at']
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Log Info', {
            'fields': ('job', 'level', 'created_at')
        }),
        ('Content', {
            'fields': ('message', 'metadata')
        }),
    )
    
    def level_badge(self, obj):
        """Display log level as colored badge"""
        colors = {
            'debug': '#6c757d',
            'info': '#17a2b8',
            'warning': '#ffc107',
            'error': '#dc3545'
        }
        color = colors.get(obj.level, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.level.upper()
        )
    level_badge.short_description = 'Level'
    
    def message_preview(self, obj):
        """Display message preview"""
        return obj.message[:100] + '...' if len(obj.message) > 100 else obj.message
    message_preview.short_description = 'Message'
    
    def has_add_permission(self, request):
        """Disable manual log creation"""
        return False


# Customize admin site
admin.site.site_header = "Pharmacy Background Jobs"
admin.site.index_title = "Job Management"
