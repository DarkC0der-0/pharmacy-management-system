"""
Celery tasks for payments
"""
import logging
from celery import shared_task
from django.utils import timezone
from datetime import date, timedelta
from .models import Payment, PaymentReconciliation

logger = logging.getLogger(__name__)


@shared_task(bind=True, queue='normal', max_retries=3)
def process_payment_async(self, payment_id):
    """
    Process payment asynchronously
    
    Args:
        payment_id: Payment ID
    """
    try:
        from .gateways.stripe import stripe_gateway
        from .gateways.paystack import paystack_gateway
        
        payment = Payment.objects.get(payment_id=payment_id)
        
        if payment.gateway == 'stripe':
            result = stripe_gateway.confirm_payment(payment.external_id)
        elif payment.gateway == 'paystack':
            result = paystack_gateway.verify_transaction(payment.external_id)
        
        if result['status'] in ['succeeded', 'success']:
            payment.mark_succeeded()
        
        logger.info(f"Processed payment async: {payment_id}")
        
    except Payment.DoesNotExist:
        logger.error(f"Payment {payment_id} not found")
    except Exception as exc:
        logger.error(f"Error processing payment: {str(exc)}", exc_info=True)
        raise self.retry(exc=exc, countdown=60 * (2 ** self.retries))


@shared_task(queue='low')
def daily_reconciliation():
    """
    Daily payment reconciliation
    """
    try:
        yesterday = date.today() - timedelta(days=1)
        
        for gateway in ['stripe', 'paystack']:
            reconciliation, created = PaymentReconciliation.objects.get_or_create(
                date=yesterday,
                gateway=gateway
            )
            
            reconciliation.calculate_totals()
            reconciliation.status = 'completed'
            reconciliation.completed_at = timezone.now()
            reconciliation.save()
            
            logger.info(f"Completed reconciliation for {gateway} on {yesterday}")
        
        return {'date': str(yesterday), 'status': 'completed'}
        
    except Exception as e:
        logger.error(f"Error in daily reconciliation: {str(e)}", exc_info=True)
        raise


@shared_task(bind=True, queue='normal', max_retries=3)
def retry_failed_payment(self, payment_id):
    """
    Retry failed payment
    
    Args:
        payment_id: Payment ID
    """
    try:
        payment = Payment.objects.get(payment_id=payment_id, status='failed')
        
        # Reset status
        payment.status = 'pending'
        payment.error_message = None
        payment.error_code = None
        payment.save()
        
        # Process again
        process_payment_async.delay(str(payment_id))
        
        logger.info(f"Retrying failed payment: {payment_id}")
        
    except Payment.DoesNotExist:
        logger.error(f"Payment {payment_id} not found")
    except Exception as exc:
        logger.error(f"Error retrying payment: {str(exc)}", exc_info=True)
        raise


@shared_task(queue='low')
def cleanup_old_payments():
    """
    Archive old completed payments
    """
    try:
        cutoff = timezone.now() - timedelta(days=365)
        
        count = Payment.objects.filter(
            created_at__lt=cutoff,
            status__in=['succeeded', 'failed', 'canceled']
        ).update(metadata={'archived': True})
        
        logger.info(f"Archived {count} old payments")
        
        return {'archived': count}
        
    except Exception as e:
        logger.error(f"Error cleaning up payments: {str(e)}", exc_info=True)
        raise
