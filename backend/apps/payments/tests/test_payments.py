"""
Tests for payment system
"""
from decimal import Decimal
from django.test import TestCase
from apps.payments.models import Payment, Refund, PaymentMethod


class TestPaymentModel(TestCase):
    """Test Payment model"""
    
    def test_create_payment(self):
        """Test creating payment"""
        payment = Payment.objects.create(
            external_id='pi_test_123',
            gateway='stripe',
            amount=Decimal('100.00'),
            currency='USD',
            customer_id='cust_123',
            payment_method='card',
            status='pending'
        )
        
        self.assertIsNotNone(payment.payment_id)
        self.assertEqual(payment.status, 'pending')
        self.assertFalse(payment.is_successful)
    
    def test_mark_succeeded(self):
        """Test marking payment as succeeded"""
        payment = Payment.objects.create(
            external_id='pi_test_123',
            gateway='stripe',
            amount=Decimal('100.00'),
            currency='USD',
            customer_id='cust_123',
            payment_method='card'
        )
        
        payment.mark_succeeded()
        
        self.assertEqual(payment.status, 'succeeded')
        self.assertTrue(payment.is_successful)
        self.assertIsNotNone(payment.completed_at)
    
    def test_mark_failed(self):
        """Test marking payment as failed"""
        payment = Payment.objects.create(
            external_id='pi_test_123',
            gateway='stripe',
            amount=Decimal('100.00'),
            currency='USD',
            customer_id='cust_123',
            payment_method='card'
        )
        
        payment.mark_failed('Card declined', 'card_declined')
        
        self.assertEqual(payment.status, 'failed')
        self.assertEqual(payment.error_message, 'Card declined')
        self.assertEqual(payment.error_code, 'card_declined')


class TestRefundModel(TestCase):
    """Test Refund model"""
    
    def test_create_refund(self):
        """Test creating refund"""
        payment = Payment.objects.create(
            external_id='pi_test_123',
            gateway='stripe',
            amount=Decimal('100.00'),
            currency='USD',
            customer_id='cust_123',
            payment_method='card',
            status='succeeded'
        )
        
        refund = Refund.objects.create(
            payment=payment,
            external_id='re_test_123',
            amount=Decimal('50.00'),
            reason='Customer request',
            status='pending'
        )
        
        self.assertIsNotNone(refund.refund_id)
        self.assertEqual(refund.amount, Decimal('50.00'))
    
    def test_mark_succeeded_updates_payment(self):
        """Test refund success updates payment status"""
        payment = Payment.objects.create(
            external_id='pi_test_123',
            gateway='stripe',
            amount=Decimal('100.00'),
            currency='USD',
            customer_id='cust_123',
            payment_method='card',
            status='succeeded'
        )
        
        refund = Refund.objects.create(
            payment=payment,
            external_id='re_test_123',
            amount=Decimal('100.00'),
            reason='Full refund',
            status='pending'
        )
        
        refund.mark_succeeded()
        
        payment.refresh_from_db()
        self.assertEqual(payment.status, 'refunded')


class TestPaymentMethodModel(TestCase):
    """Test PaymentMethod model"""
    
    def test_create_payment_method(self):
        """Test creating payment method"""
        method = PaymentMethod.objects.create(
            customer_id='cust_123',
            gateway='stripe',
            external_id='pm_test_123',
            type='card',
            last4='4242',
            brand='visa',
            exp_month=12,
            exp_year=2025
        )
        
        self.assertIsNotNone(method.method_id)
        self.assertEqual(method.last4, '4242')
    
    def test_set_as_default(self):
        """Test setting payment method as default"""
        method1 = PaymentMethod.objects.create(
            customer_id='cust_123',
            gateway='stripe',
            external_id='pm_test_1',
            type='card',
            is_default=True
        )
        
        method2 = PaymentMethod.objects.create(
            customer_id='cust_123',
            gateway='stripe',
            external_id='pm_test_2',
            type='card'
        )
        
        method2.set_as_default()
        
        method1.refresh_from_db()
        method2.refresh_from_db()
        
        self.assertFalse(method1.is_default)
        self.assertTrue(method2.is_default)
