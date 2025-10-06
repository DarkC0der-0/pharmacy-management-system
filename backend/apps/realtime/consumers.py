"""
WebSocket Consumers for Real-time Features
"""
import json
import logging
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.utils import timezone
from .models import WebSocketConnection, RealtimeEvent, UserPresence, ResourceLock

logger = logging.getLogger(__name__)


class BaseRealtimeConsumer(AsyncWebsocketConsumer):
    """
    Base consumer with common functionality
    """
    
    async def connect(self):
        """Handle WebSocket connection"""
        # Check authentication
        user = self.scope.get('user', {})
        if not user.get('is_authenticated'):
            logger.warning(f"Unauthorized WebSocket connection attempt to {self.channel_name}")
            await self.close(code=4001)
            return
        
        self.user_id = user.get('user_id')
        self.user_email = user.get('email')
        
        # Accept connection
        await self.accept()
        
        # Track connection in database
        await self.track_connection()
        
        logger.info(f"WebSocket connected: {self.user_id} to {self.channel_name}")
    
    async def disconnect(self, close_code):
        """Handle WebSocket disconnection"""
        # Remove from tracking
        await self.untrack_connection()
        
        logger.info(f"WebSocket disconnected: {self.user_id} from {self.channel_name} (code: {close_code})")
    
    async def receive(self, text_data):
        """Handle incoming WebSocket messages"""
        try:
            data = json.loads(text_data)
            message_type = data.get('type')
            
            # Update last activity
            await self.update_activity()
            
            # Handle different message types
            handler = getattr(self, f'handle_{message_type}', None)
            if handler:
                await handler(data)
            else:
                logger.warning(f"Unknown message type: {message_type}")
                await self.send_error(f"Unknown message type: {message_type}")
                
        except json.JSONDecodeError:
            logger.error("Invalid JSON received")
            await self.send_error("Invalid JSON format")
        except Exception as e:
            logger.error(f"Error processing message: {str(e)}", exc_info=True)
            await self.send_error(f"Error processing message: {str(e)}")
    
    async def send_message(self, message_type, data):
        """Send message to WebSocket client"""
        await self.send(text_data=json.dumps({
            'type': message_type,
            'data': data,
            'timestamp': timezone.now().isoformat()
        }))
    
    async def send_error(self, error_message):
        """Send error message to client"""
        await self.send(text_data=json.dumps({
            'type': 'error',
            'error': error_message,
            'timestamp': timezone.now().isoformat()
        }))
    
    @database_sync_to_async
    def track_connection(self):
        """Track connection in database"""
        WebSocketConnection.objects.create(
            user_id=self.user_id,
            channel_name=self.channel_name,
            channel_type=self.get_channel_type(),
            metadata=self.get_connection_metadata()
        )
    
    @database_sync_to_async
    def untrack_connection(self):
        """Remove connection from tracking"""
        WebSocketConnection.objects.filter(
            channel_name=self.channel_name
        ).update(is_active=False)
    
    @database_sync_to_async
    def update_activity(self):
        """Update last activity timestamp"""
        WebSocketConnection.objects.filter(
            channel_name=self.channel_name
        ).update(last_activity=timezone.now())
    
    def get_channel_type(self):
        """Override in subclasses"""
        return 'base'
    
    def get_connection_metadata(self):
        """Override in subclasses to add custom metadata"""
        return {}


