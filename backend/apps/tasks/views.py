"""
REST API endpoints for background job management
"""
import logging
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from apps.core.utils import format_error_response, format_success_response
from .models import BackgroundJob
from .serializers import BackgroundJobSerializer
from . import notifications, reports, exports, ml

logger = logging.getLogger(__name__)


@api_view(['POST'])
def enqueue_email(request):
    """
    Enqueue email sending job
    
    POST /api/jobs/email/
    
    Body:
    {
        "to": "user@example.com",
        "template": "adherence_reminder",
        "data": {...},
        "callback_url": "http://localhost:3000/api/webhooks/django"
    }
    """
    try:
        to = request.data.get('to')
        template = request.data.get('template')
        data = request.data.get('data', {})
        callback_url = request.data.get('callback_url')
        
        if not all([to, template]):
            return Response(
                format_error_response('to and template are required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create job
        job = BackgroundJob.create_job(
            job_type='email',
            parameters={'to': to, 'template': template, 'data': data},
            created_by=request.user_id if hasattr(request, 'user_id') else 'anonymous',
            queue='high_priority',
            callback_url=callback_url
        )
        
        # Enqueue task
        task = notifications.send_email_task.delay(
            str(job.job_id), to, template, data, callback_url
        )
        
        job.celery_task_id = task.id
        job.save()
        
        logger.info(f"Email job enqueued: {job.job_id}")
        
        return Response(
            format_success_response(
                {
                    'job_id': str(job.job_id),
                    'status': job.status,
                    'message': 'Email queued for sending'
                },
                'Email job created successfully'
            ),
            status=status.HTTP_201_CREATED
        )
        
    except Exception as e:
        logger.error(f"Error enqueueing email: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to enqueue email', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def enqueue_sms(request):
    """
    Enqueue SMS sending job
    
    POST /api/jobs/sms/
    
    Body:
    {
        "phone": "+1234567890",
        "message": "Your prescription is ready",
        "callback_url": "..."
    }
    """
    try:
        phone = request.data.get('phone')
        message = request.data.get('message')
        callback_url = request.data.get('callback_url')
        
        if not all([phone, message]):
            return Response(
                format_error_response('phone and message are required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        job = BackgroundJob.create_job(
            job_type='sms',
            parameters={'phone': phone, 'message': message},
            created_by=request.user_id if hasattr(request, 'user_id') else 'anonymous',
            queue='high_priority',
            callback_url=callback_url
        )
        
        task = notifications.send_sms_task.delay(
            str(job.job_id), phone, message, callback_url
        )
        
        job.celery_task_id = task.id
        job.save()
        
        logger.info(f"SMS job enqueued: {job.job_id}")
        
        return Response(
            format_success_response(
                {
                    'job_id': str(job.job_id),
                    'status': job.status,
                    'message': 'SMS queued for sending'
                },
                'SMS job created successfully'
            ),
            status=status.HTTP_201_CREATED
        )
        
    except Exception as e:
        logger.error(f"Error enqueueing SMS: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to enqueue SMS', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def enqueue_report(request):
    """
    Enqueue report generation job
    
    POST /api/jobs/report/
    
    Body:
    {
        "report_type": "sales",
        "date_range": {"start_date": "2024-01-01", "end_date": "2024-01-31"},
        "format": "pdf",
        "callback_url": "..."
    }
    """
    try:
        report_type = request.data.get('report_type')
        date_range = request.data.get('date_range')
        format_type = request.data.get('format', 'pdf')
        callback_url = request.data.get('callback_url')
        
        if not report_type:
            return Response(
                format_error_response('report_type is required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        job = BackgroundJob.create_job(
            job_type=f'report_{report_type}',
            parameters={'report_type': report_type, 'date_range': date_range, 'format': format_type},
            created_by=request.user_id if hasattr(request, 'user_id') else 'anonymous',
            queue='normal',
            callback_url=callback_url
        )
        
        # Route to appropriate report task
        if report_type == 'sales':
            task = reports.generate_sales_report.delay(
                str(job.job_id), date_range, format_type, callback_url
            )
        elif report_type == 'inventory':
            task = reports.generate_inventory_report.delay(
                str(job.job_id), date_range or {}, callback_url
            )
        elif report_type == 'compliance':
            task = reports.generate_compliance_report.delay(
                str(job.job_id), date_range, callback_url
            )
        else:
            return Response(
                format_error_response(f'Unknown report type: {report_type}'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        job.celery_task_id = task.id
        job.save()
        
        logger.info(f"Report job enqueued: {job.job_id}")
        
        return Response(
            format_success_response(
                {
                    'job_id': str(job.job_id),
                    'status': job.status,
                    'message': f'{report_type} report queued for generation'
                },
                'Report job created successfully'
            ),
            status=status.HTTP_201_CREATED
        )
        
    except Exception as e:
        logger.error(f"Error enqueueing report: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to enqueue report', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def enqueue_export(request):
    """
    Enqueue data export job
    
    POST /api/jobs/export/
    
    Body:
    {
        "export_type": "inventory",
        "format": "csv",
        "filters": {...},
        "callback_url": "..."
    }
    """
    try:
        export_type = request.data.get('export_type')
        format_type = request.data.get('format', 'csv')
        filters = request.data.get('filters', {})
        callback_url = request.data.get('callback_url')
        
        if not export_type:
            return Response(
                format_error_response('export_type is required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        job = BackgroundJob.create_job(
            job_type=f'export_{export_type}',
            parameters={'export_type': export_type, 'format': format_type, 'filters': filters},
            created_by=request.user_id if hasattr(request, 'user_id') else 'anonymous',
            queue='normal',
            callback_url=callback_url
        )
        
        if format_type == 'csv':
            task = exports.export_to_csv.delay(
                str(job.job_id), export_type, filters, callback_url
            )
        elif format_type == 'excel':
            task = exports.export_to_excel.delay(
                str(job.job_id), export_type, filters, callback_url
            )
        else:
            return Response(
                format_error_response(f'Unknown format: {format_type}'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        job.celery_task_id = task.id
        job.save()
        
        logger.info(f"Export job enqueued: {job.job_id}")
        
        return Response(
            format_success_response(
                {
                    'job_id': str(job.job_id),
                    'status': job.status,
                    'message': f'{export_type} export queued'
                },
                'Export job created successfully'
            ),
            status=status.HTTP_201_CREATED
        )
        
    except Exception as e:
        logger.error(f"Error enqueueing export: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to enqueue export', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def enqueue_ml_forecast(request):
    """
    Enqueue ML forecasting job
    
    POST /api/jobs/ml/forecast/
    
    Body:
    {
        "product_ids": ["prod_1", "prod_2"],
        "period_days": 30,
        "callback_url": "..."
    }
    """
    try:
        product_ids = request.data.get('product_ids', [])
        period_days = request.data.get('period_days', 30)
        callback_url = request.data.get('callback_url')
        
        if not product_ids:
            return Response(
                format_error_response('product_ids is required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        job = BackgroundJob.create_job(
            job_type='ml_forecast',
            parameters={'product_ids': product_ids, 'period_days': period_days},
            created_by=request.user_id if hasattr(request, 'user_id') else 'anonymous',
            queue='ml',
            callback_url=callback_url
        )
        
        task = ml.run_demand_forecast.delay(
            str(job.job_id), product_ids, period_days, callback_url
        )
        
        job.celery_task_id = task.id
        job.save()
        
        logger.info(f"ML forecast job enqueued: {job.job_id}")
        
        return Response(
            format_success_response(
                {
                    'job_id': str(job.job_id),
                    'status': job.status,
                    'message': 'Demand forecast queued'
                },
                'ML forecast job created successfully'
            ),
            status=status.HTTP_201_CREATED
        )
        
    except Exception as e:
        logger.error(f"Error enqueueing ML forecast: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to enqueue ML forecast', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_job_status(request, job_id):
    """
    Get job status
    
    GET /api/jobs/{job_id}/
    """
    try:
        job = get_object_or_404(BackgroundJob, job_id=job_id)
        
        serializer = BackgroundJobSerializer(job)
        
        return Response(
            format_success_response(serializer.data, 'Job status retrieved')
        )
        
    except Exception as e:
        logger.error(f"Error getting job status: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to get job status', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['DELETE'])
def cancel_job(request, job_id):
    """
    Cancel a job
    
    DELETE /api/jobs/{job_id}/cancel/
    """
    try:
        job = get_object_or_404(BackgroundJob, job_id=job_id)
        
        if job.is_complete:
            return Response(
                format_error_response('Job is already complete'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Revoke Celery task
        if job.celery_task_id:
            from celery import current_app
            current_app.control.revoke(job.celery_task_id, terminate=True)
        
        # Mark job as cancelled
        job.status = 'cancelled'
        job.completed_at = timezone.now()
        job.save()
        
        logger.info(f"Job cancelled: {job_id}")
        
        return Response(
            format_success_response(
                {'job_id': str(job_id), 'status': 'cancelled'},
                'Job cancelled successfully'
            )
        )
        
    except Exception as e:
        logger.error(f"Error cancelling job: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to cancel job', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def list_jobs(request):
    """
    List all jobs with filters
    
    GET /api/jobs/
    
    Query params:
    - status: Filter by status
    - job_type: Filter by job type
    - created_by: Filter by creator
    - limit: Number of results (default: 50)
    """
    try:
        queryset = BackgroundJob.objects.all()
        
        # Apply filters
        if request.query_params.get('status'):
            queryset = queryset.filter(status=request.query_params['status'])
        
        if request.query_params.get('job_type'):
            queryset = queryset.filter(job_type=request.query_params['job_type'])
        
        if request.query_params.get('created_by'):
            queryset = queryset.filter(created_by=request.query_params['created_by'])
        
        # Limit results
        limit = min(int(request.query_params.get('limit', 50)), 200)
        queryset = queryset[:limit]
        
        serializer = BackgroundJobSerializer(queryset, many=True)
        
        return Response(
            format_success_response(
                {'jobs': serializer.data, 'count': len(serializer.data)},
                f'Found {len(serializer.data)} jobs'
            )
        )
        
    except Exception as e:
        logger.error(f"Error listing jobs: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to list jobs', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
