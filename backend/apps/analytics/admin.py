"""
Django admin interface for analytics
"""
from django.contrib import admin
from django.utils.html import format_html
from .models import AnalyticsReport, MetricSnapshot, CustomerSegment, ProductPerformance


@admin.register(AnalyticsReport)
class AnalyticsReportAdmin(admin.ModelAdmin):
    """Admin interface for analytics reports"""
    
    list_display = ['report_id', 'report_type', 'status_badge', 'created_by', 'created_at', 'duration']
    list_filter = ['report_type', 'status', 'created_at']
    search_fields = ['report_id', 'created_by']
    readonly_fields = ['report_id', 'created_at', 'completed_at', 'duration']
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Report Info', {
            'fields': ('report_id', 'report_type', 'status', 'created_by')
        }),
        ('Parameters', {
            'fields': ('parameters',)
        }),
        ('Result', {
            'fields': ('result', 'file_url'),
            'classes': ('collapse',)
        }),
        ('Timing', {
            'fields': ('created_at', 'completed_at', 'duration')
        }),
        ('Error', {
            'fields': ('error_message',),
            'classes': ('collapse',)
        }),
    )
    
    def status_badge(self, obj):
        colors = {'pending': '#ffc107', 'processing': '#17a2b8', 'completed': '#28a745', 'failed': '#dc3545'}
        color = colors.get(obj.status, '#6c757d')
        return format_html('<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>', color, obj.get_status_display())
    status_badge.short_description = 'Status'
    
    def duration(self, obj):
        if obj.completed_at and obj.created_at:
            delta = obj.completed_at - obj.created_at
            return f"{delta.total_seconds():.1f}s"
        return "N/A"
    duration.short_description = 'Duration'


@admin.register(MetricSnapshot)
class MetricSnapshotAdmin(admin.ModelAdmin):
    """Admin interface for metric snapshots"""
    
    list_display = ['metric_name', 'value', 'snapshot_date', 'created_at']
    list_filter = ['metric_name', 'snapshot_date']
    search_fields = ['metric_name']
    readonly_fields = ['snapshot_id', 'created_at']
    date_hierarchy = 'snapshot_date'
    
    fieldsets = (
        ('Metric Info', {
            'fields': ('snapshot_id', 'metric_name', 'value', 'snapshot_date')
        }),
        ('Metadata', {
            'fields': ('metadata',),
            'classes': ('collapse',)
        }),
        ('Timing', {
            'fields': ('created_at',)
        }),
    )


@admin.register(CustomerSegment)
class CustomerSegmentAdmin(admin.ModelAdmin):
    """Admin interface for customer segments"""
    
    list_display = ['customer_id', 'segment_badge', 'rfm_score', 'monetary_value', 'calculated_at']
    list_filter = ['segment_name', 'calculated_at']
    search_fields = ['customer_id']
    readonly_fields = ['segment_id', 'calculated_at']
    date_hierarchy = 'calculated_at'
    
    fieldsets = (
        ('Customer Info', {
            'fields': ('segment_id', 'customer_id', 'segment_name', 'calculated_at')
        }),
        ('RFM Scores', {
            'fields': ('rfm_score', 'recency_score', 'frequency_score', 'monetary_score')
        }),
        ('RFM Values', {
            'fields': ('recency_days', 'frequency_count', 'monetary_value')
        }),
    )
    
    def segment_badge(self, obj):
        colors = {
            'champions': '#28a745', 'loyal': '#4CAF50', 'potential_loyalists': '#8BC34A',
            'new_customers': '#00BCD4', 'promising': '#03A9F4', 'need_attention': '#FFC107',
            'about_to_sleep': '#FF9800', 'at_risk': '#FF5722', 'cant_lose': '#F44336',
            'hibernating': '#9E9E9E', 'lost': '#607D8B'
        }
        color = colors.get(obj.segment_name, '#6c757d')
        return format_html('<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>', color, obj.get_segment_name_display())
    segment_badge.short_description = 'Segment'


@admin.register(ProductPerformance)
class ProductPerformanceAdmin(admin.ModelAdmin):
    """Admin interface for product performance"""
    
    list_display = ['product_id', 'revenue', 'units_sold', 'orders_count', 'margin_percentage', 'period_start', 'period_end']
    list_filter = ['period_start', 'period_end']
    search_fields = ['product_id']
    readonly_fields = ['performance_id', 'calculated_at']
    
    fieldsets = (
        ('Product Info', {
            'fields': ('performance_id', 'product_id')
        }),
        ('Period', {
            'fields': ('period_start', 'period_end')
        }),
        ('Metrics', {
            'fields': ('revenue', 'units_sold', 'orders_count', 'avg_price', 'margin_percentage')
        }),
        ('Timing', {
            'fields': ('calculated_at',)
        }),
    )


admin.site.site_header = "Pharmacy Analytics"
admin.site.index_title = "Analytics Management"
