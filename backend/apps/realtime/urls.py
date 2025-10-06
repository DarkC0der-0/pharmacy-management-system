"""
Real-time app URLs
"""
from django.urls import path
from . import views

urlpatterns = [
    # Broadcast endpoints
    path('inventory/broadcast/', views.broadcast_inventory_update, name='broadcast-inventory'),
    path('pos/broadcast/', views.broadcast_pos_transaction, name='broadcast-pos'),
    path('notify/', views.send_notification, name='send-notification'),
    path('alert/', views.broadcast_alert, name='broadcast-alert'),
    
    # Management endpoints
    path('connections/', views.get_active_connections, name='active-connections'),
    path('events/', views.get_recent_events, name='recent-events'),
    path('disconnect/', views.disconnect_user, name='disconnect-user'),
]
