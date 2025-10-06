"""
Storage app URLs
"""
from django.urls import path
from . import views

urlpatterns = [
    # Upload endpoints
    path('upload/presigned-url/', views.generate_presigned_url, name='generate-presigned-url'),
    path('upload/', views.upload_file, name='upload-file'),
    
    # File management
    path('list/', views.list_files, name='list-files'),
    path('<uuid:file_id>/', views.delete_file, name='delete-file'),
    path('<uuid:file_id>/info/', views.get_file_info, name='get-file-info'),
    path('<uuid:file_id>/restore/', views.restore_file, name='restore-file'),
    path('download/<uuid:file_id>/', views.download_file, name='download-file'),
    
    # Storage usage
    path('usage/', views.get_storage_usage, name='storage-usage'),
]
