"""
DRF Serializers for notifications
"""
from rest_framework import serializers
from .models import EmailTemplate, SMSTemplate, NotificationLog, UnsubscribeList, NotificationPreference


class EmailTemplateSerializer(serializers.ModelSerializer):
    """Serializer for email templates"""
    
    class Meta:
        model = EmailTemplate
        fields = [
            'template_id', 'name', 'subject', 'html_content', 'text_content',
            'variables', 'category', 'is_active', 'ab_test_variant',
            'created_at', 'updated_at'
        ]


class SMSTemplateSerializer(serializers.ModelSerializer):
    """Serializer for SMS templates"""
    
    class Meta:
        model = SMSTemplate
        fields = [
            'template_id', 'name', 'content', 'variables',
            'is_active', 'created_at', 'updated_at'
        ]


class NotificationLogSerializer(serializers.ModelSerializer):
    """Serializer for notification logs"""
    
    class Meta:
        model = NotificationLog
        fields = [
            'notification_id', 'type', 'recipient', 'template_id', 'status',
            'provider_id', 'provider', 'created_at', 'scheduled_for',
            'sent_at', 'delivered_at', 'opened_at', 'clicked_at', 'bounced_at',
            'error_message', 'retry_count', 'callback_url', 'callback_sent',
            'metadata', 'cost'
        ]
        read_only_fields = fields


class NotificationPreferenceSerializer(serializers.ModelSerializer):
    """Serializer for notification preferences"""
    
    class Meta:
        model = NotificationPreference
        fields = [
            'user_id', 'email_enabled', 'sms_enabled', 'marketing_enabled',
            'preferences', 'created_at', 'updated_at'
        ]
