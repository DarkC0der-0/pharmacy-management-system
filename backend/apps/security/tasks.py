"""
Celery tasks for security
"""
import logging
from celery import shared_task
from django.utils import timezone
from datetime import timedelta
from .models import APIKey, IPBlacklist, SecurityEvent
from .monitoring import security_monitor

logger = logging.getLogger(__name__)


@shared_task(queue='low')
def cleanup_expired_keys():
    """Delete expired API keys"""
    try:
        expired = APIKey.objects.filter(
            expires_at__lt=timezone.now(),
            is_active=True
        )
        
        count = expired.count()
        
        # Deactivate expired keys
        expired.update(is_active=False)
        
        logger.info(f"Deactivated {count} expired API keys")
        
        return {'deactivated': count}
        
    except Exception as e:
        logger.error(f"Error cleaning up expired keys: {str(e)}", exc_info=True)
        raise


@shared_task(queue='normal')
def analyze_security_events():
    """Analyze recent security events"""
    try:
        # Get unresolved high/critical events
        events = SecurityEvent.objects.filter(
            resolved=False,
            severity__in=['high', 'critical']
        )
        
        for event in events:
            # Check for brute force patterns
            if event.event_type == 'failed_auth':
                security_monitor.detect_brute_force(event.ip_address)
        
        logger.info(f"Analyzed {events.count()} security events")
        
        return {'analyzed': events.count()}
        
    except Exception as e:
        logger.error(f"Error analyzing security events: {str(e)}", exc_info=True)
        raise


@shared_task(queue='low')
def unblock_temporary_bans():
    """Remove expired IP blocks"""
    try:
        # Get expired blocks
        expired = IPBlacklist.objects.filter(
            is_permanent=False,
            expires_at__lt=timezone.now()
        )
        
        count = expired.count()
        expired.delete()
        
        logger.info(f"Removed {count} expired IP blocks")
        
        return {'removed': count}
        
    except Exception as e:
        logger.error(f"Error unblocking IPs: {str(e)}", exc_info=True)
        raise


@shared_task(queue='normal')
def detect_ddos_attacks():
    """Monitor for DDoS attacks"""
    try:
        detected = security_monitor.detect_ddos(threshold=10000)
        
        if detected:
            logger.critical("DDoS attack detected!")
        
        return {'ddos_detected': detected}
        
    except Exception as e:
        logger.error(f"Error detecting DDoS: {str(e)}", exc_info=True)
        raise
