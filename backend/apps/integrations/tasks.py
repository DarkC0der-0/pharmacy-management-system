"""
Celery tasks for integrations
"""
import logging
from celery import shared_task
from django.utils import timezone
from datetime import timedelta
from .models import Integration, SyncJob, WebhookEvent, IntegrationLog

logger = logging.getLogger(__name__)


@shared_task(queue='normal')
def sync_integration_task(integration_id, sync_type='incremental'):
    """Sync integration data"""
    try:
        integration = Integration.objects.get(integration_id=integration_id)
        
        # Get sync job
        job = SyncJob.objects.filter(
            integration=integration,
            status='pending'
        ).first()
        
        if job:
            job.mark_running()
        
        # Load provider integration
        provider_class = get_provider_class(integration.provider)
        provider = provider_class(integration.credentials)
        
        # Authenticate
        provider.authenticate()
        
        # Sync data
        result = provider.sync()
        
        # Mark job as completed
        if job:
            records_synced = sum(len(v) if isinstance(v, list) else 0 for v in result.values())
            job.mark_completed(records_synced)
        
        # Update last sync
        integration.mark_synced()
        
        logger.info(f"Synced integration {integration_id}")
        
        return {'status': 'completed', 'records': result}
        
    except Exception as e:
        logger.error(f"Error syncing integration: {str(e)}", exc_info=True)
        
        if job:
            job.mark_failed(str(e))
        
        raise


@shared_task(queue='low')
def scheduled_sync():
    """Run scheduled syncs for all active integrations"""
    try:
        now = timezone.now()
        
        # Get integrations that need syncing
        for integration in Integration.objects.filter(is_active=True):
            should_sync = False
            
            if integration.sync_frequency == 'hourly':
                if not integration.last_sync or (now - integration.last_sync) > timedelta(hours=1):
                    should_sync = True
            elif integration.sync_frequency == 'daily':
                if not integration.last_sync or (now - integration.last_sync) > timedelta(days=1):
                    should_sync = True
            elif integration.sync_frequency == 'weekly':
                if not integration.last_sync or (now - integration.last_sync) > timedelta(weeks=1):
                    should_sync = True
            
            if should_sync:
                sync_integration_task.delay(str(integration.integration_id))
        
        logger.info("Scheduled sync completed")
        
    except Exception as e:
        logger.error(f"Error in scheduled sync: {str(e)}", exc_info=True)


@shared_task(queue='normal')
def retry_failed_sync(job_id):
    """Retry failed sync job"""
    try:
        job = SyncJob.objects.get(job_id=job_id, status='failed')
        
        # Reset job status
        job.status = 'pending'
        job.error_message = None
        job.save()
        
        # Retry sync
        sync_integration_task.delay(str(job.integration.integration_id))
        
        logger.info(f"Retrying failed sync job {job_id}")
        
    except Exception as e:
        logger.error(f"Error retrying sync: {str(e)}", exc_info=True)


@shared_task(queue='low')
def cleanup_old_logs():
    """Delete logs older than 90 days"""
    try:
        cutoff = timezone.now() - timedelta(days=90)
        
        deleted_count = IntegrationLog.objects.filter(created_at__lt=cutoff).delete()[0]
        
        logger.info(f"Deleted {deleted_count} old integration logs")
        
        return {'deleted': deleted_count}
        
    except Exception as e:
        logger.error(f"Error cleaning up logs: {str(e)}", exc_info=True)


@shared_task(queue='normal')
def process_webhook_event(event_id):
    """Process webhook event"""
    try:
        event = WebhookEvent.objects.get(event_id=event_id)
        
        # Load provider integration
        provider_class = get_provider_class(event.integration.provider)
        provider = provider_class(event.integration.credentials)
        
        # Process webhook
        provider.handle_webhook(event.payload)
        
        # Mark as processed
        event.mark_processed()
        
        logger.info(f"Processed webhook event {event_id}")
        
    except Exception as e:
        logger.error(f"Error processing webhook: {str(e)}", exc_info=True)
        
        try:
            event = WebhookEvent.objects.get(event_id=event_id)
            event.error_message = str(e)
            event.save()
        except:
            pass


def get_provider_class(provider):
    """Get provider integration class"""
    from .providers.quickbooks import QuickBooksIntegration
    from .providers.shipping import DHLIntegration, FedExIntegration
    from .providers.drug_database import FDADrugDatabase, WHOMedicationDatabase
    from .providers.insurance import InsuranceVerification
    
    providers = {
        'quickbooks': QuickBooksIntegration,
        'dhl': DHLIntegration,
        'fedex': FedExIntegration,
        'fda': FDADrugDatabase,
        'who': WHOMedicationDatabase,
        'insurance': InsuranceVerification
    }
    
    return providers.get(provider)
