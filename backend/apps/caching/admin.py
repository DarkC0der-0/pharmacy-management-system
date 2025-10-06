"""
Django admin for caching
"""
from django.contrib import admin
from django.utils.html import format_html
from .models import CacheStats, CacheInvalidation


@admin.register(CacheStats)
class CacheStatsAdmin(admin.ModelAdmin):
    list_display = ['cache_name', 'total_keys', 'memory_used_mb', 'hit_rate_display', 'evictions', 'recorded_at']
    list_filter = ['cache_name', 'recorded_at']
    readonly_fields = ['stats_id', 'recorded_at']
    date_hierarchy = 'recorded_at'
    
    fieldsets = (
        ('Cache Info', {
            'fields': ('stats_id', 'cache_name', 'recorded_at')
        }),
        ('Statistics', {
            'fields': ('total_keys', 'memory_used_mb', 'hit_count', 'miss_count', 'hit_rate', 'evictions')
        }),
    )
    
    def hit_rate_display(self, obj):
        percentage = obj.hit_rate * 100
        color = '#28a745' if percentage > 80 else '#ffc107' if percentage > 60 else '#dc3545'
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{:.1f}%</span>',
            color, percentage
        )
    hit_rate_display.short_description = 'Hit Rate'


@admin.register(CacheInvalidation)
class CacheInvalidationAdmin(admin.ModelAdmin):
    list_display = ['pattern', 'reason', 'keys_invalidated', 'triggered_by', 'created_at']
    list_filter = ['triggered_by', 'created_at']
    search_fields = ['pattern', 'reason']
    readonly_fields = ['invalidation_id', 'created_at']
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Invalidation Info', {
            'fields': ('invalidation_id', 'pattern', 'reason', 'triggered_by', 'created_at')
        }),
        ('Results', {
            'fields': ('keys_invalidated',)
        }),
    )


admin.site.site_header = "Pharmacy Cache Management"
