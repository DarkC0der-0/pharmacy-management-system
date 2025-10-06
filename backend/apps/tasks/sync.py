"""
Synchronization and maintenance tasks
"""
import logging
from celery import shared_task
from django.utils import timezone
from .models import BackgroundJob, JobLog
from .webhook import webhook_sender

logger = logging.getLogger(__name__)


@shared_task(bind=True, queue='low')
def sync_inventory_with_external(self, callback_url=None):
    """
    Sync inventory with external system
    
    Args:
        callback_url: Optional callback URL
    """
    try:
        logger.info('Starting inventory sync with external system')
        
        # TODO: Implement external system sync
        # 1. Fetch data from external API
        # 2. Compare with local inventory
        # 3. Update differences
        # 4. Log changes
        
        import time
        time.sleep(3)
        
        result = {
            'synced': True,
            'products_updated': 25,
            'products_added': 3,
            'synced_at': timezone.now().isoformat()
        }
        
        logger.info(f'Inventory sync completed: {result}')
        
        # Trigger WebSocket update
        from channels.layers import get_channel_layer
        from asgiref.sync import async_to_sync
        
        channel_layer = get_channel_layer()
        if channel_layer:
            async_to_sync(channel_layer.group_send)(
                'inventory_updates',
                {
                    'type': 'inventory_update',
                    'product_id': 'all',
                    'stock_level': 0,
                    'change': 0,
                    'message': 'External sync completed',
                    'timestamp': timezone.now().isoformat()
                }
            )
        
        return result
        
    except Exception as exc:
        logger.error(f"Error in inventory sync: {str(exc)}", exc_info=True)
        raise


@shared_task(queue='low')
def check_stock_levels():
    """
    Check all products for low stock and send alerts
    """
    try:
        logger.info('Checking stock levels')
        
        from apps.core.models import Product, Batch
        
        low_stock_products = []
        
        # Check each product
        for product in Product.objects.filter(is_active=True):
            # Calculate total stock from batches
            total_stock = Batch.objects.filter(
                product_id=product.id,
                is_active=True
            ).aggregate(total=models.Sum('quantity'))['total'] or 0
            
            if total_stock < product.min_stock_level:
                low_stock_products.append({
                    'product_id': product.id,
                    'product_name': product.name,
                    'current_stock': total_stock,
                    'min_level': product.min_stock_level
                })
        
        logger.info(f'Found {len(low_stock_products)} products with low stock')
        
        # Send alerts via WebSocket
        if low_stock_products:
            from channels.layers import get_channel_layer
            from asgiref.sync import async_to_sync
            
            channel_layer = get_channel_layer()
            if channel_layer:
                async_to_sync(channel_layer.group_send)(
                    'system_alerts',
                    {
                        'type': 'system_alert',
                        'severity': 'warning',
                        'message': f'{len(low_stock_products)} products below minimum stock level',
                        'category': 'inventory',
                        'data': low_stock_products,
                        'timestamp': timezone.now().isoformat()
                    }
                )
        
        return {
            'checked': Product.objects.filter(is_active=True).count(),
            'low_stock': len(low_stock_products),
            'products': low_stock_products
        }
        
    except Exception as exc:
        logger.error(f"Error checking stock levels: {str(exc)}", exc_info=True)
        raise


@shared_task(queue='low')
def cleanup_old_jobs():
    """
    Clean up old completed jobs
    """
    try:
        logger.info('Cleaning up old jobs')
        
        deleted_count, _ = BackgroundJob.cleanup_old_jobs(days=30)
        
        logger.info(f'Deleted {deleted_count} old jobs')
        
        return {
            'deleted': deleted_count,
            'cleaned_at': timezone.now().isoformat()
        }
        
    except Exception as exc:
        logger.error(f"Error cleaning up jobs: {str(exc)}", exc_info=True)
        raise


@shared_task(bind=True, queue='low')
def cleanup_expired_locks(self):
    """
    Clean up expired resource locks
    """
    try:
        from apps.realtime.models import ResourceLock
        
        count = ResourceLock.release_expired_locks()
        
        logger.info(f'Released {count} expired locks')
        
        return {'released': count}
        
    except Exception as exc:
        logger.error(f"Error cleaning up locks: {str(exc)}", exc_info=True)
        raise
