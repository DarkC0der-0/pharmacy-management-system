"""
Integration URLs
"""
from django.urls import path
from . import views, webhooks

urlpatterns = [
    # Integration management
    path('connect/', views.connect_integration, name='connect-integration'),
    path('sync/', views.sync_integration, name='sync-integration'),
    path('status/', views.get_integration_status, name='integration-status'),
    path('<uuid:integration_id>/disconnect/', views.disconnect_integration, name='disconnect-integration'),
    path('<uuid:integration_id>/logs/', views.get_integration_logs, name='integration-logs'),
    
    # Webhooks
    path('webhook/quickbooks/', webhooks.handle_quickbooks_webhook, name='quickbooks-webhook'),
    path('webhook/shipping/', webhooks.handle_shipping_webhook, name='shipping-webhook'),
    path('webhook/insurance/', webhooks.handle_insurance_webhook, name='insurance-webhook'),
]
