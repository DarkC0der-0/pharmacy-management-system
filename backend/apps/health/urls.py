"""
Health check URLs
"""
from django.urls import path
from . import views

urlpatterns = [
    path('', views.health_check, name='health-check'),
    path('detailed/', views.detailed_health_check, name='detailed-health-check'),
    path('ready/', views.readiness_check, name='readiness-check'),
    path('live/', views.liveness_check, name='liveness-check'),
]
