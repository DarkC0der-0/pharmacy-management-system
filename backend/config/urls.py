"""
URL Configuration for pharmacy management system
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse

def root_view(request):
    """Root endpoint"""
    return JsonResponse({
        'message': 'Pharmacy Management System API',
        'version': '1.0.0',
        'status': 'operational',
        'endpoints': {
            'admin': '/admin/',
            'health': '/api/health/',
            'storage': '/api/storage/',
            'notifications': '/api/notifications/',
            'payments': '/api/payments/',
            'analytics': '/api/analytics/',
            'security': '/api/security/',
            'integrations': '/api/integrations/',
            'cache': '/api/cache/',
        }
    })

urlpatterns = [
    path('', root_view, name='root'),
    path('admin/', admin.site.urls),
    path('api/health/', include('apps.health.urls')),
    path('api/integration/', include('apps.integration.urls')),
    path('api/realtime/', include('apps.realtime.urls')),
    path('api/jobs/', include('apps.tasks.urls')),
    path('api/storage/', include('apps.storage.urls')),
    path('api/notifications/', include('apps.notifications.urls')),
    path('api/payments/', include('apps.payments.urls')),
    path('api/analytics/', include('apps.analytics.urls')),
    path('api/security/', include('apps.security.urls')),
    path('api/integrations/', include('apps.integrations.urls')),
    path('api/cache/', include('apps.caching.urls')),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
