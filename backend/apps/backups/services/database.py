"""
Database backup service
"""
import logging
import subprocess
import os
import hashlib
import boto3
from datetime import datetime
from django.conf import settings

logger = logging.getLogger(__name__)


class DatabaseBackup:
    """
    PostgreSQL database backup service
    """
    
    def __init__(self):
        self.s3_client = boto3.client('s3')
        self.backup_bucket = getattr(settings, 'BACKUP_BUCKET', 'pharmacy-backups')
    
    def create_backup(self, backup_type='full'):
        """
        Create database backup
        
        Args:
            backup_type: Type of backup (full, incremental, differential)
            
        Returns:
            dict with backup details
        """
        try:
            # Get database connection info
            db_url = os.getenv('DATABASE_URL', settings.DATABASES['default']['NAME'])
            
            # Generate backup filename
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            filename = f"backup_{backup_type}_{timestamp}.sql"
            filepath = f"/tmp/{filename}"
            
            # Create PostgreSQL backup using pg_dump
            if backup_type == 'full':
                cmd = f"pg_dump {db_url} > {filepath}"
            else:
                # Incremental backup (schema only for simplicity)
                cmd = f"pg_dump {db_url} --schema-only > {filepath}"
            
            subprocess.run(cmd, shell=True, check=True)
            
            # Compress backup
            compressed_file = f"{filepath}.gz"
            subprocess.run(f"gzip {filepath}", shell=True, check=True)
            
            # Calculate checksum before upload
            checksum = self.calculate_checksum(compressed_file)
            
            # Upload to S3
            s3_url = self.upload_to_s3(compressed_file, f"{filename}.gz")
            
            # Get file size
            size_mb = os.path.getsize(compressed_file) / (1024 * 1024)
            
            logger.info(f"Database backup created: {filename}")
            
            return {
                'filepath': compressed_file,
                'size_mb': size_mb,
                's3_url': s3_url,
                'checksum': checksum
            }
        except Exception as e:
            logger.error(f"Error creating database backup: {str(e)}", exc_info=True)
            raise
    
    def restore_backup(self, backup_id):
        """
        Restore database from backup
        
        Args:
            backup_id: Backup ID to restore
            
        Returns:
            bool: True if successful
        """
        try:
            from ..models import BackupJob
            
            # Get backup record
            backup = BackupJob.objects.get(backup_id=backup_id)
            
            # Download from S3
            local_file = self.download_from_s3(backup.s3_url)
            
            # Decompress
            subprocess.run(f"gunzip {local_file}", shell=True, check=True)
            
            # Restore to database
            db_url = os.getenv('DATABASE_URL', settings.DATABASES['default']['NAME'])
            sql_file = local_file.replace('.gz', '')
            subprocess.run(f"psql {db_url} < {sql_file}", shell=True, check=True)
            
            logger.info(f"Database restored from backup: {backup_id}")
            
            return True
        except Exception as e:
            logger.error(f"Error restoring database: {str(e)}", exc_info=True)
            raise
    
    def upload_to_s3(self, filepath, filename):
        """Upload backup to S3"""
        try:
            key = f"database/{filename}"
            self.s3_client.upload_file(filepath, self.backup_bucket, key)
            return f"s3://{self.backup_bucket}/{key}"
        except Exception as e:
            logger.error(f"Error uploading to S3: {str(e)}")
            raise
    
    def download_from_s3(self, s3_url):
        """Download backup from S3"""
        try:
            # Parse S3 URL
            parts = s3_url.replace('s3://', '').split('/')
            bucket = parts[0]
            key = '/'.join(parts[1:])
            
            # Download to temp file
            local_file = f"/tmp/{os.path.basename(key)}"
            self.s3_client.download_file(bucket, key, local_file)
            
            return local_file
        except Exception as e:
            logger.error(f"Error downloading from S3: {str(e)}")
            raise
    
    def calculate_checksum(self, filepath):
        """Calculate SHA256 checksum"""
        try:
            sha256_hash = hashlib.sha256()
            with open(filepath, 'rb') as f:
                for byte_block in iter(lambda: f.read(4096), b""):
                    sha256_hash.update(byte_block)
            return sha256_hash.hexdigest()
        except Exception as e:
            logger.error(f"Error calculating checksum: {str(e)}")
            raise


# Singleton instance
database_backup = DatabaseBackup()
