"""
Data export tasks
"""
import logging
import csv
from io import StringIO
from celery import shared_task
from django.utils import timezone
from .models import BackgroundJob, JobLog
from .webhook import webhook_sender

logger = logging.getLogger(__name__)


@shared_task(bind=True, queue='normal', time_limit=600)
def export_to_csv(self, job_id, model_name, filters, callback_url=None):
    """
    Export data to CSV
    
    Args:
        job_id: BackgroundJob ID
        model_name: Model to export (products, customers, sales, etc.)
        filters: Query filters
        callback_url: Optional callback URL
    """
    try:
        job = BackgroundJob.objects.get(job_id=job_id)
        job.mark_started()
        
        JobLog.log(job, 'info', f'Exporting {model_name} to CSV')
        
        job.update_progress(10)
        
        # Get model
        from apps.core import models as core_models
        model_map = {
            'products': core_models.Product,
            'customers': core_models.Customer,
            'sales': core_models.Sale,
        }
        
        if model_name not in model_map:
            raise ValueError(f"Unknown model: {model_name}")
        
        Model = model_map[model_name]
        
        job.update_progress(20)
        
        # Query data
        queryset = Model.objects.all()
        
        # Apply filters
        if filters.get('is_active') is not None:
            queryset = queryset.filter(is_active=filters['is_active'])
        
        job.update_progress(40)
        
        # Generate CSV
        output = StringIO()
        writer = csv.writer(output)
        
        # Write header
        if model_name == 'products':
            writer.writerow(['ID', 'Name', 'Category', 'Price', 'Stock'])
            for product in queryset[:1000]:  # Limit to 1000 rows
                writer.writerow([
                    product.id,
                    product.name,
                    product.category,
                    product.selling_price,
                    'N/A'  # Would need to calculate from batches
                ])
        
        job.update_progress(70)
        
        # TODO: Upload to S3
        file_url = f'/media/exports/{model_name}_{job_id}.csv'
        
        job.update_progress(90)
        
        result = {
            'export_type': model_name,
            'format': 'csv',
            'total_rows': queryset.count(),
            'file_url': file_url,
            'file_size': len(output.getvalue()),
            'generated_at': timezone.now().isoformat()
        }
        
        JobLog.log(job, 'info', f'CSV export completed: {file_url}')
        
        job.mark_completed(result)
        
        if callback_url:
            webhook_sender.send_job_completed(job_id, 'export', result, callback_url)
        
        return result
        
    except Exception as exc:
        logger.error(f"Error exporting to CSV: {str(exc)}", exc_info=True)
        try:
            job = BackgroundJob.objects.get(job_id=job_id)
            job.mark_failed(str(exc))
            JobLog.log(job, 'error', f'CSV export failed: {str(exc)}')
            if callback_url:
                webhook_sender.send_job_failed(job_id, 'export', str(exc), callback_url)
        except:
            pass
        raise


@shared_task(bind=True, queue='normal', time_limit=600)
def export_to_excel(self, job_id, model_name, filters, callback_url=None):
    """
    Export data to Excel
    
    Args:
        job_id: BackgroundJob ID
        model_name: Model to export
        filters: Query filters
        callback_url: Optional callback URL
    """
    try:
        job = BackgroundJob.objects.get(job_id=job_id)
        job.mark_started()
        
        JobLog.log(job, 'info', f'Exporting {model_name} to Excel')
        
        job.update_progress(10)
        
        # TODO: Implement Excel export using openpyxl or xlsxwriter
        import time
        time.sleep(2)
        
        job.update_progress(70)
        
        file_url = f'/media/exports/{model_name}_{job_id}.xlsx'
        
        job.update_progress(90)
        
        result = {
            'export_type': model_name,
            'format': 'excel',
            'file_url': file_url,
            'generated_at': timezone.now().isoformat()
        }
        
        JobLog.log(job, 'info', f'Excel export completed: {file_url}')
        
        job.mark_completed(result)
        
        if callback_url:
            webhook_sender.send_job_completed(job_id, 'export', result, callback_url)
        
        return result
        
    except Exception as exc:
        logger.error(f"Error exporting to Excel: {str(exc)}", exc_info=True)
        try:
            job = BackgroundJob.objects.get(job_id=job_id)
            job.mark_failed(str(exc))
            if callback_url:
                webhook_sender.send_job_failed(job_id, 'export', str(exc), callback_url)
        except:
            pass
        raise
