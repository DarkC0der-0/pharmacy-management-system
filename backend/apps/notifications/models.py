"""
Notification models for email and SMS
"""
import uuid
from django.db import models
from django.utils import timezone


class EmailTemplate(models.Model):
    """
    Email templates with variable support
    """
    CATEGORY_CHOICES = [
        ('transactional', 'Transactional'),
        ('marketing', 'Marketing'),
        ('notification', 'Notification'),
    ]
    
    template_id = models.CharField(max_length=100, unique=True, db_index=True)
    name = models.CharField(max_length=255)
    subject = models.CharField(max_length=255)
    html_content = models.TextField()
    text_content = models.TextField()
    variables = models.JSONField(default=list, blank=True)  # ["patient_name", "medication"]
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='transactional')
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # A/B Testing
    ab_test_variant = models.CharField(max_length=10, null=True, blank=True)  # A, B, C
    
    class Meta:
        db_table = 'email_templates'
        ordering = ['name']
    
    def __str__(self):
        return f"{self.name} ({self.template_id})"


class SMSTemplate(models.Model):
    """
    SMS templates (max 160 characters)
    """
    template_id = models.CharField(max_length=100, unique=True, db_index=True)
    name = models.CharField(max_length=255)
    content = models.TextField(max_length=160)
    variables = models.JSONField(default=list, blank=True)
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'sms_templates'
        ordering = ['name']
    
    def __str__(self):
        return f"{self.name} ({self.template_id})"


class NotificationLog(models.Model):
    """
    Log of all sent notifications
    """
    STATUS_CHOICES = [
        ('queued', 'Queued'),
        ('sent', 'Sent'),
        ('delivered', 'Delivered'),
        ('failed', 'Failed'),
        ('bounced', 'Bounced'),
        ('opened', 'Opened'),
        ('clicked', 'Clicked'),
        ('unsubscribed', 'Unsubscribed'),
    ]
    
    TYPE_CHOICES = [
        ('email', 'Email'),
        ('sms', 'SMS'),
    ]
    
    notification_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES, db_index=True)
    recipient = models.CharField(max_length=255, db_index=True)
    template_id = models.CharField(max_length=100, db_index=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='queued', db_index=True)
    
    # Provider tracking
    provider_id = models.CharField(max_length=255, null=True, blank=True)  # SendGrid/Twilio message ID
    provider = models.CharField(max_length=50, null=True, blank=True)  # sendgrid, twilio
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    scheduled_for = models.DateTimeField(null=True, blank=True, db_index=True)
    sent_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    opened_at = models.DateTimeField(null=True, blank=True)
    clicked_at = models.DateTimeField(null=True, blank=True)
    bounced_at = models.DateTimeField(null=True, blank=True)
    
    # Error tracking
    error_message = models.TextField(null=True, blank=True)
    retry_count = models.IntegerField(default=0)
    
    # Callback
    callback_url = models.URLField(max_length=500, null=True, blank=True)
    callback_sent = models.BooleanField(default=False)
    
    # Metadata
    metadata = models.JSONField(default=dict, blank=True)
    cost = models.DecimalField(max_digits=10, decimal_places=4, null=True, blank=True)
    
    class Meta:
        db_table = 'notification_logs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['type', 'status', 'created_at']),
            models.Index(fields=['recipient', 'created_at']),
            models.Index(fields=['template_id', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.type} to {self.recipient} - {self.status}"
    
    def mark_sent(self, provider_id=None):
        """Mark notification as sent"""
        self.status = 'sent'
        self.sent_at = timezone.now()
        if provider_id:
            self.provider_id = provider_id
        self.save(update_fields=['status', 'sent_at', 'provider_id'])
    
    def mark_delivered(self):
        """Mark notification as delivered"""
        self.status = 'delivered'
        self.delivered_at = timezone.now()
        self.save(update_fields=['status', 'delivered_at'])
    
    def mark_opened(self):
        """Mark email as opened"""
        if self.type == 'email':
            self.status = 'opened'
            self.opened_at = timezone.now()
            self.save(update_fields=['status', 'opened_at'])
    
    def mark_clicked(self):
        """Mark email link as clicked"""
        if self.type == 'email':
            self.status = 'clicked'
            self.clicked_at = timezone.now()
            self.save(update_fields=['status', 'clicked_at'])
    
    def mark_failed(self, error_message):
        """Mark notification as failed"""
        self.status = 'failed'
        self.error_message = error_message
        self.save(update_fields=['status', 'error_message'])
    
    @classmethod
    def get_delivery_rate(cls, template_id=None, days=30):
        """Calculate delivery rate"""
        from datetime import timedelta
        
        cutoff = timezone.now() - timedelta(days=days)
        queryset = cls.objects.filter(created_at__gte=cutoff)
        
        if template_id:
            queryset = queryset.filter(template_id=template_id)
        
        total = queryset.count()
        delivered = queryset.filter(status='delivered').count()
        
        return (delivered / total * 100) if total > 0 else 0


class UnsubscribeList(models.Model):
    """
    Email unsubscribe list
    """
    email = models.EmailField(unique=True, db_index=True)
    unsubscribed_at = models.DateTimeField(auto_now_add=True)
    reason = models.TextField(null=True, blank=True)
    unsubscribe_token = models.CharField(max_length=255, unique=True)
    
    class Meta:
        db_table = 'unsubscribe_list'
        ordering = ['-unsubscribed_at']
    
    def __str__(self):
        return self.email
    
    @classmethod
    def is_unsubscribed(cls, email):
        """Check if email is unsubscribed"""
        return cls.objects.filter(email=email.lower()).exists()
    
    @classmethod
    def add(cls, email, reason=None):
        """Add email to unsubscribe list"""
        import secrets
        
        token = secrets.token_urlsafe(32)
        obj, created = cls.objects.get_or_create(
            email=email.lower(),
            defaults={'reason': reason, 'unsubscribe_token': token}
        )
        return obj


class NotificationPreference(models.Model):
    """
    User notification preferences
    """
    user_id = models.CharField(max_length=255, unique=True, db_index=True)
    email_enabled = models.BooleanField(default=True)
    sms_enabled = models.BooleanField(default=True)
    marketing_enabled = models.BooleanField(default=False)
    preferences = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'notification_preferences'
    
    def __str__(self):
        return f"Preferences for {self.user_id}"
    
    @classmethod
    def can_send_email(cls, user_id, category='transactional'):
        """Check if user can receive emails"""
        try:
            prefs = cls.objects.get(user_id=user_id)
            if not prefs.email_enabled:
                return False
            if category == 'marketing' and not prefs.marketing_enabled:
                return False
            return True
        except cls.DoesNotExist:
            # Default to allowing transactional emails
            return category == 'transactional'
    
    @classmethod
    def can_send_sms(cls, user_id):
        """Check if user can receive SMS"""
        try:
            prefs = cls.objects.get(user_id=user_id)
            return prefs.sms_enabled
        except cls.DoesNotExist:
            return True  # Default to allowing SMS


class NotificationBatch(models.Model):
    """
    Batch notification tracking
    """
    batch_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    type = models.CharField(max_length=20)  # email, sms
    template_id = models.CharField(max_length=100)
    total_recipients = models.IntegerField(default=0)
    sent_count = models.IntegerField(default=0)
    delivered_count = models.IntegerField(default=0)
    failed_count = models.IntegerField(default=0)
    status = models.CharField(max_length=20, default='pending')  # pending, processing, completed, failed
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'notification_batches'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Batch {self.batch_id} - {self.type}"
