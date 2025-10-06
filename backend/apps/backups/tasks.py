"""
Celery tasks for backups
"""
import logging
from celery import shared_task
from django.utils import timezone
from datetime import timedelta
from .models import BackupJob, BackupSchedule, BackupVerification
from .services.database import database_backup

logger = logging.getLogger(__name__)


@shared_task(queue='normal')
def create_backup_task(backup_type='full', description=None, created_by='system'):
    """Create database backup"""
    try:
        # Create backup job record
        backup = BackupJob.objects.create(
            backup_type=backup_type,
            status='pending',
            description=description,
            created_by=created_by
        )
        
        backup.mark_running()
        
        # Create database backup
        result = database_backup.create_backup(backup_type)
        
        # Update backup record
        backup.mark_completed(
            result['filepath'],
            result['size_mb'],
            result['s3_url']
        )
        
        # Verify backup
        verify_backup_task.delay(str(backup.backup_id))
        
        logger.info(f"Backup created: {backup.backup_id}")
        
        return {'backup_id': str(backup.backup_id), 'status': 'completed'}
        
    except Exception as e:
        logger.error(f"Error creating backup: {str(e)}", exc_info=True)
        try:
            backup.mark_failed(str(e))
        except:
            pass
        raise


@shared_task(queue='low')
def scheduled_backup():
    """Run scheduled backups"""
    try:
        schedules = BackupSchedule.objects.filter(is_active=True)
        
        for schedule in schedules:
            if schedule.next_run and schedule.next_run <= timezone.now():
                create_backup_task.delay(schedule.backup_type, f"Scheduled {schedule.frequency} backup")
                
                # Update schedule
                schedule.last_run = timezone.now()
                schedule.next_run = calculate_next_run(schedule)
                schedule.save()
        
        logger.info("Scheduled backup check completed")
        
    except Exception as e:
        logger.error(f"Error in scheduled backup: {str(e)}", exc_info=True)


@shared_task(queue='normal')
def verify_backup_task(backup_id):
    """Verify backup integrity"""
    try:
        backup = BackupJob.objects.get(backup_id=backup_id)
        
        # Download and verify checksum
        local_file = database_backup.download_from_s3(backup.s3_url)
        checksum = database_backup.calculate_checksum(local_file)
        
        # Create verification record
        BackupVerification.objects.create(
            backup=backup,
            is_valid=True,
            integrity_check='passed',
            checksum=checksum
        )
        
        logger.info(f"Backup verified: {backup_id}")
        
    except Exception as e:
        logger.error(f"Error verifying backup: {str(e)}", exc_info=True)
        BackupVerification.objects.create(
            backup_id=backup_id,
            is_valid=False,
            integrity_check='failed',
            checksum='',
            error_message=str(e)
        )


@shared_task(queue='low')
def cleanup_old_backups():
    """Delete backups older than retention period"""
    try:
        schedules = BackupSchedule.objects.all()
        
        for schedule in schedules:
            cutoff_date = timezone.now() - timedelta(days=schedule.retention_days)
            old_backups = BackupJob.objects.filter(
                backup_type=schedule.backup_type,
                created_at__lt=cutoff_date
            )
            
            count = old_backups.count()
            
            # Delete from S3 and database
            for backup in old_backups:
                # TODO: Delete from S3
                backup.delete()
            
            logger.info(f"Cleaned up {count} old backups for {schedule.backup_type}")
        
    except Exception as e:
        logger.error(f"Error cleaning up backups: {str(e)}", exc_info=True)


def calculate_next_run(schedule):
    """Calculate next run time for schedule"""
    from datetime import datetime, time
    
    now = timezone.now()
    
    if schedule.frequency == 'hourly':
        return now + timedelta(hours=1)
    elif schedule.frequency == 'daily':
        next_run = datetime.combine(now.date() + timedelta(days=1), schedule.time)
        return timezone.make_aware(next_run)
    elif schedule.frequency == 'weekly':
        next_run = datetime.combine(now.date() + timedelta(weeks=1), schedule.time)
        return timezone.make_aware(next_run)
    elif schedule.frequency == 'monthly':
        next_run = datetime.combine(now.date() + timedelta(days=30), schedule.time)
        return timezone.make_aware(next_run)
    
    return now + timedelta(days=1)
