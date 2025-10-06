"""
Payment models for Stripe and Paystack integration
"""
import uuid
from decimal import Decimal
from django.db import models
from django.utils import timezone


class Payment(models.Model):
    """
    Payment transaction record
    """
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('succeeded', 'Succeeded'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
        ('partially_refunded', 'Partially Refunded'),
        ('canceled', 'Canceled'),
    ]
    
    GATEWAY_CHOICES = [
        ('stripe', 'Stripe'),
        ('paystack', 'Paystack'),
    ]
    
    payment_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    external_id = models.CharField(max_length=255, unique=True, db_index=True)  # Stripe/Paystack payment ID
    gateway = models.CharField(max_length=20, choices=GATEWAY_CHOICES, db_index=True)
    
    # Amount
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')
    
    # Status
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', db_index=True)
    
    # Customer
    customer_id = models.CharField(max_length=255, db_index=True)
    customer_email = models.EmailField(null=True, blank=True)
    
    # Payment method
    payment_method = models.CharField(max_length=50)  # card, mobile_money, bank_transfer
    payment_method_details = models.JSONField(default=dict, blank=True)  # last4, brand, etc.
    
    # Metadata
    metadata = models.JSONField(default=dict, blank=True)
    callback_url = models.URLField(max_length=500, null=True, blank=True)
    
    # URLs
    receipt_url = models.URLField(max_length=500, null=True, blank=True)
    authorization_url = models.URLField(max_length=500, null=True, blank=True)  # For Paystack
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    # Error handling
    error_message = models.TextField(null=True, blank=True)
    error_code = models.CharField(max_length=50, null=True, blank=True)
    
    # Idempotency
    idempotency_key = models.CharField(max_length=255, unique=True, null=True, blank=True)
    
    class Meta:
        db_table = 'payments'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['customer_id', 'status', 'created_at']),
            models.Index(fields=['gateway', 'status', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.gateway} - {self.amount} {self.currency} - {self.status}"
    
    @property
    def is_successful(self):
        """Check if payment was successful"""
        return self.status == 'succeeded'
    
    @property
    def refunded_amount(self):
        """Calculate total refunded amount"""
        return self.refunds.filter(status='succeeded').aggregate(
            total=models.Sum('amount')
        )['total'] or Decimal('0.00')
    
    def mark_succeeded(self):
        """Mark payment as succeeded"""
        self.status = 'succeeded'
        self.completed_at = timezone.now()
        self.save(update_fields=['status', 'completed_at'])
    
    def mark_failed(self, error_message, error_code=None):
        """Mark payment as failed"""
        self.status = 'failed'
        self.error_message = error_message
        self.error_code = error_code
        self.completed_at = timezone.now()
        self.save(update_fields=['status', 'error_message', 'error_code', 'completed_at'])


class Refund(models.Model):
    """
    Payment refund record
    """
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('succeeded', 'Succeeded'),
        ('failed', 'Failed'),
        ('canceled', 'Canceled'),
    ]
    
    refund_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    payment = models.ForeignKey(Payment, on_delete=models.CASCADE, related_name='refunds')
    external_id = models.CharField(max_length=255, unique=True, db_index=True)
    
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', db_index=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    processed_at = models.DateTimeField(null=True, blank=True)
    
    error_message = models.TextField(null=True, blank=True)
    error_code = models.CharField(max_length=50, null=True, blank=True)
    
    class Meta:
        db_table = 'refunds'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Refund {self.amount} for {self.payment.payment_id}"
    
    def mark_succeeded(self):
        """Mark refund as succeeded"""
        self.status = 'succeeded'
        self.processed_at = timezone.now()
        self.save(update_fields=['status', 'processed_at'])
        
        # Update payment status
        total_refunded = self.payment.refunded_amount
        if total_refunded >= self.payment.amount:
            self.payment.status = 'refunded'
        else:
            self.payment.status = 'partially_refunded'
        self.payment.save(update_fields=['status'])


