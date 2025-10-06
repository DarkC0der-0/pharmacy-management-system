"""
Stripe payment gateway integration
"""
import logging
import stripe
from django.conf import settings
from decimal import Decimal

logger = logging.getLogger(__name__)


class StripeGateway:
    """
    Stripe payment gateway
    """
    
    def __init__(self):
        stripe.api_key = settings.STRIPE_SECRET_KEY
        self.publishable_key = settings.STRIPE_PUBLISHABLE_KEY
    
    def create_payment_intent(self, amount, currency, customer_id, metadata, payment_method_id=None):
        """
        Create Stripe PaymentIntent
        
        Args:
            amount: Amount in smallest currency unit (cents)
            currency: Currency code (USD, EUR, etc.)
            customer_id: Customer ID
            metadata: Additional metadata
            payment_method_id: Optional payment method ID
            
        Returns:
            dict with payment_intent details
        """
        try:
            # Convert amount to cents
            amount_cents = int(Decimal(str(amount)) * 100)
            
            params = {
                'amount': amount_cents,
                'currency': currency.lower(),
                'metadata': metadata,
                'automatic_payment_methods': {
                    'enabled': True,
                },
            }
            
            # Add customer if exists
            if customer_id:
                params['customer'] = customer_id
            
            # Add payment method if provided
            if payment_method_id:
                params['payment_method'] = payment_method_id
                params['confirm'] = True
            
            payment_intent = stripe.PaymentIntent.create(**params)
            
            logger.info(f"Created Stripe PaymentIntent: {payment_intent.id}")
            
            return {
                'id': payment_intent.id,
                'client_secret': payment_intent.client_secret,
                'status': payment_intent.status,
                'amount': amount,
                'currency': currency
            }
            
        except stripe.error.StripeError as e:
            logger.error(f"Stripe error creating payment intent: {str(e)}", exc_info=True)
            raise
    
    def confirm_payment(self, payment_intent_id):
        """
        Confirm payment intent
        
        Args:
            payment_intent_id: PaymentIntent ID
            
        Returns:
            dict with payment status
        """
        try:
            payment_intent = stripe.PaymentIntent.retrieve(payment_intent_id)
            
            if payment_intent.status == 'requires_confirmation':
                payment_intent = stripe.PaymentIntent.confirm(payment_intent_id)
            
            logger.info(f"Confirmed Stripe payment: {payment_intent_id}")
            
            return {
                'id': payment_intent.id,
                'status': payment_intent.status,
                'amount': payment_intent.amount / 100,
                'currency': payment_intent.currency.upper(),
                'payment_method': payment_intent.payment_method,
                'receipt_url': payment_intent.charges.data[0].receipt_url if payment_intent.charges.data else None
            }
            
        except stripe.error.StripeError as e:
            logger.error(f"Stripe error confirming payment: {str(e)}", exc_info=True)
            raise
    
    def get_payment_intent(self, payment_intent_id):
        """
        Retrieve payment intent details
        
        Args:
            payment_intent_id: PaymentIntent ID
            
        Returns:
            dict with payment details
        """
        try:
            payment_intent = stripe.PaymentIntent.retrieve(payment_intent_id)
            
            return {
                'id': payment_intent.id,
                'status': payment_intent.status,
                'amount': payment_intent.amount / 100,
                'currency': payment_intent.currency.upper(),
                'payment_method': payment_intent.payment_method,
                'customer': payment_intent.customer
            }
            
        except stripe.error.StripeError as e:
            logger.error(f"Stripe error retrieving payment: {str(e)}", exc_info=True)
            raise
    
    def create_refund(self, payment_intent_id, amount=None, reason=None):
        """
        Create refund
        
        Args:
            payment_intent_id: PaymentIntent ID
            amount: Refund amount (None for full refund)
            reason: Refund reason
            
        Returns:
            dict with refund details
        """
        try:
            params = {
                'payment_intent': payment_intent_id,
            }
            
            if amount:
                params['amount'] = int(Decimal(str(amount)) * 100)
            
            if reason:
                params['reason'] = reason
            
            refund = stripe.Refund.create(**params)
            
            logger.info(f"Created Stripe refund: {refund.id}")
            
            return {
                'id': refund.id,
                'status': refund.status,
                'amount': refund.amount / 100,
                'currency': refund.currency.upper(),
                'reason': refund.reason
            }
            
        except stripe.error.StripeError as e:
            logger.error(f"Stripe error creating refund: {str(e)}", exc_info=True)
            raise
    
    def save_payment_method(self, customer_id, payment_method_id):
        """
        Attach payment method to customer
        
        Args:
            customer_id: Stripe customer ID
            payment_method_id: Payment method ID
            
        Returns:
            dict with payment method details
        """
        try:
            payment_method = stripe.PaymentMethod.attach(
                payment_method_id,
                customer=customer_id
            )
            
            logger.info(f"Attached payment method {payment_method_id} to customer {customer_id}")
            
            return {
                'id': payment_method.id,
                'type': payment_method.type,
                'card': {
                    'brand': payment_method.card.brand,
                    'last4': payment_method.card.last4,
                    'exp_month': payment_method.card.exp_month,
                    'exp_year': payment_method.card.exp_year
                } if payment_method.type == 'card' else None
            }
            
        except stripe.error.StripeError as e:
            logger.error(f"Stripe error saving payment method: {str(e)}", exc_info=True)
            raise
    
    def get_payment_methods(self, customer_id):
        """
        List customer payment methods
        
        Args:
            customer_id: Stripe customer ID
            
        Returns:
            list of payment methods
        """
        try:
            payment_methods = stripe.PaymentMethod.list(
                customer=customer_id,
                type='card'
            )
            
            return [
                {
                    'id': pm.id,
                    'type': pm.type,
                    'card': {
                        'brand': pm.card.brand,
                        'last4': pm.card.last4,
                        'exp_month': pm.card.exp_month,
                        'exp_year': pm.card.exp_year
                    } if pm.type == 'card' else None
                }
                for pm in payment_methods.data
            ]
            
        except stripe.error.StripeError as e:
            logger.error(f"Stripe error listing payment methods: {str(e)}", exc_info=True)
            raise
    
    def detach_payment_method(self, payment_method_id):
        """
        Detach payment method from customer
        
        Args:
            payment_method_id: Payment method ID
            
        Returns:
            bool success status
        """
        try:
            stripe.PaymentMethod.detach(payment_method_id)
            
            logger.info(f"Detached payment method: {payment_method_id}")
            
            return True
            
        except stripe.error.StripeError as e:
            logger.error(f"Stripe error detaching payment method: {str(e)}", exc_info=True)
            raise
    
    def create_customer(self, email, name, metadata=None):
        """
        Create Stripe customer
        
        Args:
            email: Customer email
            name: Customer name
            metadata: Additional metadata
            
        Returns:
            dict with customer details
        """
        try:
            customer = stripe.Customer.create(
                email=email,
                name=name,
                metadata=metadata or {}
            )
            
            logger.info(f"Created Stripe customer: {customer.id}")
            
            return {
                'id': customer.id,
                'email': customer.email,
                'name': customer.name
            }
            
        except stripe.error.StripeError as e:
            logger.error(f"Stripe error creating customer: {str(e)}", exc_info=True)
            raise
    
    def cancel_payment_intent(self, payment_intent_id):
        """
        Cancel payment intent
        
        Args:
            payment_intent_id: PaymentIntent ID
            
        Returns:
            bool success status
        """
        try:
            payment_intent = stripe.PaymentIntent.cancel(payment_intent_id)
            
            logger.info(f"Canceled Stripe payment intent: {payment_intent_id}")
            
            return payment_intent.status == 'canceled'
            
        except stripe.error.StripeError as e:
            logger.error(f"Stripe error canceling payment: {str(e)}", exc_info=True)
            raise


# Singleton instance
stripe_gateway = StripeGateway()
