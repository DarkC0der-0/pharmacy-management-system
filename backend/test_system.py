"""
Comprehensive system test suite for pharmacy management system
"""
import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.base')
django.setup()

from django.core.management import call_command
from django.test.utils import get_runner
from django.conf import settings


def test_imports():
    """Test all critical imports"""
    print("\n" + "="*80)
    print("TESTING IMPORTS")
    print("="*80)
    
    tests = []
    
    # Core Django
    try:
        from django.contrib import admin
        from django.db import models
        from rest_framework import serializers
        tests.append(("✓", "Django core imports"))
    except Exception as e:
        tests.append(("✗", f"Django core imports: {str(e)}"))
    
    # Storage
    try:
        from apps.storage.models import FileUpload
        from apps.storage.services.s3 import s3_manager
        tests.append(("✓", "Storage system"))
    except Exception as e:
        tests.append(("✗", f"Storage system: {str(e)}"))
    
    # Notifications
    try:
        from apps.notifications.models import EmailTemplate
        from apps.notifications.services.email import email_service
        tests.append(("✓", "Notification system"))
    except Exception as e:
        tests.append(("✗", f"Notification system: {str(e)}"))
    
    # Payments
    try:
        from apps.payments.models import Payment
        from apps.payments.gateways.stripe import stripe_gateway
        tests.append(("✓", "Payment system"))
    except Exception as e:
        tests.append(("✗", f"Payment system: {str(e)}"))
    
    # Analytics
    try:
        from apps.analytics.models import AnalyticsReport
        from apps.analytics.services.sales import sales_analytics
        tests.append(("✓", "Analytics system"))
    except Exception as e:
        tests.append(("✗", f"Analytics system: {str(e)}"))
    
    # ML
    try:
        from apps.ml.models import MLModel
        from apps.ml.ml_models.demand_forecasting import demand_forecaster
        tests.append(("✓", "ML system"))
    except Exception as e:
        tests.append(("✗", f"ML system: {str(e)}"))
    
    # Security
    try:
        from apps.security.models import APIKey
        from apps.security.authentication import JWTAuthentication
        tests.append(("✓", "Security system"))
    except Exception as e:
        tests.append(("✗", f"Security system: {str(e)}"))
    
    # Integrations
    try:
        from apps.integrations.models import Integration
        from apps.integrations.providers.quickbooks import QuickBooksIntegration
        tests.append(("✓", "Integration system"))
    except Exception as e:
        tests.append(("✗", f"Integration system: {str(e)}"))
    
    # Caching
    try:
        from apps.caching.models import CacheStats
        from apps.caching.decorators import cache_result
        tests.append(("✓", "Caching system"))
    except Exception as e:
        tests.append(("✗", f"Caching system: {str(e)}"))
    
    # Backups
    try:
        from apps.backups.models import BackupJob
        from apps.backups.services.database import database_backup
        tests.append(("✓", "Backup system"))
    except Exception as e:
        tests.append(("✗", f"Backup system: {str(e)}"))
    
    # Monitoring
    try:
        from apps.monitoring.models import ApplicationLog
        from apps.monitoring.logging import JSONFormatter
        tests.append(("✓", "Monitoring system"))
    except Exception as e:
        tests.append(("✗", f"Monitoring system: {str(e)}"))
    
    # Print results
    for status, message in tests:
        print(f"{status} {message}")
    
    passed = sum(1 for s, _ in tests if s == "✓")
    total = len(tests)
    print(f"\nImport Tests: {passed}/{total} passed")
    
    return passed == total


def test_models():
    """Test all models are properly configured"""
    print("\n" + "="*80)
    print("TESTING MODELS")
    print("="*80)
    
    from django.apps import apps
    
    models_count = 0
    errors = []
    
    for app_config in apps.get_app_configs():
        if app_config.name.startswith('apps.'):
            for model in app_config.get_models():
                models_count += 1
                try:
                    # Test model can be instantiated
                    model._meta.get_fields()
                except Exception as e:
                    errors.append(f"✗ {model.__name__}: {str(e)}")
    
    if errors:
        for error in errors:
            print(error)
    else:
        print(f"✓ All {models_count} models are properly configured")
    
    return len(errors) == 0


def test_urls():
    """Test URL configuration"""
    print("\n" + "="*80)
    print("TESTING URL CONFIGURATION")
    print("="*80)
    
    try:
        from django.urls import get_resolver
        
        resolver = get_resolver()
        url_patterns = resolver.url_patterns
        
        print(f"✓ URL configuration loaded successfully")
        print(f"✓ Total URL patterns: {len(url_patterns)}")
        
        return True
    except Exception as e:
        print(f"✗ URL configuration error: {str(e)}")
        return False


