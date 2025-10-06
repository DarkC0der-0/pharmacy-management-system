"""
Payment URLs
"""
from django.urls import path
from . import views, webhooks

urlpatterns = [
    # Payment operations
    path('create/', views.create_payment, name='create-payment'),
    path('confirm/', views.confirm_payment, name='confirm-payment'),
    path('refund/', views.create_refund, name='create-refund'),
    path('<uuid:payment_id>/', views.get_payment, name='get-payment'),
    path('history/', views.get_payment_history, name='payment-history'),
    
    # Payment methods
    path('methods/save/', views.save_payment_method, name='save-payment-method'),
    path('methods/', views.list_payment_methods, name='list-payment-methods'),
    path('methods/<uuid:method_id>/', views.delete_payment_method, name='delete-payment-method'),
    
    # Webhooks
    path('webhooks/stripe/', webhooks.stripe_webhook, name='stripe-webhook'),
    path('webhooks/paystack/', webhooks.paystack_webhook, name='paystack-webhook'),
]
