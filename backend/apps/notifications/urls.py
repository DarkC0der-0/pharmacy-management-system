"""
Notification URLs
"""
from django.urls import path
from . import views, webhooks

urlpatterns = [
    # Sending endpoints
    path('email/send/', views.send_email, name='send-email'),
    path('sms/send/', views.send_sms, name='send-sms'),
    path('batch/', views.send_batch, name='send-batch'),
    
    # Status and history
    path('<uuid:notification_id>/status/', views.get_notification_status, name='notification-status'),
    path('history/', views.get_notification_history, name='notification-history'),
    
    # Template management
    path('templates/', views.create_template, name='create-template'),
    path('templates/list/', views.list_templates, name='list-templates'),
    path('templates/<str:template_id>/', views.update_template, name='update-template'),
    path('templates/<str:template_id>/delete/', views.delete_template, name='delete-template'),
    path('templates/<str:template_id>/preview/', views.preview_template, name='preview-template'),
    
    # Preferences
    path('preferences/<str:user_id>/', views.manage_preferences, name='manage-preferences'),
    
    # Webhooks
    path('webhooks/sendgrid/', webhooks.sendgrid_webhook, name='sendgrid-webhook'),
    path('webhooks/twilio/', webhooks.twilio_webhook, name='twilio-webhook'),
]
