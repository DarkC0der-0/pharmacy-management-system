"""
Security monitoring and alerting
"""
import logging
from datetime import timedelta
from django.utils import timezone
from .models import SecurityEvent, RequestLog, IPBlacklist

logger = logging.getLogger(__name__)


class SecurityMonitor:
    """
    Monitor security events and detect threats
    """
    
    def check_failed_auth_attempts(self, user_id, threshold=5):
        """
        Check for excessive failed authentication attempts
        
        Args:
            user_id: User identifier
            threshold: Number of attempts before alert
            
        Returns:
            bool: True if threshold exceeded
        """
        one_hour_ago = timezone.now() - timedelta(hours=1)
        
        failed_count = SecurityEvent.objects.filter(
            user_id=user_id,
            event_type='failed_auth',
            created_at__gte=one_hour_ago
        ).count()
        
        if failed_count >= threshold:
            logger.warning(f"User {user_id} has {failed_count} failed auth attempts")
            
            # Create high severity event
            SecurityEvent.objects.create(
                event_type='brute_force',
                severity='high',
                user_id=user_id,
                ip_address='0.0.0.0',
                details={'failed_attempts': failed_count}
            )
            
            return True
        
        return False
    
    def detect_brute_force(self, ip_address, threshold=10):
        """
        Detect brute force attack patterns
        
        Args:
            ip_address: IP address to check
            threshold: Number of failed attempts
            
        Returns:
            bool: True if brute force detected
        """
        one_hour_ago = timezone.now() - timedelta(hours=1)
        
        failed_count = SecurityEvent.objects.filter(
            ip_address=ip_address,
            event_type='failed_auth',
            created_at__gte=one_hour_ago
        ).count()
        
        if failed_count >= threshold:
            logger.critical(f"Brute force attack detected from {ip_address}")
            
            # Auto-block IP
            IPBlacklist.objects.get_or_create(
                ip_address=ip_address,
                defaults={
                    'reason': f'Brute force attack - {failed_count} failed attempts',
                    'blocked_by': 'system',
                    'expires_at': timezone.now() + timedelta(hours=24)
                }
            )
            
            # Alert security team
            self.alert_security_team({
                'type': 'brute_force',
                'ip_address': ip_address,
                'failed_attempts': failed_count
            })
            
            return True
        
        return False
    
    def detect_ddos(self, threshold=10000):
        """
        Detect DDoS attack patterns
        
        Args:
            threshold: Requests per minute threshold
            
        Returns:
            bool: True if DDoS detected
        """
        one_minute_ago = timezone.now() - timedelta(minutes=1)
        
        request_count = RequestLog.objects.filter(
            created_at__gte=one_minute_ago
        ).count()
        
        if request_count >= threshold:
            logger.critical(f"Possible DDoS attack: {request_count} requests in 1 minute")
            
            SecurityEvent.objects.create(
                event_type='suspicious_activity',
                severity='critical',
                ip_address='0.0.0.0',
                details={
                    'type': 'ddos',
                    'request_count': request_count,
                    'threshold': threshold
                }
            )
            
            self.alert_security_team({
                'type': 'ddos',
                'request_count': request_count
            })
            
            return True
        
        return False
    
    def alert_security_team(self, event):
        """
        Send alert to security team
        
        Args:
            event: Event details dict
        """
        # In production, send email/SMS/Slack notification
        logger.critical(f"SECURITY ALERT: {event}")
        
        # Could integrate with notification system
        # from apps.notifications.services.email import email_service
        # email_service.send(...)


# Singleton instance
security_monitor = SecurityMonitor()
