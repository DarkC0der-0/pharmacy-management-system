"""
DRF Serializers for background jobs
"""
from rest_framework import serializers
from .models import BackgroundJob, JobLog


class JobLogSerializer(serializers.ModelSerializer):
    """Serializer for job logs"""
    
    class Meta:
        model = JobLog
        fields = ['id', 'level', 'message', 'metadata', 'created_at']
        read_only_fields = fields


class BackgroundJobSerializer(serializers.ModelSerializer):
    """Serializer for background jobs"""
    
    duration = serializers.SerializerMethodField()
    is_complete = serializers.BooleanField(read_only=True)
    logs = JobLogSerializer(many=True, read_only=True)
    
    class Meta:
        model = BackgroundJob
        fields = [
            'job_id',
            'celery_task_id',
            'job_type',
            'queue',
            'status',
            'progress',
            'result',
            'error_message',
            'callback_url',
            'retry_count',
            'max_retries',
            'parameters',
            'created_by',
            'created_at',
            'started_at',
            'completed_at',
            'duration',
            'is_complete',
            'logs'
        ]
        read_only_fields = fields
    
    def get_duration(self, obj):
        """Get job duration in seconds"""
        return obj.duration