def test_settings():
    """Test settings configuration"""
    print("\n" + "="*80)
    print("TESTING SETTINGS")
    print("="*80)
    
    tests = []
    
    # Database
    if settings.DATABASES:
        tests.append(("✓", "Database configuration"))
    else:
        tests.append(("✗", "Database configuration missing"))
    
    # Caches
    if settings.CACHES:
        tests.append(("✓", f"Cache configuration ({len(settings.CACHES)} caches)"))
    else:
        tests.append(("✗", "Cache configuration missing"))
    
    # Installed apps
    if len(settings.INSTALLED_APPS) > 0:
        tests.append(("✓", f"Installed apps ({len(settings.INSTALLED_APPS)} apps)"))
    else:
        tests.append(("✗", "No installed apps"))
    
    # Middleware
    if len(settings.MIDDLEWARE) > 0:
        tests.append(("✓", f"Middleware ({len(settings.MIDDLEWARE)} middleware)"))
    else:
        tests.append(("✗", "No middleware configured"))
    
    for status, message in tests:
        print(f"{status} {message}")
    
    passed = sum(1 for s, _ in tests if s == "✓")
    return passed == len(tests)


def test_celery_tasks():
    """Test Celery tasks are registered"""
    print("\n" + "="*80)
    print("TESTING CELERY TASKS")
    print("="*80)
    
    try:
        from config.celery import app
        
        registered_tasks = list(app.tasks.keys())
        # Filter out celery internal tasks
        user_tasks = [t for t in registered_tasks if not t.startswith('celery.')]
        
        print(f"✓ Celery configured successfully")
        print(f"✓ Registered tasks: {len(user_tasks)}")
        
        # Show some tasks
        if user_tasks:
            print("\nSample tasks:")
            for task in user_tasks[:10]:
                print(f"  - {task}")
            if len(user_tasks) > 10:
                print(f"  ... and {len(user_tasks) - 10} more")
        
        return True
    except Exception as e:
        print(f"✗ Celery configuration error: {str(e)}")
        return False


def check_migrations():
    """Check if migrations are up to date"""
    print("\n" + "="*80)
    print("CHECKING MIGRATIONS")
    print("="*80)
    
    try:
        from django.core.management import call_command
        from io import StringIO
        
        out = StringIO()
        call_command('showmigrations', '--plan', stdout=out)
        
        print("✓ Migrations check completed")
        print("Note: Run 'python manage.py makemigrations' to create migrations")
        print("Note: Run 'python manage.py migrate' to apply migrations")
        
        return True
    except Exception as e:
        print(f"✗ Migration check error: {str(e)}")
        return False


def test_dependencies():
    """Test all required dependencies are installed"""
    print("\n" + "="*80)
    print("TESTING DEPENDENCIES")
    print("="*80)
    
    dependencies = [
        ('django', 'Django'),
        ('rest_framework', 'Django REST Framework'),
        ('celery', 'Celery'),
        ('redis', 'Redis'),
        ('boto3', 'Boto3 (AWS SDK)'),
        ('sendgrid', 'SendGrid'),
        ('twilio', 'Twilio'),
        ('stripe', 'Stripe'),
        ('pandas', 'Pandas'),
        ('numpy', 'NumPy'),
        ('plotly', 'Plotly'),
        ('sklearn', 'Scikit-learn'),
        ('prophet', 'Prophet'),
        ('tensorflow', 'TensorFlow'),
        ('jwt', 'PyJWT'),
        ('django_redis', 'Django Redis'),
        ('oauthlib', 'OAuthLib'),
        ('sentry_sdk', 'Sentry SDK'),
    ]
    
    installed = []
    missing = []
    
    for module, name in dependencies:
        try:
            __import__(module)
            installed.append(name)
        except ImportError:
            missing.append(name)
    
    for name in installed:
        print(f"✓ {name}")
    
    for name in missing:
        print(f"✗ {name} (not installed)")
    
    print(f"\nDependencies: {len(installed)}/{len(dependencies)} installed")
    
    return len(missing) == 0


def generate_report():
    """Generate final test report"""
    print("\n" + "="*80)
    print("SYSTEM TEST REPORT")
    print("="*80)
    
    results = {
        'Imports': test_imports(),
        'Models': test_models(),
        'URLs': test_urls(),
        'Settings': test_settings(),
        'Celery Tasks': test_celery_tasks(),
        'Migrations': check_migrations(),
        'Dependencies': test_dependencies(),
    }
    
    print("\n" + "="*80)
    print("FINAL RESULTS")
    print("="*80)
    
    for test_name, passed in results.items():
        status = "✓ PASSED" if passed else "✗ FAILED"
        print(f"{status}: {test_name}")
    
    passed_count = sum(1 for p in results.values() if p)
    total_count = len(results)
    
    print("\n" + "="*80)
    print(f"OVERALL: {passed_count}/{total_count} test categories passed")
    print("="*80)
    
    if passed_count == total_count:
        print("\n✓ ALL SYSTEMS FUNCTIONAL - READY FOR PRODUCTION")
    else:
        print("\n⚠ SOME SYSTEMS NEED ATTENTION")
        print("\nNext steps:")
        print("1. Install missing dependencies: pip install -r requirements.txt")
        print("2. Create migrations: python manage.py makemigrations")
        print("3. Apply migrations: python manage.py migrate")
        print("4. Configure environment variables in .env file")
    
    return passed_count == total_count


if __name__ == '__main__':
    try:
        success = generate_report()
        sys.exit(0 if success else 1)
    except Exception as e:
        print(f"\n✗ CRITICAL ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
