"""
REST API endpoints to trigger WebSocket broadcasts
These endpoints are called by Next.js to broadcast events to WebSocket clients
"""
import logging
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
from apps.core.utils import format_error_response, format_success_response
from .models import RealtimeEvent

logger = logging.getLogger(__name__)
channel_layer = get_channel_layer()


@api_view(['POST'])
def broadcast_inventory_update(request):
    """
    Broadcast inventory update to all connected clients
    
    POST /api/realtime/inventory/broadcast/
    
    Body:
    {
        "product_id": "prod_123",
        "stock_level": 50,
        "change": -5,
        "updated_by": "user_456"
    }
    """
    try:
        product_id = request.data.get('product_id')
        stock_level = request.data.get('stock_level')
        change = request.data.get('change')
        updated_by = request.data.get('updated_by')
        
        if not all([product_id, stock_level is not None]):
            return Response(
                format_error_response('product_id and stock_level are required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Prepare message
        message = {
            'type': 'inventory_update',
            'product_id': product_id,
            'stock_level': stock_level,
            'change': change or 0,
            'updated_by': updated_by,
            'timestamp': timezone.now().isoformat()
        }
        
        # Broadcast to inventory group
        async_to_sync(channel_layer.group_send)(
            'inventory_updates',
            message
        )
        
        # Log event
        RealtimeEvent.log_event(
            event_type='inventory_update',
            channel='inventory_updates',
            payload=message,
            user_id=updated_by
        )
        
        logger.info(f"Broadcasted inventory update for product {product_id}")
        
        return Response(
            format_success_response(
                {'broadcasted': True, 'product_id': product_id},
                'Inventory update broadcasted successfully'
            )
        )
        
    except Exception as e:
        logger.error(f"Error broadcasting inventory update: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to broadcast inventory update', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def broadcast_pos_transaction(request):
    """
    Broadcast POS transaction to all connected clients
    
    POST /api/realtime/pos/broadcast/
    
    Body:
    {
        "sale_id": "sale_789",
        "amount": 150.00,
        "items_count": 3,
        "cashier": "user_123",
        "payment_method": "cash"
    }
    """
    try:
        sale_id = request.data.get('sale_id')
        amount = request.data.get('amount')
        items_count = request.data.get('items_count')
        cashier = request.data.get('cashier')
        payment_method = request.data.get('payment_method')
        
        if not all([sale_id, amount is not None]):
            return Response(
                format_error_response('sale_id and amount are required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Prepare message
        message = {
            'type': 'new_sale',
            'sale_id': sale_id,
            'amount': float(amount),
            'items_count': items_count or 0,
            'cashier': cashier,
            'payment_method': payment_method,
            'timestamp': timezone.now().isoformat()
        }
        
        # Broadcast to POS group
        async_to_sync(channel_layer.group_send)(
            'pos_transactions',
            message
        )
        
        # Log event
        RealtimeEvent.log_event(
            event_type='new_sale',
            channel='pos_transactions',
            payload=message,
            user_id=cashier
        )
        
        logger.info(f"Broadcasted POS transaction {sale_id}")
        
        return Response(
            format_success_response(
                {'broadcasted': True, 'sale_id': sale_id},
                'POS transaction broadcasted successfully'
            )
        )
        
    except Exception as e:
        logger.error(f"Error broadcasting POS transaction: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to broadcast POS transaction', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def send_notification(request):
    """
    Send notification to specific user
    
    POST /api/realtime/notify/
    
    Body:
    {
        "user_id": "user_123",
        "title": "Low Stock Alert",
        "message": "Product XYZ is running low",
        "priority": "high",
        "category": "inventory",
        "action_url": "/inventory/product/123"
    }
    """
    try:
        user_id = request.data.get('user_id')
        title = request.data.get('title')
        message_text = request.data.get('message')
        priority = request.data.get('priority', 'medium')
        category = request.data.get('category')
        action_url = request.data.get('action_url')
        
        if not all([user_id, title, message_text]):
            return Response(
                format_error_response('user_id, title, and message are required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Generate notification ID
        import uuid
        notification_id = str(uuid.uuid4())
        
        # Prepare message
        message = {
            'type': 'notification',
            'id': notification_id,
            'title': title,
            'message': message_text,
            'priority': priority,
            'category': category,
            'action_url': action_url,
            'timestamp': timezone.now().isoformat()
        }
        
        # Send to user-specific group
        group_name = f'notifications_{user_id}'
        async_to_sync(channel_layer.group_send)(
            group_name,
            message
        )
        
        # Log event
        RealtimeEvent.log_event(
            event_type='notification',
            channel=group_name,
            payload=message,
            user_id=user_id
        )
        
        logger.info(f"Sent notification to user {user_id}")
        
        return Response(
            format_success_response(
                {'sent': True, 'notification_id': notification_id, 'user_id': user_id},
                'Notification sent successfully'
            )
        )
        
    except Exception as e:
        logger.error(f"Error sending notification: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to send notification', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def broadcast_alert(request):
    """
    Broadcast system-wide alert
    
    POST /api/realtime/alert/
    
    Body:
    {
        "severity": "warning",
        "message": "System maintenance in 10 minutes",
        "category": "system",
        "action_required": false
    }
    """
    try:
        severity = request.data.get('severity', 'info')
        message_text = request.data.get('message')
        category = request.data.get('category')
        action_required = request.data.get('action_required', False)
        
        if not message_text:
            return Response(
                format_error_response('message is required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate severity
        valid_severities = ['info', 'warning', 'error', 'critical']
        if severity not in valid_severities:
            return Response(
                format_error_response(f'severity must be one of: {", ".join(valid_severities)}'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Prepare message
        message = {
            'type': 'system_alert',
            'severity': severity,
            'message': message_text,
            'category': category,
            'action_required': action_required,
            'timestamp': timezone.now().isoformat()
        }
        
        # Broadcast to alerts group
        async_to_sync(channel_layer.group_send)(
            'system_alerts',
            message
        )
        
        # Log event
        RealtimeEvent.log_event(
            event_type='system_alert',
            channel='system_alerts',
            payload=message,
            user_id=request.user_id if hasattr(request, 'user_id') else None
        )
        
        logger.info(f"Broadcasted system alert: {severity} - {message_text}")
        
        return Response(
            format_success_response(
                {'broadcasted': True, 'severity': severity},
                'Alert broadcasted successfully'
            )
        )
        
    except Exception as e:
        logger.error(f"Error broadcasting alert: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to broadcast alert', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_active_connections(request):
    """
    Get list of active WebSocket connections
    
    GET /api/realtime/connections/
    
    Query params:
    - channel_type: Filter by channel type (inventory, pos, notification, alert, collaboration)
    - user_id: Filter by user ID
    """
    try:
        from .models import WebSocketConnection
        
        channel_type = request.query_params.get('channel_type')
        user_id = request.query_params.get('user_id')
        
        connections = WebSocketConnection.get_active_connections(
            channel_type=channel_type,
            user_id=user_id
        )
        
        data = [
            {
                'connection_id': str(conn.connection_id),
                'user_id': conn.user_id,
                'channel_type': conn.channel_type,
                'connected_at': conn.connected_at.isoformat(),
                'last_activity': conn.last_activity.isoformat(),
                'metadata': conn.metadata
            }
            for conn in connections[:100]  # Limit to 100
        ]
        
        return Response(
            format_success_response(
                {'connections': data, 'count': len(data)},
                f'Found {len(data)} active connections'
            )
        )
        
    except Exception as e:
        logger.error(f"Error getting active connections: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to get active connections', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_recent_events(request):
    """
    Get recent real-time events
    
    GET /api/realtime/events/
    
    Query params:
    - event_type: Filter by event type
    - channel: Filter by channel
    - limit: Number of events to return (default: 50, max: 200)
    """
    try:
        from .models import RealtimeEvent
        
        event_type = request.query_params.get('event_type')
        channel = request.query_params.get('channel')
        limit = min(int(request.query_params.get('limit', 50)), 200)
        
        events = RealtimeEvent.get_recent_events(
            event_type=event_type,
            channel=channel,
            limit=limit
        )
        
        data = [
            {
                'event_id': str(event.event_id),
                'event_type': event.event_type,
                'channel': event.channel,
                'payload': event.payload,
                'user_id': event.user_id,
                'created_at': event.created_at.isoformat(),
                'processed': event.processed
            }
            for event in events
        ]
        
        return Response(
            format_success_response(
                {'events': data, 'count': len(data)},
                f'Found {len(data)} recent events'
            )
        )
        
    except Exception as e:
        logger.error(f"Error getting recent events: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to get recent events', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def disconnect_user(request):
    """
    Disconnect a specific user from WebSocket
    
    POST /api/realtime/disconnect/
    
    Body:
    {
        "user_id": "user_123",
        "channel_type": "inventory"  # optional
    }
    """
    try:
        from .models import WebSocketConnection
        
        user_id = request.data.get('user_id')
        channel_type = request.data.get('channel_type')
        
        if not user_id:
            return Response(
                format_error_response('user_id is required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get connections to disconnect
        connections = WebSocketConnection.get_active_connections(
            channel_type=channel_type,
            user_id=user_id
        )
        
        disconnected_count = 0
        for conn in connections:
            # Send disconnect message to channel
            async_to_sync(channel_layer.send)(
                conn.channel_name,
                {
                    'type': 'websocket.close',
                    'code': 4000
                }
            )
            
            # Mark as inactive
            conn.is_active = False
            conn.save()
            disconnected_count += 1
        
        logger.info(f"Disconnected {disconnected_count} connections for user {user_id}")
        
        return Response(
            format_success_response(
                {'disconnected': disconnected_count, 'user_id': user_id},
                f'Disconnected {disconnected_count} connections'
            )
        )
        
    except Exception as e:
        logger.error(f"Error disconnecting user: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to disconnect user', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
