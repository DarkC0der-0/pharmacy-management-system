"""
Webhook handlers for Stripe and Paystack
"""
import logging
import json
import stripe
import hashlib
import hmac
from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
from django.conf import settings
from .models import Payment, Refund

logger = logging.getLogger(__name__)


@require_POST
@csrf_exempt
def stripe_webhook(request):
    """
    Handle Stripe webhook events
    
    POST /api/payments/webhooks/stripe/
    """
    payload = request.body
    sig_header = request.META.get('HTTP_STRIPE_SIGNATURE')
    
    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )
    except ValueError:
        logger.error("Invalid Stripe webhook payload")
        return HttpResponse(status=400)
    except stripe.error.SignatureVerificationError:
        logger.error("Invalid Stripe webhook signature")
        return HttpResponse(status=400)
    
    # Handle events
    event_type = event['type']
    data = event['data']['object']
    
    logger.info(f"Received Stripe webhook: {event_type}")
    
    try:
        if event_type == 'payment_intent.succeeded':
            handle_payment_succeeded(data, 'stripe')
        
        elif event_type == 'payment_intent.payment_failed':
            handle_payment_failed(data, 'stripe')
        
        elif event_type == 'charge.refunded':
            handle_refund_processed(data, 'stripe')
        
        elif event_type == 'payment_method.attached':
            logger.info(f"Payment method attached: {data['id']}")
        
        return HttpResponse(status=200)
        
    except Exception as e:
        logger.error(f"Error processing Stripe webhook: {str(e)}", exc_info=True)
        return HttpResponse(status=500)


@require_POST
@csrf_exempt
def paystack_webhook(request):
    """
    Handle Paystack webhook events
    
    POST /api/payments/webhooks/paystack/
    """
    payload = request.body
    
    # Verify signature
    signature = request.META.get('HTTP_X_PAYSTACK_SIGNATURE')
    computed_signature = hmac.new(
        settings.PAYSTACK_SECRET_KEY.encode('utf-8'),
        payload,
        hashlib.sha512
    ).hexdigest()
    
    if signature != computed_signature:
        logger.error("Invalid Paystack webhook signature")
        return HttpResponse(status=400)
    
    try:
        data = json.loads(payload)
        event_type = data['event']
        event_data = data['data']
        
        logger.info(f"Received Paystack webhook: {event_type}")
        
        if event_type == 'charge.success':
            handle_payment_succeeded(event_data, 'paystack')
        
        elif event_type == 'charge.failed':
            handle_payment_failed(event_data, 'paystack')
        
        elif event_type == 'refund.processed':
            handle_refund_processed(event_data, 'paystack')
        
        return HttpResponse(status=200)
        
    except Exception as e:
        logger.error(f"Error processing Paystack webhook: {str(e)}", exc_info=True)
        return HttpResponse(status=500)


def handle_payment_succeeded(data, gateway):
    """Handle successful payment"""
    try:
        if gateway == 'stripe':
            external_id = data['id']
        else:  # paystack
            external_id = data['reference']
        
        payment = Payment.objects.get(external_id=external_id)
        payment.mark_succeeded()
        
        # Send callback if configured
        if payment.callback_url:
            send_payment_callback(payment)
        
        logger.info(f"Payment succeeded: {payment.payment_id}")
        
    except Payment.DoesNotExist:
        logger.warning(f"Payment not found for external_id: {external_id}")


def handle_payment_failed(data, gateway):
    """Handle failed payment"""
    try:
        if gateway == 'stripe':
            external_id = data['id']
            error_message = data.get('last_payment_error', {}).get('message', 'Payment failed')
        else:  # paystack
            external_id = data['reference']
            error_message = data.get('gateway_response', 'Payment failed')
        
        payment = Payment.objects.get(external_id=external_id)
        payment.mark_failed(error_message)
        
        # Send callback
        if payment.callback_url:
            send_payment_callback(payment)
        
        logger.info(f"Payment failed: {payment.payment_id}")
        
    except Payment.DoesNotExist:
        logger.warning(f"Payment not found for external_id: {external_id}")


def handle_refund_processed(data, gateway):
    """Handle refund processed"""
    try:
        if gateway == 'stripe':
            refund_id = data['id']
        else:  # paystack
            refund_id = str(data['id'])
        
        refund = Refund.objects.get(external_id=refund_id)
        refund.mark_succeeded()
        
        logger.info(f"Refund processed: {refund.refund_id}")
        
    except Refund.DoesNotExist:
        logger.warning(f"Refund not found for external_id: {refund_id}")


def send_payment_callback(payment):
    """Send callback to Next.js"""
    import requests
    
    try:
        data = {
            'payment_id': str(payment.payment_id),
            'status': payment.status,
            'amount': float(payment.amount),
            'currency': payment.currency,
            'metadata': payment.metadata
        }
        
        response = requests.post(
            payment.callback_url,
            json=data,
            timeout=10
        )
        
        response.raise_for_status()
        
        logger.info(f"Sent payment callback for {payment.payment_id}")
        
    except Exception as e:
        logger.error(f"Error sending payment callback: {str(e)}", exc_info=True)
