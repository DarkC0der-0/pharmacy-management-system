"""
DRF Serializers for payments
"""
from rest_framework import serializers
from .models import Payment, Refund, PaymentMethod, PaymentReconciliation, FraudCheck


class PaymentSerializer(serializers.ModelSerializer):
    """Serializer for payments"""
    
    is_successful = serializers.BooleanField(read_only=True)
    refunded_amount = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    
    class Meta:
        model = Payment
        fields = [
            'payment_id', 'external_id', 'gateway', 'amount', 'currency',
            'status', 'customer_id', 'customer_email', 'payment_method',
            'payment_method_details', 'metadata', 'callback_url',
            'receipt_url', 'authorization_url', 'created_at', 'completed_at',
            'error_message', 'error_code', 'is_successful', 'refunded_amount'
        ]
        read_only_fields = [
            'payment_id', 'external_id', 'status', 'receipt_url',
            'authorization_url', 'created_at', 'completed_at',
            'error_message', 'error_code'
        ]


class RefundSerializer(serializers.ModelSerializer):
    """Serializer for refunds"""
    
    payment_details = PaymentSerializer(source='payment', read_only=True)
    
    class Meta:
        model = Refund
        fields = [
            'refund_id', 'payment', 'payment_details', 'external_id',
            'amount', 'reason', 'status', 'created_at', 'processed_at',
            'error_message', 'error_code'
        ]
        read_only_fields = [
            'refund_id', 'external_id', 'status', 'processed_at',
            'error_message', 'error_code'
        ]


class PaymentMethodSerializer(serializers.ModelSerializer):
    """Serializer for payment methods"""
    
    class Meta:
        model = PaymentMethod
        fields = [
            'method_id', 'customer_id', 'gateway', 'external_id', 'type',
            'last4', 'brand', 'exp_month', 'exp_year', 'phone_number',
            'provider', 'is_default', 'is_active', 'created_at', 'last_used_at'
        ]
        read_only_fields = [
            'method_id', 'external_id', 'created_at', 'last_used_at'
        ]


class PaymentReconciliationSerializer(serializers.ModelSerializer):
    """Serializer for payment reconciliation"""
    
    class Meta:
        model = PaymentReconciliation
        fields = [
            'reconciliation_id', 'date', 'gateway', 'total_payments',
            'total_amount', 'total_refunds', 'total_refund_amount',
            'fees', 'net_amount', 'status', 'notes', 'created_at', 'completed_at'
        ]
        read_only_fields = fields


class FraudCheckSerializer(serializers.ModelSerializer):
    """Serializer for fraud checks"""
    
    class Meta:
        model = FraudCheck
        fields = [
            'check_id', 'payment', 'risk_level', 'risk_score',
            'checks_performed', 'flags', 'ip_address', 'user_agent', 'created_at'
        ]
        read_only_fields = fields
