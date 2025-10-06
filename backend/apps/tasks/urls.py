"""
Background tasks URLs
"""
from django.urls import path
from . import views

urlpatterns = [
    # Job enqueueing endpoints
    path('email/', views.enqueue_email, name='enqueue-email'),
    path('sms/', views.enqueue_sms, name='enqueue-sms'),
    path('report/', views.enqueue_report, name='enqueue-report'),
    path('export/', views.enqueue_export, name='enqueue-export'),
    path('ml/forecast/', views.enqueue_ml_forecast, name='enqueue-ml-forecast'),
    
    # Job management endpoints
    path('', views.list_jobs, name='list-jobs'),
    path('<uuid:job_id>/', views.get_job_status, name='get-job-status'),
    path('<uuid:job_id>/cancel/', views.cancel_job, name='cancel-job'),
]
