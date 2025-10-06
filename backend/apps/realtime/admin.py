"""
Django admin interface for real-time models
"""
from django.contrib import admin
from django.utils.html import format_html
from django.utils import timezone
from .models import WebSocketConnection, RealtimeEvent, UserPresence, ResourceLock


@admin.register(WebSocketConnection)
class WebSocketConnectionAdmin(admin.ModelAdmin):
    """Admin interface for WebSocket connections"""
    
    list_display = [
        'connection_id',
        'user_id',
        'channel_type',
        'status_badge',
        'connected_at',
        'last_activity',
        'duration'
    ]
    list_filter = ['channel_type', 'is_active', 'connected_at']
    search_fields = ['user_id', 'channel_name', 'connection_id']
    readonly_fields = [
        'connection_id',
        'channel_name',
        'connected_at',
        'last_activity',
        'duration'
    ]
    
    fieldsets = (
        ('Connection Info', {
            'fields': ('connection_id', 'user_id', 'channel_name', 'channel_type')
        }),
        ('Status', {
            'fields': ('is_active', 'connected_at', 'last_activity', 'duration')
        }),
        ('Metadata', {
            'fields': ('metadata',),
            'classes': ('collapse',)
        }),
    )
    
    actions = ['disconnect_connections', 'mark_inactive']
    
    def status_badge(self, obj):
        """Display status as colored badge"""
        if obj.is_active:
            color = 'green'
            text = 'Active'
        else:
            color = 'red'
            text = 'Inactive'
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            text
        )
    status_badge.short_description = 'Status'
    
    def duration(self, obj):
        """Calculate connection duration"""
        if obj.is_active:
            delta = timezone.now() - obj.connected_at
            hours = delta.seconds // 3600
            minutes = (delta.seconds % 3600) // 60
            return f"{hours}h {minutes}m"
        return "N/A"
    duration.short_description = 'Duration'
    
    def disconnect_connections(self, request, queryset):
        """Disconnect selected connections"""
        from channels.layers import get_channel_layer
        from asgiref.sync import async_to_sync
        
        channel_layer = get_channel_layer()
        count = 0
        
        for conn in queryset.filter(is_active=True):
            try:
                async_to_sync(channel_layer.send)(
                    conn.channel_name,
                    {'type': 'websocket.close', 'code': 4000}
                )
                conn.is_active = False
                conn.save()
                count += 1
            except Exception as e:
                self.message_user(request, f"Error disconnecting {conn.connection_id}: {str(e)}", level='error')
        
        self.message_user(request, f"Disconnected {count} connections")
    disconnect_connections.short_description = "Disconnect selected connections"
    
    def mark_inactive(self, request, queryset):
        """Mark connections as inactive"""
        count = queryset.update(is_active=False)
        self.message_user(request, f"Marked {count} connections as inactive")
    mark_inactive.short_description = "Mark as inactive"


@admin.register(RealtimeEvent)
class RealtimeEventAdmin(admin.ModelAdmin):
    """Admin interface for real-time events"""
    
    list_display = [
        'event_id',
        'event_type',
        'channel',
        'user_id',
        'created_at',
        'processed_badge'
    ]
    list_filter = ['event_type', 'processed', 'created_at']
    search_fields = ['event_id', 'event_type', 'channel', 'user_id']
    readonly_fields = ['event_id', 'created_at']
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Event Info', {
            'fields': ('event_id', 'event_type', 'channel', 'user_id')
        }),
        ('Payload', {
            'fields': ('payload',),
            'classes': ('collapse',)
        }),
        ('Status', {
            'fields': ('processed', 'error_message', 'created_at')
        }),
    )
    
    actions = ['mark_processed', 'delete_old_events']
    
    def processed_badge(self, obj):
        """Display processed status as badge"""
        if obj.processed:
            return format_html(
                '<span style="background-color: green; color: white; padding: 3px 10px; border-radius: 3px;">Processed</span>'
            )
        return format_html(
            '<span style="background-color: orange; color: white; padding: 3px 10px; border-radius: 3px;">Pending</span>'
        )
    processed_badge.short_description = 'Status'
    
    def mark_processed(self, request, queryset):
        """Mark events as processed"""
        count = queryset.update(processed=True)
        self.message_user(request, f"Marked {count} events as processed")
    mark_processed.short_description = "Mark as processed"
    
    def delete_old_events(self, request, queryset):
        """Delete events older than 30 days"""
        from datetime import timedelta
        
        cutoff = timezone.now() - timedelta(days=30)
        count = queryset.filter(created_at__lt=cutoff).delete()[0]
        self.message_user(request, f"Deleted {count} old events")
    delete_old_events.short_description = "Delete events older than 30 days"


