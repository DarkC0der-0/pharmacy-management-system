"""
Integration app URLs
"""
from django.urls import path
from . import views

urlpatterns = [
    path('trigger-event/', views.trigger_event, name='trigger-event'),
    path('webhook/', views.webhook_receiver, name='webhook-receiver'),
]
