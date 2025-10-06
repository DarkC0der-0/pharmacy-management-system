"""
Caching models for statistics and tracking
"""
import uuid
from django.db import models


class CacheStats(models.Model):
    """
    Cache statistics tracking
    """
    stats_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    cache_name = models.CharField(max_length=50, db_index=True)
    total_keys = models.IntegerField()
    memory_used_mb = models.FloatField()
    hit_count = models.BigIntegerField()
    miss_count = models.BigIntegerField()
    hit_rate = models.FloatField()
    evictions = models.IntegerField()
    recorded_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        db_table = 'cache_stats'
        ordering = ['-recorded_at']
        verbose_name_plural = 'Cache Statistics'
    
    def __str__(self):
        return f"{self.cache_name} - {self.recorded_at}"


class CacheInvalidation(models.Model):
    """
    Cache invalidation logging
    """
    invalidation_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    pattern = models.CharField(max_length=255, db_index=True)
    reason = models.CharField(max_length=255)
    keys_invalidated = models.IntegerField()
    triggered_by = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        db_table = 'cache_invalidations'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.pattern} - {self.keys_invalidated} keys"
