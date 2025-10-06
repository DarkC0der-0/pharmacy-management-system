"""
Integration API views
Endpoints for Next.js to communicate with Django
"""
import json
import logging
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.views.decorators.csrf import csrf_exempt
from apps.core.utils import verify_webhook_signature, format_error_response, format_success_response

logger = logging.getLogger(__name__)


@api_view(['POST'])
@csrf_exempt
def trigger_event(request):
    """
    Receive events from Next.js
    
    POST /api/integration/trigger-event/
    
    Body:
    {
        "event": "inventory.updated",
        "data": {...},
        "metadata": {...}
    }
    """
    try:
        event_type = request.data.get('event')
        event_data = request.data.get('data', {})
        metadata = request.data.get('metadata', {})
        
        if not event_type:
            return Response(
                format_error_response('Event type is required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        logger.info(f"Received event from Next.js: {event_type}")
        logger.debug(f"Event data: {event_data}")
        
        # Process event based on type
        result = process_event(event_type, event_data, metadata)
        
        return Response(
            format_success_response(result, f"Event {event_type} processed successfully")
        )
        
    except Exception as e:
        logger.error(f"Error processing event: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to process event', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@csrf_exempt
def webhook_receiver(request):
    """
    Generic webhook receiver from Next.js
    
    POST /api/integration/webhook/
    
    Validates webhook signature and processes payload
    """
    try:
        # Get signature from header
        signature = request.headers.get('X-Webhook-Signature', '')
        
        # Verify signature
        if signature:
            payload = request.body.decode('utf-8')
            if not verify_webhook_signature(payload, signature):
                logger.warning("Invalid webhook signature")
                return Response(
                    format_error_response('Invalid webhook signature'),
                    status=status.HTTP_401_UNAUTHORIZED
                )
        
        # Process webhook data
        webhook_type = request.data.get('type')
        webhook_data = request.data.get('data', {})
        
        logger.info(f"Received webhook: {webhook_type}")
        
        # Handle different webhook types
        if webhook_type == 'sale.created':
            handle_sale_created(webhook_data)
        elif webhook_type == 'inventory.low':
            handle_low_inventory(webhook_data)
        elif webhook_type == 'prescription.approved':
            handle_prescription_approved(webhook_data)
        else:
            logger.warning(f"Unknown webhook type: {webhook_type}")
        
        return Response(
            format_success_response({'received': True}, 'Webhook processed')
        )
        
    except Exception as e:
        logger.error(f"Error processing webhook: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to process webhook', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


def process_event(event_type: str, data: dict, metadata: dict) -> dict:
    """
    Process different event types
    
    Args:
        event_type: Type of event
        data: Event data
        metadata: Event metadata
        
    Returns:
        Processing result
    """
    # Example event processing
    if event_type == 'inventory.updated':
        return handle_inventory_updated(data)
    elif event_type == 'sale.completed':
        return handle_sale_completed(data)
    elif event_type == 'test':
        return {'message': 'Test event received', 'data': data}
    else:
        logger.warning(f"Unhandled event type: {event_type}")
        return {'message': f'Event {event_type} received but not processed'}


def handle_inventory_updated(data: dict) -> dict:
    """Handle inventory update event"""
    product_id = data.get('product_id')
    stock_level = data.get('stock_level')
    
    logger.info(f"Inventory updated: Product {product_id}, Stock: {stock_level}")
    
    # Here you could:
    # - Trigger ML predictions
    # - Send notifications if stock is low
    # - Update analytics
    
    return {
        'processed': True,
        'product_id': product_id,
        'stock_level': stock_level
    }


def handle_sale_completed(data: dict) -> dict:
    """Handle sale completion event"""
    sale_id = data.get('sale_id')
    amount = data.get('amount')
    
    logger.info(f"Sale completed: {sale_id}, Amount: {amount}")
    
    # Here you could:
    # - Update analytics
    # - Trigger customer recommendations
    # - Send receipts
    
    return {
        'processed': True,
        'sale_id': sale_id
    }


def handle_sale_created(data: dict):
    """Handle sale created webhook"""
    logger.info(f"New sale created: {data.get('sale_id')}")
    # Process sale creation


def handle_low_inventory(data: dict):
    """Handle low inventory webhook"""
    logger.warning(f"Low inventory alert: {data.get('product_id')}")
    # Send notifications, create purchase orders, etc.


def handle_prescription_approved(data: dict):
    """Handle prescription approval webhook"""
    logger.info(f"Prescription approved: {data.get('prescription_id')}")
    # Notify customer, prepare medication, etc.
