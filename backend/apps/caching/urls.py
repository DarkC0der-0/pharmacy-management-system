"""
Cache URLs
"""
from django.urls import path
from . import views

urlpatterns = [
    path('warm/', views.warm_cache, name='warm-cache'),
    path('clear/', views.clear_cache, name='clear-cache'),
    path('stats/', views.get_cache_statistics, name='cache-stats'),
    path('invalidate/', views.invalidate_cache, name='invalidate-cache'),
]
