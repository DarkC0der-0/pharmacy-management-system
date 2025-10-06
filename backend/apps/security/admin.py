"""
Django admin for security
"""
from django.contrib import admin
from django.utils.html import format_html
from .models import APIKey, RateLimitLog, SecurityEvent, IPWhitelist, IPBlacklist, RequestLog


@admin.register(APIKey)
class APIKeyAdmin(admin.ModelAdmin):
    list_display = ['key_id', 'name', 'user_id', 'status_badge', 'rate_limit', 'last_used', 'expires_at']
    list_filter = ['is_active', 'created_at', 'expires_at']
    search_fields = ['key_id', 'name', 'user_id']
    readonly_fields = ['key_id', 'key_hash', 'created_at', 'last_used']
    
    fieldsets = (
        ('Key Info', {
            'fields': ('key_id', 'name', 'user_id', 'is_active')
        }),
        ('Security', {
            'fields': ('key_hash', 'permissions', 'rate_limit', 'ip_whitelist')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'last_used', 'expires_at')
        }),
    )
    
    def status_badge(self, obj):
        if obj.is_active and not obj.is_expired():
            return format_html('<span style="background-color: #28a745; color: white; padding: 3px 10px; border-radius: 3px;">Active</span>')
        return format_html('<span style="background-color: #dc3545; color: white; padding: 3px 10px; border-radius: 3px;">Inactive</span>')
    status_badge.short_description = 'Status'


@admin.register(SecurityEvent)
class SecurityEventAdmin(admin.ModelAdmin):
    list_display = ['event_id', 'event_type', 'severity_badge', 'ip_address', 'user_id', 'resolved', 'created_at']
    list_filter = ['event_type', 'severity', 'resolved', 'created_at']
    search_fields = ['event_id', 'user_id', 'ip_address']
    readonly_fields = ['event_id', 'created_at']
    
    fieldsets = (
        ('Event Info', {
            'fields': ('event_id', 'event_type', 'severity', 'created_at')
        }),
        ('Details', {
            'fields': ('user_id', 'ip_address', 'endpoint', 'details')
        }),
        ('Resolution', {
            'fields': ('resolved', 'resolved_at', 'resolved_by')
        }),
    )
    
    actions = ['mark_resolved']
    
    def severity_badge(self, obj):
        colors = {'low': '#28a745', 'medium': '#ffc107', 'high': '#fd7e14', 'critical': '#dc3545'}
        color = colors.get(obj.severity, '#6c757d')
        return format_html('<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>', color, obj.get_severity_display())
    severity_badge.short_description = 'Severity'
    
    def mark_resolved(self, request, queryset):
        for event in queryset:
            event.mark_resolved(str(request.user))
        self.message_user(request, f"Marked {queryset.count()} events as resolved")
    mark_resolved.short_description = "Mark as resolved"


@admin.register(IPWhitelist)
class IPWhitelistAdmin(admin.ModelAdmin):
    list_display = ['ip_address', 'description', 'is_active', 'created_at']
    list_filter = ['is_active', 'created_at']
    search_fields = ['ip_address', 'description']
    readonly_fields = ['created_at']


@admin.register(IPBlacklist)
class IPBlacklistAdmin(admin.ModelAdmin):
    list_display = ['ip_address', 'reason_short', 'is_permanent', 'expires_at', 'blocked_at']
    list_filter = ['is_permanent', 'blocked_at']
    search_fields = ['ip_address', 'reason']
    readonly_fields = ['blocked_at']
    
    def reason_short(self, obj):
        return obj.reason[:50] + '...' if len(obj.reason) > 50 else obj.reason
    reason_short.short_description = 'Reason'


@admin.register(RateLimitLog)
class RateLimitLogAdmin(admin.ModelAdmin):
    list_display = ['ip_address', 'endpoint', 'requests_count', 'blocked', 'created_at']
    list_filter = ['blocked', 'created_at']
    search_fields = ['ip_address', 'user_id', 'endpoint']
    readonly_fields = ['log_id', 'created_at']


@admin.register(RequestLog)
class RequestLogAdmin(admin.ModelAdmin):
    list_display = ['method', 'endpoint', 'status_code', 'response_time', 'ip_address', 'created_at']
    list_filter = ['method', 'status_code', 'created_at']
    search_fields = ['endpoint', 'ip_address', 'user_id']
    readonly_fields = ['log_id', 'created_at']
    date_hierarchy = 'created_at'


admin.site.site_header = "Pharmacy Security System"