@admin.register(UserPresence)
class UserPresenceAdmin(admin.ModelAdmin):
    """Admin interface for user presence"""
    
    list_display = [
        'user_id',
        'status_badge',
        'current_page',
        'last_seen',
        'time_since_seen'
    ]
    list_filter = ['status', 'last_seen']
    search_fields = ['user_id']
    readonly_fields = ['last_seen', 'time_since_seen']
    
    fieldsets = (
        ('User Info', {
            'fields': ('user_id', 'status')
        }),
        ('Activity', {
            'fields': ('current_page', 'last_seen', 'time_since_seen')
        }),
        ('Metadata', {
            'fields': ('metadata',),
            'classes': ('collapse',)
        }),
    )
    
    actions = ['set_offline', 'cleanup_stale']
    
    def status_badge(self, obj):
        """Display status as colored badge"""
        colors = {
            'online': 'green',
            'away': 'orange',
            'offline': 'gray'
        }
        color = colors.get(obj.status, 'gray')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.status.title()
        )
    status_badge.short_description = 'Status'
    
    def time_since_seen(self, obj):
        """Calculate time since last seen"""
        delta = timezone.now() - obj.last_seen
        if delta.seconds < 60:
            return "Just now"
        elif delta.seconds < 3600:
            minutes = delta.seconds // 60
            return f"{minutes} minute{'s' if minutes > 1 else ''} ago"
        elif delta.days == 0:
            hours = delta.seconds // 3600
            return f"{hours} hour{'s' if hours > 1 else ''} ago"
        else:
            return f"{delta.days} day{'s' if delta.days > 1 else ''} ago"
    time_since_seen.short_description = 'Last Seen'
    
    def set_offline(self, request, queryset):
        """Set users as offline"""
        count = queryset.update(status='offline')
        self.message_user(request, f"Set {count} users as offline")
    set_offline.short_description = "Set as offline"
    
    def cleanup_stale(self, request, queryset):
        """Remove stale presence records"""
        from datetime import timedelta
        
        cutoff = timezone.now() - timedelta(days=7)
        count = queryset.filter(last_seen__lt=cutoff, status='offline').delete()[0]
        self.message_user(request, f"Removed {count} stale presence records")
    cleanup_stale.short_description = "Cleanup stale records (7+ days offline)"


@admin.register(ResourceLock)
class ResourceLockAdmin(admin.ModelAdmin):
    """Admin interface for resource locks"""
    
    list_display = [
        'lock_id',
        'resource_type',
        'resource_id',
        'user_id',
        'locked_at',
        'expires_at',
        'status_badge',
        'time_remaining'
    ]
    list_filter = ['resource_type', 'is_active', 'locked_at']
    search_fields = ['lock_id', 'resource_type', 'resource_id', 'user_id']
    readonly_fields = ['lock_id', 'locked_at', 'time_remaining']
    date_hierarchy = 'locked_at'
    
    fieldsets = (
        ('Lock Info', {
            'fields': ('lock_id', 'resource_type', 'resource_id', 'user_id')
        }),
        ('Timing', {
            'fields': ('locked_at', 'expires_at', 'time_remaining')
        }),
        ('Status', {
            'fields': ('is_active',)
        }),
    )
    
    actions = ['release_locks', 'release_expired']
    
    def status_badge(self, obj):
        """Display lock status as badge"""
        if not obj.is_active:
            return format_html(
                '<span style="background-color: gray; color: white; padding: 3px 10px; border-radius: 3px;">Released</span>'
            )
        elif obj.expires_at < timezone.now():
            return format_html(
                '<span style="background-color: red; color: white; padding: 3px 10px; border-radius: 3px;">Expired</span>'
            )
        else:
            return format_html(
                '<span style="background-color: green; color: white; padding: 3px 10px; border-radius: 3px;">Active</span>'
            )
    status_badge.short_description = 'Status'
    
    def time_remaining(self, obj):
        """Calculate time remaining on lock"""
        if not obj.is_active:
            return "N/A (Released)"
        
        delta = obj.expires_at - timezone.now()
        if delta.total_seconds() <= 0:
            return "Expired"
        
        minutes = int(delta.total_seconds() // 60)
        seconds = int(delta.total_seconds() % 60)
        return f"{minutes}m {seconds}s"
    time_remaining.short_description = 'Time Remaining'
    
    def release_locks(self, request, queryset):
        """Release selected locks"""
        count = queryset.filter(is_active=True).update(is_active=False)
        self.message_user(request, f"Released {count} locks")
    release_locks.short_description = "Release selected locks"
    
    def release_expired(self, request, queryset):
        """Release expired locks"""
        count = ResourceLock.release_expired_locks()
        self.message_user(request, f"Released {count} expired locks")
    release_expired.short_description = "Release all expired locks"


# Customize admin site
admin.site.site_header = "Pharmacy Real-time Management"
admin.site.index_title = "Real-time WebSocket Administration"