class PaymentMethod(models.Model):
    """
    Saved payment method
    """
    TYPE_CHOICES = [
        ('card', 'Card'),
        ('mobile_money', 'Mobile Money'),
        ('bank_account', 'Bank Account'),
    ]
    
    method_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    customer_id = models.CharField(max_length=255, db_index=True)
    gateway = models.CharField(max_length=20, choices=Payment.GATEWAY_CHOICES)
    external_id = models.CharField(max_length=255, unique=True)  # Stripe payment method ID
    
    type = models.CharField(max_length=50, choices=TYPE_CHOICES)
    
    # Card details
    last4 = models.CharField(max_length=4, null=True, blank=True)
    brand = models.CharField(max_length=50, null=True, blank=True)  # visa, mastercard, mpesa
    exp_month = models.IntegerField(null=True, blank=True)
    exp_year = models.IntegerField(null=True, blank=True)
    
    # Mobile money details
    phone_number = models.CharField(max_length=20, null=True, blank=True)
    provider = models.CharField(max_length=50, null=True, blank=True)  # mpesa, mtn, airtel
    
    # Status
    is_default = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True, db_index=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    last_used_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'payment_methods'
        ordering = ['-is_default', '-created_at']
        indexes = [
            models.Index(fields=['customer_id', 'is_active']),
        ]
    
    def __str__(self):
        if self.type == 'card':
            return f"{self.brand} ****{self.last4}"
        elif self.type == 'mobile_money':
            return f"{self.provider} - {self.phone_number}"
        return f"{self.type} - {self.method_id}"
    
    def set_as_default(self):
        """Set this payment method as default"""
        # Remove default from other methods
        PaymentMethod.objects.filter(
            customer_id=self.customer_id,
            is_default=True
        ).update(is_default=False)
        
        # Set this as default
        self.is_default = True
        self.save(update_fields=['is_default'])


class PaymentReconciliation(models.Model):
    """
    Daily payment reconciliation
    """
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('discrepancy', 'Discrepancy'),
    ]
    
    reconciliation_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    date = models.DateField(db_index=True)
    gateway = models.CharField(max_length=20, choices=Payment.GATEWAY_CHOICES)
    
    # Payment stats
    total_payments = models.IntegerField(default=0)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    
    # Refund stats
    total_refunds = models.IntegerField(default=0)
    total_refund_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    
    # Fees and net
    fees = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    net_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    notes = models.TextField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'payment_reconciliations'
        ordering = ['-date']
        unique_together = [('date', 'gateway')]
    
    def __str__(self):
        return f"{self.gateway} - {self.date} - {self.status}"
    
    def calculate_totals(self):
        """Calculate reconciliation totals"""
        from datetime import datetime, timedelta
        
        start_date = datetime.combine(self.date, datetime.min.time())
        end_date = start_date + timedelta(days=1)
        
        # Get payments
        payments = Payment.objects.filter(
            gateway=self.gateway,
            created_at__gte=start_date,
            created_at__lt=end_date,
            status='succeeded'
        )
        
        self.total_payments = payments.count()
        self.total_amount = payments.aggregate(
            total=models.Sum('amount')
        )['total'] or Decimal('0.00')
        
        # Get refunds
        refunds = Refund.objects.filter(
            payment__gateway=self.gateway,
            created_at__gte=start_date,
            created_at__lt=end_date,
            status='succeeded'
        )
        
        self.total_refunds = refunds.count()
        self.total_refund_amount = refunds.aggregate(
            total=models.Sum('amount')
        )['total'] or Decimal('0.00')
        
        # Calculate fees (approximate - 2.9% + $0.30 for Stripe)
        if self.gateway == 'stripe':
            self.fees = (self.total_amount * Decimal('0.029')) + (self.total_payments * Decimal('0.30'))
        elif self.gateway == 'paystack':
            self.fees = self.total_amount * Decimal('0.015')  # 1.5% for Paystack
        
        # Calculate net
        self.net_amount = self.total_amount - self.total_refund_amount - self.fees
        
        self.save()


class FraudCheck(models.Model):
    """
    Fraud detection and prevention
    """
    RISK_LEVEL_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('blocked', 'Blocked'),
    ]
    
    check_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    payment = models.ForeignKey(Payment, on_delete=models.CASCADE, related_name='fraud_checks')
    
    risk_level = models.CharField(max_length=20, choices=RISK_LEVEL_CHOICES)
    risk_score = models.IntegerField()  # 0-100
    
    checks_performed = models.JSONField(default=dict)  # velocity, blacklist, etc.
    flags = models.JSONField(default=list)  # List of fraud flags
    
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'fraud_checks'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.payment.payment_id} - {self.risk_level} ({self.risk_score})"
