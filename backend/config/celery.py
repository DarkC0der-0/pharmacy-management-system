"""
Celery configuration for background tasks
"""
import os
from celery import Celery
from celery.schedules import crontab
from decouple import config

# Set the default Django settings module
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')

app = Celery('pharmacy_backend')

# Using a string here means the worker doesn't have to serialize
# the configuration object to child processes.
app.config_from_object('django.conf:settings', namespace='CELERY')

# Load task modules from all registered Django apps.
app.autodiscover_tasks()

# Celery configuration
app.conf.update(
    broker_url=config('CELERY_BROKER_URL', default='redis://localhost:6379/1'),
    result_backend=config('CELERY_RESULT_BACKEND', default='redis://localhost:6379/2'),
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='UTC',
    enable_utc=True,
    task_track_started=True,
    task_time_limit=30 * 60,  # 30 minutes
    task_soft_time_limit=25 * 60,  # 25 minutes
    task_acks_late=True,
    task_reject_on_worker_lost=True,
    worker_prefetch_multiplier=1,
    worker_max_tasks_per_child=1000,
)

# Configure task routes to different queues
app.conf.task_routes = {
    'apps.tasks.notifications.*': {'queue': 'high_priority'},
    'apps.tasks.reports.*': {'queue': 'normal'},
    'apps.tasks.exports.*': {'queue': 'normal'},
    'apps.tasks.ml.*': {'queue': 'ml'},
    'apps.tasks.sync.*': {'queue': 'low'},
}

# Celery Beat schedule for periodic tasks
app.conf.beat_schedule = {
    'daily-stock-check': {
        'task': 'apps.tasks.sync.check_stock_levels',
        'schedule': crontab(hour=8, minute=0),
        'options': {'queue': 'low'}
    },
    'weekly-demand-forecast': {
        'task': 'apps.tasks.ml.run_weekly_forecast',
        'schedule': crontab(day_of_week=0, hour=0, minute=0),
        'options': {'queue': 'ml'}
    },
    'hourly-inventory-sync': {
        'task': 'apps.tasks.sync.sync_inventory_with_external',
        'schedule': crontab(minute=0),
        'options': {'queue': 'low'}
    },
    'daily-cleanup-old-jobs': {
        'task': 'apps.tasks.sync.cleanup_old_jobs',
        'schedule': crontab(hour=2, minute=0),
        'options': {'queue': 'low'}
    },
}


@app.task(bind=True, ignore_result=True)
def debug_task(self):
    print(f'Request: {self.request!r}')
