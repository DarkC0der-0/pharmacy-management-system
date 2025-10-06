"""
Django admin for integrations
"""
from django.contrib import admin
from django.utils.html import format_html
from .models import Integration, IntegrationLog, WebhookEvent, SyncJob


@admin.register(Integration)
class IntegrationAdmin(admin.ModelAdmin):
    list_display = ['integration_id', 'provider', 'name', 'status_badge', 'sync_frequency', 'last_sync']
    list_filter = ['provider', 'is_active', 'sync_frequency']
    search_fields = ['integration_id', 'name']
    readonly_fields = ['integration_id', 'created_at', 'updated_at', 'last_sync']
    
    fieldsets = (
        ('Integration Info', {
            'fields': ('integration_id', 'provider', 'name', 'is_active')
        }),
        ('Configuration', {
            'fields': ('credentials', 'settings', 'sync_frequency')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'last_sync')
        }),
    )
    
    actions = ['trigger_sync', 'activate', 'deactivate']
    
    def status_badge(self, obj):
        if obj.is_active:
            return format_html('<span style="background-color: #28a745; color: white; padding: 3px 10px; border-radius: 3px;">Active</span>')
        return format_html('<span style="background-color: #dc3545; color: white; padding: 3px 10px; border-radius: 3px;">Inactive</span>')
    status_badge.short_description = 'Status'
    
    def trigger_sync(self, request, queryset):
        from .tasks import sync_integration_task
        for integration in queryset:
            sync_integration_task.delay(str(integration.integration_id))
        self.message_user(request, f"Triggered sync for {queryset.count()} integrations")
    trigger_sync.short_description = "Trigger sync"
    
    def activate(self, request, queryset):
        queryset.update(is_active=True)
        self.message_user(request, f"Activated {queryset.count()} integrations")
    activate.short_description = "Activate"
    
    def deactivate(self, request, queryset):
        queryset.update(is_active=False)
        self.message_user(request, f"Deactivated {queryset.count()} integrations")
    deactivate.short_description = "Deactivate"


@admin.register(IntegrationLog)
class IntegrationLogAdmin(admin.ModelAdmin):
    list_display = ['log_id', 'integration', 'action', 'status_badge', 'duration_ms', 'created_at']
    list_filter = ['action', 'status', 'created_at']
    search_fields = ['log_id', 'integration__name']
    readonly_fields = ['log_id', 'created_at']
    date_hierarchy = 'created_at'
    
    def status_badge(self, obj):
        colors = {'success': '#28a745', 'error': '#dc3545', 'pending': '#ffc107'}
        color = colors.get(obj.status, '#6c757d')
        return format_html('<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>', color, obj.get_status_display())
    status_badge.short_description = 'Status'


@admin.register(WebhookEvent)
class WebhookEventAdmin(admin.ModelAdmin):
    list_display = ['event_id', 'integration', 'event_type', 'processed', 'created_at']
    list_filter = ['processed', 'event_type', 'created_at']
    search_fields = ['event_id', 'integration__name']
    readonly_fields = ['event_id', 'created_at', 'processed_at']
    date_hierarchy = 'created_at'


@admin.register(SyncJob)
class SyncJobAdmin(admin.ModelAdmin):
    list_display = ['job_id', 'integration', 'sync_type', 'status_badge', 'records_synced', 'records_failed', 'created_at']
    list_filter = ['sync_type', 'status', 'created_at']
    search_fields = ['job_id', 'integration__name']
    readonly_fields = ['job_id', 'started_at', 'completed_at', 'created_at']
    date_hierarchy = 'created_at'
    
    def status_badge(self, obj):
        colors = {'pending': '#ffc107', 'running': '#17a2b8', 'completed': '#28a745', 'failed': '#dc3545'}
        color = colors.get(obj.status, '#6c757d')
        return format_html('<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>', color, obj.get_status_display())
    status_badge.short_description = 'Status'


admin.site.site_header = "Pharmacy Integration System"
