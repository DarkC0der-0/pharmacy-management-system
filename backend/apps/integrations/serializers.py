"""
DRF Serializers for integrations
"""
from rest_framework import serializers
from .models import Integration, IntegrationLog, WebhookEvent, SyncJob


class IntegrationSerializer(serializers.ModelSerializer):
    """Serializer for integrations"""
    
    class Meta:
        model = Integration
        fields = [
            'integration_id', 'provider', 'name', 'is_active',
            'settings', 'last_sync', 'sync_frequency',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['integration_id', 'created_at', 'updated_at', 'last_sync']
        extra_kwargs = {'credentials': {'write_only': True}}


class IntegrationLogSerializer(serializers.ModelSerializer):
    """Serializer for integration logs"""
    
    class Meta:
        model = IntegrationLog
        fields = '__all__'
        read_only_fields = fields


class WebhookEventSerializer(serializers.ModelSerializer):
    """Serializer for webhook events"""
    
    class Meta:
        model = WebhookEvent
        fields = '__all__'
        read_only_fields = fields


class SyncJobSerializer(serializers.ModelSerializer):
    """Serializer for sync jobs"""
    
    class Meta:
        model = SyncJob
        fields = '__all__'
        read_only_fields = ['job_id', 'started_at', 'completed_at']
