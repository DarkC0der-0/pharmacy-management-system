"""
REST API endpoints for file storage
"""
import logging
import uuid
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from django.utils import timezone
from apps.core.utils import format_error_response, format_success_response
from .models import FileUpload, FileAccessLog
from .serializers import FileUploadSerializer
from .services.s3 import s3_manager
from .validators import file_validator
from .image_processor import image_processor

logger = logging.getLogger(__name__)


@api_view(['POST'])
def generate_presigned_url(request):
    """
    Generate pre-signed URL for file upload
    
    POST /api/storage/upload/presigned-url/
    
    Body:
    {
        "file_name": "prescription.pdf",
        "file_type": "application/pdf",
        "bucket": "prescriptions",
        "expires_in": 3600
    }
    """
    try:
        file_name = request.data.get('file_name')
        file_type = request.data.get('file_type')
        bucket = request.data.get('bucket')
        expires_in = request.data.get('expires_in', 3600)
        
        if not all([file_name, file_type, bucket]):
            return Response(
                format_error_response('file_name, file_type, and bucket are required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Generate unique key
        file_id = uuid.uuid4()
        timestamp = timezone.now().strftime('%Y/%m/%d')
        key = f"{bucket}/{timestamp}/{file_id}/{file_name}"
        
        # Generate presigned URL
        result = s3_manager.generate_presigned_url(
            bucket_type=bucket,
            key=key,
            expires_in=expires_in,
            content_type=file_type
        )
        
        # Create file upload record
        file_upload = FileUpload.objects.create(
            file_id=file_id,
            file_name=file_name,
            file_type=file_type,
            file_size=0,  # Will be updated after upload
            bucket=bucket,
            s3_key=key,
            s3_url=result.get('upload_url', ''),
            uploaded_by=request.user_id if hasattr(request, 'user_id') else 'anonymous'
        )
        
        logger.info(f"Presigned URL generated: {file_id}")
        
        return Response(
            format_success_response(
                {
                    'file_id': str(file_id),
                    'upload_url': result['upload_url'],
                    'key': key,
                    'bucket': result['bucket'],
                    'expires_at': result['expires_at'],
                    'expires_in': result['expires_in']
                },
                'Presigned URL generated successfully'
            )
        )
        
    except Exception as e:
        logger.error(f"Error generating presigned URL: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to generate presigned URL', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
def upload_file(request):
    """
    Upload file directly to S3
    
    POST /api/storage/upload/
    
    Body: multipart/form-data
    - file: File to upload
    - bucket: Bucket type
    - metadata: Optional JSON metadata
    """
    try:
        file = request.FILES.get('file')
        bucket = request.data.get('bucket')
        metadata = request.data.get('metadata', {})
        
        if not file or not bucket:
            return Response(
                format_error_response('file and bucket are required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validate file
        file_validator.validate_file(file, bucket)
        
        # Generate unique key
        file_id = uuid.uuid4()
        timestamp = timezone.now().strftime('%Y/%m/%d')
        file_extension = file.name.split('.')[-1] if '.' in file.name else ''
        key = f"{bucket}/{timestamp}/{file_id}/{file.name}"
        
        # Check if image and should be optimized
        is_image = file.content_type.startswith('image/')
        
        if is_image and bucket == 'products':
            # Optimize image
            base_key = f"{bucket}/{timestamp}/{file_id}/{file.name.rsplit('.', 1)[0]}"
            optimization_result = image_processor.optimize_image(file, bucket, base_key)
            
            # Use optimized image
            s3_url = optimization_result['optimized']['s3_url']
            cdn_url = optimization_result['optimized'].get('cdn_url')
            key = optimization_result['optimized']['key']
            thumbnail_url = optimization_result['thumbnail']['cdn_url'] or optimization_result['thumbnail']['s3_url']
        else:
            # Upload file as-is
            upload_result = s3_manager.upload_file(
                file,
                bucket,
                key,
                metadata=metadata,
                content_type=file.content_type
            )
            
            s3_url = upload_result['s3_url']
            cdn_url = upload_result.get('cdn_url')
            thumbnail_url = None
        
        # Create file upload record
        file_upload = FileUpload.objects.create(
            file_id=file_id,
            file_name=file.name,
            file_type=file.content_type,
            file_size=file.size,
            bucket=bucket,
            s3_key=key,
            s3_url=s3_url,
            cdn_url=cdn_url,
            uploaded_by=request.user_id if hasattr(request, 'user_id') else 'anonymous',
            metadata=metadata
        )
        
        # Log access
        FileAccessLog.log_access(
            file=file_upload,
            action='upload',
            user_id=request.user_id if hasattr(request, 'user_id') else 'anonymous',
            ip_address=request.META.get('REMOTE_ADDR'),
            user_agent=request.META.get('HTTP_USER_AGENT')
        )
        
        logger.info(f"File uploaded: {file_id}")
        
        return Response(
            format_success_response(
                {
                    'file_id': str(file_id),
                    'file_name': file.name,
                    'file_url': s3_url,
                    'cdn_url': cdn_url,
                    'thumbnail_url': thumbnail_url,
                    'file_size': file.size,
                    'bucket': bucket
                },
                'File uploaded successfully'
            ),
            status=status.HTTP_201_CREATED
        )
        
    except Exception as e:
        logger.error(f"Error uploading file: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to upload file', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def download_file(request, file_id):
    """
    Generate download URL for file
    
    GET /api/storage/download/{file_id}/
    
    Query params:
    - expires_in: URL expiration time in seconds (default: 3600)
    """
    try:
        file_upload = get_object_or_404(FileUpload, file_id=file_id, is_deleted=False)
        
        expires_in = int(request.query_params.get('expires_in', 3600))
        
        # Generate download URL
        result = s3_manager.generate_download_url(
            bucket_type=file_upload.bucket,
            key=file_upload.s3_key,
            expires_in=expires_in,
            filename=file_upload.file_name
        )
        
        # Increment download count
        file_upload.increment_download_count()
        
        # Log access
        FileAccessLog.log_access(
            file=file_upload,
            action='download',
            user_id=request.user_id if hasattr(request, 'user_id') else 'anonymous',
            ip_address=request.META.get('REMOTE_ADDR'),
            user_agent=request.META.get('HTTP_USER_AGENT')
        )
        
        logger.info(f"Download URL generated: {file_id}")
        
        return Response(
            format_success_response(
                {
                    'file_id': str(file_id),
                    'file_name': file_upload.file_name,
                    'download_url': result['download_url'],
                    'expires_at': result['expires_at'],
                    'expires_in': result['expires_in']
                },
                'Download URL generated successfully'
            )
        )
        
    except Exception as e:
        logger.error(f"Error generating download URL: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to generate download URL', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['DELETE'])
def delete_file(request, file_id):
    """
    Soft delete file
    
    DELETE /api/storage/{file_id}/
    """
    try:
        file_upload = get_object_or_404(FileUpload, file_id=file_id, is_deleted=False)
        
        # Soft delete
        file_upload.soft_delete(
            deleted_by=request.user_id if hasattr(request, 'user_id') else 'anonymous'
        )
        
        # Log access
        FileAccessLog.log_access(
            file=file_upload,
            action='delete',
            user_id=request.user_id if hasattr(request, 'user_id') else 'anonymous',
            ip_address=request.META.get('REMOTE_ADDR'),
            user_agent=request.META.get('HTTP_USER_AGENT')
        )
        
        logger.info(f"File soft deleted: {file_id}")
        
        return Response(
            format_success_response(
                {
                    'file_id': str(file_id),
                    'deleted': True,
                    'recovery_period_days': 30
                },
                'File deleted successfully (can be restored within 30 days)'
            )
        )
        
    except Exception as e:
        logger.error(f"Error deleting file: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to delete file', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def restore_file(request, file_id):
    """
    Restore soft-deleted file
    
    POST /api/storage/{file_id}/restore/
    """
    try:
        file_upload = get_object_or_404(FileUpload, file_id=file_id, is_deleted=True)
        
        # Check if within recovery period (30 days)
        if file_upload.deleted_at:
            days_deleted = (timezone.now() - file_upload.deleted_at).days
            if days_deleted > 30:
                return Response(
                    format_error_response('File cannot be restored (recovery period expired)'),
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        # Restore file
        file_upload.restore()
        
        # Log access
        FileAccessLog.log_access(
            file=file_upload,
            action='restore',
            user_id=request.user_id if hasattr(request, 'user_id') else 'anonymous',
            ip_address=request.META.get('REMOTE_ADDR'),
            user_agent=request.META.get('HTTP_USER_AGENT')
        )
        
        logger.info(f"File restored: {file_id}")
        
        return Response(
            format_success_response(
                {
                    'file_id': str(file_id),
                    'restored': True
                },
                'File restored successfully'
            )
        )
        
    except Exception as e:
        logger.error(f"Error restoring file: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to restore file', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def list_files(request):
    """
    List files with filters
    
    GET /api/storage/list/
    
    Query params:
    - bucket: Filter by bucket
    - prefix: S3 key prefix
    - limit: Number of results (default: 50)
    - include_deleted: Include deleted files (default: false)
    """
    try:
        bucket = request.query_params.get('bucket')
        prefix = request.query_params.get('prefix', '')
        limit = min(int(request.query_params.get('limit', 50)), 200)
        include_deleted = request.query_params.get('include_deleted', 'false').lower() == 'true'
        
        # Query database
        queryset = FileUpload.objects.all()
        
        if bucket:
            queryset = queryset.filter(bucket=bucket)
        
        if not include_deleted:
            queryset = queryset.filter(is_deleted=False)
        
        if prefix:
            queryset = queryset.filter(s3_key__startswith=prefix)
        
        queryset = queryset[:limit]
        
        serializer = FileUploadSerializer(queryset, many=True)
        
        return Response(
            format_success_response(
                {
                    'files': serializer.data,
                    'count': len(serializer.data)
                },
                f'Found {len(serializer.data)} files'
            )
        )
        
    except Exception as e:
        logger.error(f"Error listing files: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to list files', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_file_info(request, file_id):
    """
    Get file information
    
    GET /api/storage/{file_id}/info/
    """
    try:
        file_upload = get_object_or_404(FileUpload, file_id=file_id)
        
        serializer = FileUploadSerializer(file_upload)
        
        return Response(
            format_success_response(serializer.data, 'File information retrieved')
        )
        
    except Exception as e:
        logger.error(f"Error getting file info: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to get file info', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_storage_usage(request):
    """
    Get storage usage statistics
    
    GET /api/storage/usage/
    
    Query params:
    - bucket: Filter by bucket (optional)
    """
    try:
        bucket = request.query_params.get('bucket')
        
        usage = FileUpload.get_storage_usage(bucket=bucket)
        
        # Get usage by bucket
        usage_by_bucket = {}
        for bucket_choice in FileUpload.BUCKET_CHOICES:
            bucket_type = bucket_choice[0]
            bucket_usage = FileUpload.get_storage_usage(bucket=bucket_type)
            usage_by_bucket[bucket_type] = bucket_usage
        
        return Response(
            format_success_response(
                {
                    'total': usage,
                    'by_bucket': usage_by_bucket
                },
                'Storage usage retrieved'
            )
        )
        
    except Exception as e:
        logger.error(f"Error getting storage usage: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to get storage usage', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