class InventoryConsumer(BaseRealtimeConsumer):
    """
    Consumer for inventory updates
    Route: /ws/inventory/
    """
    
    async def connect(self):
        self.room_group_name = 'inventory_updates'
        
        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await super().connect()
        
        # Send initial connection message
        await self.send_message('connected', {
            'message': 'Connected to inventory updates',
            'room': self.room_group_name
        })
    
    async def disconnect(self, close_code):
        # Leave room group
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
        
        await super().disconnect(close_code)
    
    async def inventory_update(self, event):
        """
        Handle inventory update broadcast
        Message format: {
            "type": "inventory_update",
            "product_id": "...",
            "stock_level": 50,
            "change": -5,
            "timestamp": "..."
        }
        """
        # Log event
        await self.log_event('inventory_update', event)
        
        # Send to WebSocket
        await self.send_message('inventory_update', {
            'product_id': event['product_id'],
            'stock_level': event['stock_level'],
            'change': event['change'],
            'updated_by': event.get('updated_by'),
            'timestamp': event.get('timestamp', timezone.now().isoformat())
        })
    
    async def handle_subscribe(self, data):
        """Handle subscription to specific products"""
        product_ids = data.get('product_ids', [])
        logger.info(f"User {self.user_id} subscribed to products: {product_ids}")
        
        await self.send_message('subscribed', {
            'product_ids': product_ids,
            'message': f'Subscribed to {len(product_ids)} products'
        })
    
    def get_channel_type(self):
        return 'inventory'
    
    @database_sync_to_async
    def log_event(self, event_type, event_data):
        """Log event to database"""
        RealtimeEvent.log_event(
            event_type=event_type,
            channel=self.room_group_name,
            payload=event_data,
            user_id=self.user_id
        )


class POSConsumer(BaseRealtimeConsumer):
    """
    Consumer for POS transaction updates
    Route: /ws/pos/
    """
    
    async def connect(self):
        self.room_group_name = 'pos_transactions'
        
        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await super().connect()
        
        await self.send_message('connected', {
            'message': 'Connected to POS updates',
            'room': self.room_group_name
        })
    
    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
        
        await super().disconnect(close_code)
    
    async def new_sale(self, event):
        """
        Handle new sale broadcast
        Message format: {
            "type": "new_sale",
            "sale_id": "...",
            "amount": 150.00,
            "items_count": 3,
            "cashier": "...",
            "timestamp": "..."
        }
        """
        await self.log_event('new_sale', event)
        
        await self.send_message('new_sale', {
            'sale_id': event['sale_id'],
            'amount': event['amount'],
            'items_count': event['items_count'],
            'cashier': event.get('cashier'),
            'payment_method': event.get('payment_method'),
            'timestamp': event.get('timestamp', timezone.now().isoformat())
        })
    
    async def sale_updated(self, event):
        """Handle sale update broadcast"""
        await self.send_message('sale_updated', {
            'sale_id': event['sale_id'],
            'status': event.get('status'),
            'timestamp': event.get('timestamp', timezone.now().isoformat())
        })
    
    def get_channel_type(self):
        return 'pos'
    
    @database_sync_to_async
    def log_event(self, event_type, event_data):
        RealtimeEvent.log_event(
            event_type=event_type,
            channel=self.room_group_name,
            payload=event_data,
            user_id=self.user_id
        )


class NotificationConsumer(BaseRealtimeConsumer):
    """
    Consumer for user-specific notifications
    Route: /ws/notifications/{user_id}/
    """
    
    async def connect(self):
        # Get user_id from URL route
        self.target_user_id = self.scope['url_route']['kwargs']['user_id']
        
        # Verify user can only connect to their own notifications
        if self.scope.get('user', {}).get('user_id') != self.target_user_id:
            logger.warning(f"User {self.user_id} attempted to access notifications for {self.target_user_id}")
            await self.close(code=4003)
            return
        
        self.room_group_name = f'notifications_{self.target_user_id}'
        
        # Join user-specific room
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await super().connect()
        
        await self.send_message('connected', {
            'message': 'Connected to notifications',
            'user_id': self.target_user_id
        })
    
    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
        
        await super().disconnect(close_code)
    
    async def notification(self, event):
        """
        Handle notification broadcast
        Message format: {
            "type": "notification",
            "id": "...",
            "title": "...",
            "message": "...",
            "priority": "high",
            "timestamp": "..."
        }
        """
        await self.log_event('notification', event)
        
        await self.send_message('notification', {
            'id': event['id'],
            'title': event['title'],
            'message': event['message'],
            'priority': event.get('priority', 'medium'),
            'category': event.get('category'),
            'action_url': event.get('action_url'),
            'timestamp': event.get('timestamp', timezone.now().isoformat())
        })
    
    async def handle_mark_read(self, data):
        """Handle marking notification as read"""
        notification_id = data.get('notification_id')
        logger.info(f"User {self.user_id} marked notification {notification_id} as read")
        
        await self.send_message('marked_read', {
            'notification_id': notification_id,
            'success': True
        })
    
    def get_channel_type(self):
        return 'notification'
    
    def get_connection_metadata(self):
        return {'target_user_id': self.target_user_id}
    
    @database_sync_to_async
    def log_event(self, event_type, event_data):
        RealtimeEvent.log_event(
            event_type=event_type,
            channel=self.room_group_name,
            payload=event_data,
            user_id=self.user_id
        )


