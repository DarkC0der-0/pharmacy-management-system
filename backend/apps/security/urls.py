"""
Security URLs
"""
from django.urls import path
from . import views

urlpatterns = [
    # API Key management
    path('auth/keys/generate/', views.generate_api_key_view, name='generate-api-key'),
    path('auth/keys/<uuid:key_id>/revoke/', views.revoke_api_key, name='revoke-api-key'),
    path('auth/keys/', views.list_api_keys, name='list-api-keys'),
    path('auth/usage/', views.get_api_usage, name='api-usage'),
    
    # IP management
    path('whitelist/', views.add_to_whitelist, name='add-whitelist'),
    path('whitelist/<str:ip>/', views.remove_from_whitelist, name='remove-whitelist'),
    path('blacklist/', views.add_to_blacklist, name='add-blacklist'),
    
    # Security events
    path('events/', views.list_security_events, name='security-events'),
]
