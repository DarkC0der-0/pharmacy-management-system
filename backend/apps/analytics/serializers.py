"""
DRF Serializers for analytics
"""
from rest_framework import serializers
from .models import AnalyticsReport, MetricSnapshot, CustomerSegment, ProductPerformance


class AnalyticsReportSerializer(serializers.ModelSerializer):
    """Serializer for analytics reports"""
    
    class Meta:
        model = AnalyticsReport
        fields = [
            'report_id', 'report_type', 'parameters', 'status',
            'result', 'file_url', 'created_by', 'created_at',
            'completed_at', 'error_message'
        ]
        read_only_fields = ['report_id', 'status', 'result', 'file_url', 'completed_at', 'error_message']


class MetricSnapshotSerializer(serializers.ModelSerializer):
    """Serializer for metric snapshots"""
    
    class Meta:
        model = MetricSnapshot
        fields = ['snapshot_id', 'metric_name', 'value', 'metadata', 'snapshot_date', 'created_at']
        read_only_fields = fields


class CustomerSegmentSerializer(serializers.ModelSerializer):
    """Serializer for customer segments"""
    
    class Meta:
        model = CustomerSegment
        fields = [
            'segment_id', 'customer_id', 'segment_name', 'rfm_score',
            'recency_score', 'frequency_score', 'monetary_score',
            'recency_days', 'frequency_count', 'monetary_value', 'calculated_at'
        ]
        read_only_fields = fields


class ProductPerformanceSerializer(serializers.ModelSerializer):
    """Serializer for product performance"""
    
    class Meta:
        model = ProductPerformance
        fields = [
            'performance_id', 'product_id', 'period_start', 'period_end',
            'revenue', 'units_sold', 'orders_count', 'avg_price',
            'margin_percentage', 'calculated_at'
        ]
        read_only_fields = fields