class AlertConsumer(BaseRealtimeConsumer):
    """
    Consumer for system-wide alerts
    Route: /ws/alerts/
    """
    
    async def connect(self):
        self.room_group_name = 'system_alerts'
        
        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await super().connect()
        
        await self.send_message('connected', {
            'message': 'Connected to system alerts',
            'room': self.room_group_name
        })
    
    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
        
        await super().disconnect(close_code)
    
    async def system_alert(self, event):
        """
        Handle system alert broadcast
        Message format: {
            "type": "system_alert",
            "severity": "warning",
            "message": "...",
            "timestamp": "..."
        }
        """
        await self.log_event('system_alert', event)
        
        await self.send_message('system_alert', {
            'severity': event['severity'],
            'message': event['message'],
            'category': event.get('category'),
            'action_required': event.get('action_required', False),
            'timestamp': event.get('timestamp', timezone.now().isoformat())
        })
    
    def get_channel_type(self):
        return 'alert'
    
    @database_sync_to_async
    def log_event(self, event_type, event_data):
        RealtimeEvent.log_event(
            event_type=event_type,
            channel=self.room_group_name,
            payload=event_data,
            user_id=self.user_id
        )


class CollaborationConsumer(BaseRealtimeConsumer):
    """
    Consumer for collaborative editing
    Route: /ws/collaborate/{resource_type}/{resource_id}/
    """
    
    async def connect(self):
        # Get resource info from URL route
        self.resource_type = self.scope['url_route']['kwargs']['resource_type']
        self.resource_id = self.scope['url_route']['kwargs']['resource_id']
        self.room_group_name = f'collab_{self.resource_type}_{self.resource_id}'
        
        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await super().connect()
        
        # Set user presence
        await self.set_presence('online')
        
        # Broadcast user joined
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'user_joined',
                'user_id': self.user_id,
                'user_email': self.user_email,
                'timestamp': timezone.now().isoformat()
            }
        )
        
        # Send active users list
        active_users = await self.get_active_users()
        await self.send_message('connected', {
            'message': 'Connected to collaboration session',
            'resource_type': self.resource_type,
            'resource_id': self.resource_id,
            'active_users': active_users
        })
    
    async def disconnect(self, close_code):
        # Set user offline
        await self.set_presence('offline')
        
        # Broadcast user left
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'user_left',
                'user_id': self.user_id,
                'timestamp': timezone.now().isoformat()
            }
        )
        
        # Release any locks held by this user
        await self.release_locks()
        
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
        
        await super().disconnect(close_code)
    
    async def user_joined(self, event):
        """Handle user joined broadcast"""
        if event['user_id'] != self.user_id:
            await self.send_message('user_joined', {
                'user_id': event['user_id'],
                'user_email': event.get('user_email'),
                'timestamp': event['timestamp']
            })
    
    async def user_left(self, event):
        """Handle user left broadcast"""
        if event['user_id'] != self.user_id:
            await self.send_message('user_left', {
                'user_id': event['user_id'],
                'timestamp': event['timestamp']
            })
    
    async def content_change(self, event):
        """Handle content change broadcast"""
        if event.get('user_id') != self.user_id:
            await self.send_message('content_change', {
                'user_id': event['user_id'],
                'changes': event['changes'],
                'version': event.get('version'),
                'timestamp': event['timestamp']
            })
    
    async def cursor_position(self, event):
        """Handle cursor position broadcast"""
        if event.get('user_id') != self.user_id:
            await self.send_message('cursor_position', {
                'user_id': event['user_id'],
                'position': event['position'],
                'timestamp': event['timestamp']
            })
    
    async def lock_acquired(self, event):
        """Handle lock acquired broadcast"""
        await self.send_message('lock_acquired', {
            'user_id': event['user_id'],
            'section': event.get('section'),
            'timestamp': event['timestamp']
        })
    
    async def lock_released(self, event):
        """Handle lock released broadcast"""
        await self.send_message('lock_released', {
            'user_id': event['user_id'],
            'section': event.get('section'),
            'timestamp': event['timestamp']
        })
    
    async def handle_change(self, data):
        """Handle content change from client"""
        # Broadcast change to other users
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'content_change',
                'user_id': self.user_id,
                'changes': data.get('changes'),
                'version': data.get('version'),
                'timestamp': timezone.now().isoformat()
            }
        )
        
        # Log event
        await self.log_event('content_change', data)
    
    async def handle_cursor(self, data):
        """Handle cursor position update"""
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'cursor_position',
                'user_id': self.user_id,
                'position': data.get('position'),
                'timestamp': timezone.now().isoformat()
            }
        )
    
    async def handle_lock(self, data):
        """Handle lock request"""
        section = data.get('section')
        lock, acquired = await self.acquire_lock(section)
        
        if acquired:
            # Broadcast lock acquired
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'lock_acquired',
                    'user_id': self.user_id,
                    'section': section,
                    'timestamp': timezone.now().isoformat()
                }
            )
            
            await self.send_message('lock_success', {
                'section': section,
                'expires_at': lock.expires_at.isoformat() if lock else None
            })
        else:
            await self.send_message('lock_failed', {
                'section': section,
                'locked_by': lock.user_id if lock else None,
                'message': 'Section is already locked by another user'
            })
    
    async def handle_unlock(self, data):
        """Handle unlock request"""
        section = data.get('section')
        released = await self.release_lock(section)
        
        if released:
            # Broadcast lock released
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'lock_released',
                    'user_id': self.user_id,
                    'section': section,
                    'timestamp': timezone.now().isoformat()
                }
            )
            
            await self.send_message('unlock_success', {
                'section': section
            })
    
    def get_channel_type(self):
        return 'collaboration'
    
    def get_connection_metadata(self):
        return {
            'resource_type': self.resource_type,
            'resource_id': self.resource_id
        }
    
    @database_sync_to_async
    def set_presence(self, status):
        """Set user presence"""
        if status == 'online':
            UserPresence.set_online(
                self.user_id,
                current_page=f'{self.resource_type}/{self.resource_id}'
            )
        else:
            UserPresence.set_offline(self.user_id)
    
    @database_sync_to_async
    def get_active_users(self):
        """Get list of active users in this session"""
        connections = WebSocketConnection.get_active_connections(
            channel_type='collaboration'
        ).filter(
            metadata__resource_type=self.resource_type,
            metadata__resource_id=self.resource_id
        )
        
        return [
            {
                'user_id': conn.user_id,
                'connected_at': conn.connected_at.isoformat()
            }
            for conn in connections
        ]
    
    @database_sync_to_async
    def acquire_lock(self, section):
        """Acquire lock on a section"""
        return ResourceLock.acquire_lock(
            resource_type=f'{self.resource_type}_{section}',
            resource_id=self.resource_id,
            user_id=self.user_id,
            duration_minutes=15
        )
    
    @database_sync_to_async
    def release_lock(self, section):
        """Release lock on a section"""
        return ResourceLock.release_lock(
            resource_type=f'{self.resource_type}_{section}',
            resource_id=self.resource_id,
            user_id=self.user_id
        )
    
    @database_sync_to_async
    def release_locks(self):
        """Release all locks held by this user for this resource"""
        ResourceLock.objects.filter(
            resource_id=self.resource_id,
            user_id=self.user_id,
            is_active=True
        ).update(is_active=False)
    
    @database_sync_to_async
    def log_event(self, event_type, event_data):
        RealtimeEvent.log_event(
            event_type=event_type,
            channel=self.room_group_name,
            payload=event_data,
            user_id=self.user_id
        )
