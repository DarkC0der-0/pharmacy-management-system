"""
WebSocket URL routing
"""
from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    # Inventory updates
    re_path(r'ws/inventory/$', consumers.InventoryConsumer.as_asgi()),
    
    # POS transactions
    re_path(r'ws/pos/$', consumers.POSConsumer.as_asgi()),
    
    # User-specific notifications
    re_path(r'ws/notifications/(?P<user_id>[^/]+)/$', consumers.NotificationConsumer.as_asgi()),
    
    # System alerts
    re_path(r'ws/alerts/$', consumers.AlertConsumer.as_asgi()),
    
    # Collaborative editing
    re_path(
        r'ws/collaborate/(?P<resource_type>[^/]+)/(?P<resource_id>[^/]+)/$',
        consumers.CollaborationConsumer.as_asgi()
    ),
]
