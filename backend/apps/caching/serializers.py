"""
DRF Serializers for caching
"""
from rest_framework import serializers
from .models import CacheStats, CacheInvalidation


class CacheStatsSerializer(serializers.ModelSerializer):
    """Serializer for cache statistics"""
    
    class Meta:
        model = CacheStats
        fields = '__all__'
        read_only_fields = fields


class CacheInvalidationSerializer(serializers.ModelSerializer):
    """Serializer for cache invalidations"""
    
    class Meta:
        model = CacheInvalidation
        fields = '__all__'
        read_only_fields = ['invalidation_id', 'created_at']
