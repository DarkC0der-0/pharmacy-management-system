"""
Django admin interface for notifications
"""
from django.contrib import admin
from django.utils.html import format_html
from django.utils import timezone
from django.db.models import Count, Avg
from .models import EmailTemplate, SMSTemplate, NotificationLog, UnsubscribeList, NotificationPreference, NotificationBatch


@admin.register(EmailTemplate)
class EmailTemplateAdmin(admin.ModelAdmin):
    """Admin interface for email templates"""
    
    list_display = [
        'template_id',
        'name',
        'category_badge',
        'status_badge',
        'ab_test_variant',
        'usage_count',
        'created_at'
    ]
    list_filter = ['category', 'is_active', 'created_at']
    search_fields = ['template_id', 'name', 'subject']
    readonly_fields = ['created_at', 'updated_at', 'usage_count', 'delivery_rate']
    
    fieldsets = (
        ('Template Info', {
            'fields': ('template_id', 'name', 'category', 'is_active')
        }),
        ('Content', {
            'fields': ('subject', 'html_content', 'text_content')
        }),
        ('Variables', {
            'fields': ('variables',)
        }),
        ('A/B Testing', {
            'fields': ('ab_test_variant',),
            'classes': ('collapse',)
        }),
        ('Statistics', {
            'fields': ('usage_count', 'delivery_rate', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    actions = ['duplicate_template', 'test_send']
    
    def category_badge(self, obj):
        """Display category as badge"""
        colors = {
            'transactional': '#007bff',
            'marketing': '#28a745',
            'notification': '#ffc107'
        }
        color = colors.get(obj.category, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_category_display()
        )
    category_badge.short_description = 'Category'
    
    def status_badge(self, obj):
        """Display status as badge"""
        if obj.is_active:
            return format_html(
                '<span style="background-color: #28a745; color: white; padding: 3px 10px; border-radius: 3px;">Active</span>'
            )
        return format_html(
            '<span style="background-color: #dc3545; color: white; padding: 3px 10px; border-radius: 3px;">Inactive</span>'
        )
    status_badge.short_description = 'Status'
    
    def usage_count(self, obj):
        """Get usage count"""
        return NotificationLog.objects.filter(template_id=obj.template_id).count()
    usage_count.short_description = 'Times Used'
    
    def delivery_rate(self, obj):
        """Get delivery rate"""
        rate = NotificationLog.get_delivery_rate(template_id=obj.template_id)
        return f"{rate:.1f}%"
    delivery_rate.short_description = 'Delivery Rate'
    
    def duplicate_template(self, request, queryset):
        """Duplicate selected templates"""
        for template in queryset:
            template.pk = None
            template.template_id = f"{template.template_id}_copy"
            template.name = f"{template.name} (Copy)"
            template.save()
        
        self.message_user(request, f"Duplicated {queryset.count()} templates")
    duplicate_template.short_description = "Duplicate selected templates"


@admin.register(SMSTemplate)
class SMSTemplateAdmin(admin.ModelAdmin):
    """Admin interface for SMS templates"""
    
    list_display = [
        'template_id',
        'name',
        'content_preview',
        'char_count',
        'status_badge',
        'usage_count',
        'created_at'
    ]
    list_filter = ['is_active', 'created_at']
    search_fields = ['template_id', 'name', 'content']
    readonly_fields = ['created_at', 'updated_at', 'usage_count', 'char_count']
    
    fieldsets = (
        ('Template Info', {
            'fields': ('template_id', 'name', 'is_active')
        }),
        ('Content', {
            'fields': ('content', 'char_count')
        }),
        ('Variables', {
            'fields': ('variables',)
        }),
        ('Statistics', {
            'fields': ('usage_count', 'created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def content_preview(self, obj):
        """Display content preview"""
        return obj.content[:50] + '...' if len(obj.content) > 50 else obj.content
    content_preview.short_description = 'Content'
    
    def char_count(self, obj):
        """Display character count"""
        count = len(obj.content)
        color = '#28a745' if count <= 160 else '#dc3545'
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}/160</span>',
            color,
            count
        )
    char_count.short_description = 'Characters'
    
    def status_badge(self, obj):
        """Display status as badge"""
        if obj.is_active:
            return format_html(
                '<span style="background-color: #28a745; color: white; padding: 3px 10px; border-radius: 3px;">Active</span>'
            )
        return format_html(
            '<span style="background-color: #dc3545; color: white; padding: 3px 10px; border-radius: 3px;">Inactive</span>'
        )
    status_badge.short_description = 'Status'
    
    def usage_count(self, obj):
        """Get usage count"""
        return NotificationLog.objects.filter(template_id=obj.template_id).count()
    usage_count.short_description = 'Times Used'


@admin.register(NotificationLog)
class NotificationLogAdmin(admin.ModelAdmin):
    """Admin interface for notification logs"""
    
    list_display = [
        'notification_id',
        'type_badge',
        'recipient',
        'template_id',
        'status_badge',
        'created_at',
        'delivery_time'
    ]
    list_filter = ['type', 'status', 'provider', 'created_at']
    search_fields = ['notification_id', 'recipient', 'template_id', 'provider_id']
    readonly_fields = [
        'notification_id', 'provider_id', 'created_at', 'sent_at',
        'delivered_at', 'opened_at', 'clicked_at', 'bounced_at',
        'delivery_time', 'cost'
    ]
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Notification Info', {
            'fields': ('notification_id', 'type', 'recipient', 'template_id')
        }),
        ('Status', {
            'fields': ('status', 'provider', 'provider_id', 'retry_count')
        }),
        ('Timing', {
            'fields': ('created_at', 'scheduled_for', 'sent_at', 'delivered_at', 'delivery_time')
        }),
        ('Engagement', {
            'fields': ('opened_at', 'clicked_at', 'bounced_at'),
            'classes': ('collapse',)
        }),
        ('Callback', {
            'fields': ('callback_url', 'callback_sent'),
            'classes': ('collapse',)
        }),
        ('Error', {
            'fields': ('error_message',),
            'classes': ('collapse',)
        }),
        ('Metadata', {
            'fields': ('metadata', 'cost'),
            'classes': ('collapse',)
        }),
    )
    
    actions = ['retry_failed', 'export_to_csv']
    
    def type_badge(self, obj):
        """Display type as badge"""
        colors = {'email': '#007bff', 'sms': '#28a745'}
        color = colors.get(obj.type, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.type.upper()
        )
    type_badge.short_description = 'Type'
    
    def status_badge(self, obj):
        """Display status as badge"""
        colors = {
            'queued': '#ffc107',
            'sent': '#17a2b8',
            'delivered': '#28a745',
            'failed': '#dc3545',
            'bounced': '#dc3545',
            'opened': '#007bff',
            'clicked': '#6f42c1'
        }
        color = colors.get(obj.status, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'
    
    def delivery_time(self, obj):
        """Calculate delivery time"""
        if obj.sent_at and obj.delivered_at:
            delta = obj.delivered_at - obj.sent_at
            seconds = delta.total_seconds()
            if seconds < 60:
                return f"{seconds:.0f}s"
            else:
                return f"{seconds/60:.1f}m"
        return "N/A"
    delivery_time.short_description = 'Delivery Time'
    
    def retry_failed(self, request, queryset):
        """Retry failed notifications"""
        from .tasks import send_email_async, send_sms_async
        
        count = 0
        for notification in queryset.filter(status='failed'):
            notification.status = 'queued'
            notification.retry_count = 0
            notification.error_message = None
            notification.save()
            
            if notification.type == 'email':
                send_email_async.delay(str(notification.notification_id))
            elif notification.type == 'sms':
                send_sms_async.delay(str(notification.notification_id))
            
            count += 1
        
        self.message_user(request, f"Retrying {count} notifications")
    retry_failed.short_description = "Retry failed notifications"
    
    def has_add_permission(self, request):
        """Disable manual creation"""
        return False


@admin.register(UnsubscribeList)
class UnsubscribeListAdmin(admin.ModelAdmin):
    """Admin interface for unsubscribe list"""
    
    list_display = ['email', 'unsubscribed_at', 'reason_preview']
    search_fields = ['email', 'reason']
    readonly_fields = ['email', 'unsubscribed_at', 'unsubscribe_token']
    date_hierarchy = 'unsubscribed_at'
    
    fieldsets = (
        ('Email Info', {
            'fields': ('email', 'unsubscribed_at', 'unsubscribe_token')
        }),
        ('Reason', {
            'fields': ('reason',)
        }),
    )
    
    def reason_preview(self, obj):
        """Display reason preview"""
        if obj.reason:
            return obj.reason[:50] + '...' if len(obj.reason) > 50 else obj.reason
        return "No reason provided"
    reason_preview.short_description = 'Reason'
    
    def has_add_permission(self, request):
        """Disable manual creation"""
        return False


@admin.register(NotificationPreference)
class NotificationPreferenceAdmin(admin.ModelAdmin):
    """Admin interface for notification preferences"""
    
    list_display = [
        'user_id',
        'email_status',
        'sms_status',
        'marketing_status',
        'updated_at'
    ]
    search_fields = ['user_id']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('User', {
            'fields': ('user_id',)
        }),
        ('Preferences', {
            'fields': ('email_enabled', 'sms_enabled', 'marketing_enabled')
        }),
        ('Custom Preferences', {
            'fields': ('preferences',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def email_status(self, obj):
        """Display email status"""
        return self._status_icon(obj.email_enabled)
    email_status.short_description = 'Email'
    
    def sms_status(self, obj):
        """Display SMS status"""
        return self._status_icon(obj.sms_enabled)
    sms_status.short_description = 'SMS'
    
    def marketing_status(self, obj):
        """Display marketing status"""
        return self._status_icon(obj.marketing_enabled)
    marketing_status.short_description = 'Marketing'
    
    def _status_icon(self, enabled):
        """Helper to display status icon"""
        if enabled:
            return format_html('<span style="color: #28a745; font-size: 18px;">✓</span>')
        return format_html('<span style="color: #dc3545; font-size: 18px;">✗</span>')


@admin.register(NotificationBatch)
class NotificationBatchAdmin(admin.ModelAdmin):
    """Admin interface for notification batches"""
    
    list_display = [
        'batch_id',
        'type',
        'template_id',
        'progress_bar',
        'status_badge',
        'created_at'
    ]
    list_filter = ['type', 'status', 'created_at']
    search_fields = ['batch_id', 'template_id']
    readonly_fields = ['batch_id', 'created_at', 'completed_at', 'progress_bar']
    
    fieldsets = (
        ('Batch Info', {
            'fields': ('batch_id', 'type', 'template_id', 'status')
        }),
        ('Progress', {
            'fields': ('total_recipients', 'sent_count', 'delivered_count', 'failed_count', 'progress_bar')
        }),
        ('Timing', {
            'fields': ('created_at', 'completed_at')
        }),
    )
    
    def status_badge(self, obj):
        """Display status as badge"""
        colors = {
            'pending': '#ffc107',
            'processing': '#17a2b8',
            'completed': '#28a745',
            'failed': '#dc3545'
        }
        color = colors.get(obj.status, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.status.title()
        )
    status_badge.short_description = 'Status'
    
    def progress_bar(self, obj):
        """Display progress bar"""
        if obj.total_recipients > 0:
            progress = (obj.sent_count / obj.total_recipients) * 100
            color = '#28a745' if obj.status == 'completed' else '#17a2b8'
            
            return format_html(
                '<div style="width: 200px; background-color: #e9ecef; border-radius: 3px;">'
                '<div style="width: {}%; background-color: {}; color: white; text-align: center; border-radius: 3px; padding: 2px 0;">{:.0f}%</div>'
                '</div>',
                progress,
                color,
                progress
            )
        return "N/A"
    progress_bar.short_description = 'Progress'
    
    def has_add_permission(self, request):
        """Disable manual creation"""
        return False


# Customize admin site
admin.site.site_header = "Pharmacy Notification System"
admin.site.index_title = "Notification Management"
