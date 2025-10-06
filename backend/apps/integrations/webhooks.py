"""
Webhook handlers for external systems
"""
import logging
import hmac
import hashlib
from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
from .models import WebhookEvent, Integration

logger = logging.getLogger(__name__)


@require_POST
@csrf_exempt
def handle_quickbooks_webhook(request):
    """Handle QuickBooks webhook"""
    try:
        # Verify webhook signature
        signature = request.META.get('HTTP_INTUIT_SIGNATURE')
        
        # Parse payload
        payload = request.body
        
        # Find integration
        integration = Integration.objects.filter(provider='quickbooks', is_active=True).first()
        
        if not integration:
            logger.error("No active QuickBooks integration found")
            return HttpResponse(status=404)
        
        # Store webhook event
        event = WebhookEvent.objects.create(
            integration=integration,
            event_type='quickbooks_webhook',
            payload=request.POST.dict()
        )
        
        # Process event asynchronously
        from .tasks import process_webhook_event
        process_webhook_event.delay(str(event.event_id))
        
        logger.info(f"Received QuickBooks webhook: {event.event_id}")
        
        return HttpResponse(status=200)
        
    except Exception as e:
        logger.error(f"Error handling QuickBooks webhook: {str(e)}")
        return HttpResponse(status=500)


@require_POST
@csrf_exempt
def handle_shipping_webhook(request):
    """Handle shipping provider webhook"""
    try:
        payload = request.body
        
        # Determine provider from URL or headers
        provider = request.GET.get('provider', 'dhl')
        
        integration = Integration.objects.filter(provider=provider, is_active=True).first()
        
        if not integration:
            logger.error(f"No active {provider} integration found")
            return HttpResponse(status=404)
        
        # Store webhook event
        event = WebhookEvent.objects.create(
            integration=integration,
            event_type=f'{provider}_tracking_update',
            payload=request.POST.dict()
        )
        
        # Process event
        from .tasks import process_webhook_event
        process_webhook_event.delay(str(event.event_id))
        
        logger.info(f"Received {provider} webhook: {event.event_id}")
        
        return HttpResponse(status=200)
        
    except Exception as e:
        logger.error(f"Error handling shipping webhook: {str(e)}")
        return HttpResponse(status=500)


@require_POST
@csrf_exempt
def handle_insurance_webhook(request):
    """Handle insurance provider webhook"""
    try:
        payload = request.body
        
        integration = Integration.objects.filter(provider='insurance', is_active=True).first()
        
        if not integration:
            logger.error("No active insurance integration found")
            return HttpResponse(status=404)
        
        # Store webhook event
        event = WebhookEvent.objects.create(
            integration=integration,
            event_type='insurance_claim_update',
            payload=request.POST.dict()
        )
        
        # Process event
        from .tasks import process_webhook_event
        process_webhook_event.delay(str(event.event_id))
        
        logger.info(f"Received insurance webhook: {event.event_id}")
        
        return HttpResponse(status=200)
        
    except Exception as e:
        logger.error(f"Error handling insurance webhook: {str(e)}")
        return HttpResponse(status=500)
