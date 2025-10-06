"""
S3 Lifecycle policy management
"""
import logging
import boto3
from django.conf import settings

logger = logging.getLogger(__name__)


class LifecycleManager:
    """
    Manage S3 lifecycle policies
    """
    
    def __init__(self):
        self.s3_client = boto3.client(
            's3',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_S3_REGION_NAME
        )
    
    def create_prescription_lifecycle(self, bucket_name):
        """
        Create lifecycle policy for prescriptions
        - Retain for 7 years
        - Move to Glacier after 1 year
        """
        lifecycle_config = {
            'Rules': [
                {
                    'Id': 'prescription-retention',
                    'Status': 'Enabled',
                    'Prefix': 'prescriptions/',
                    'Transitions': [
                        {
                            'Days': 365,
                            'StorageClass': 'GLACIER'
                        }
                    ],
                    'Expiration': {
                        'Days': 2555  # 7 years
                    }
                }
            ]
        }
        
        try:
            self.s3_client.put_bucket_lifecycle_configuration(
                Bucket=bucket_name,
                LifecycleConfiguration=lifecycle_config
            )
            logger.info(f"Prescription lifecycle policy created for {bucket_name}")
        except Exception as e:
            logger.error(f"Error creating prescription lifecycle: {str(e)}", exc_info=True)
            raise
    
    def create_reports_lifecycle(self, bucket_name):
        """
        Create lifecycle policy for reports
        - Delete after 90 days
        """
        lifecycle_config = {
            'Rules': [
                {
                    'Id': 'reports-cleanup',
                    'Status': 'Enabled',
                    'Prefix': 'reports/',
                    'Expiration': {
                        'Days': 90
                    }
                }
            ]
        }
        
        try:
            self.s3_client.put_bucket_lifecycle_configuration(
                Bucket=bucket_name,
                LifecycleConfiguration=lifecycle_config
            )
            logger.info(f"Reports lifecycle policy created for {bucket_name}")
        except Exception as e:
            logger.error(f"Error creating reports lifecycle: {str(e)}", exc_info=True)
            raise
    
    def create_backups_lifecycle(self, bucket_name):
        """
        Create lifecycle policy for backups
        - Move to Glacier after 30 days
        - Delete after 1 year
        """
        lifecycle_config = {
            'Rules': [
                {
                    'Id': 'backups-archival',
                    'Status': 'Enabled',
                    'Prefix': 'backups/',
                    'Transitions': [
                        {
                            'Days': 30,
                            'StorageClass': 'GLACIER'
                        }
                    ],
                    'Expiration': {
                        'Days': 365
                    }
                }
            ]
        }
        
        try:
            self.s3_client.put_bucket_lifecycle_configuration(
                Bucket=bucket_name,
                LifecycleConfiguration=lifecycle_config
            )
            logger.info(f"Backups lifecycle policy created for {bucket_name}")
        except Exception as e:
            logger.error(f"Error creating backups lifecycle: {str(e)}", exc_info=True)
            raise
    
    def create_invoices_lifecycle(self, bucket_name):
        """
        Create lifecycle policy for invoices
        - Retain for 7 years (compliance)
        - Move to Glacier after 1 year
        """
        lifecycle_config = {
            'Rules': [
                {
                    'Id': 'invoices-compliance',
                    'Status': 'Enabled',
                    'Prefix': 'invoices/',
                    'Transitions': [
                        {
                            'Days': 365,
                            'StorageClass': 'GLACIER'
                        }
                    ],
                    'Expiration': {
                        'Days': 2555  # 7 years
                    }
                }
            ]
        }
        
        try:
            self.s3_client.put_bucket_lifecycle_configuration(
                Bucket=bucket_name,
                LifecycleConfiguration=lifecycle_config
            )
            logger.info(f"Invoices lifecycle policy created for {bucket_name}")
        except Exception as e:
            logger.error(f"Error creating invoices lifecycle: {str(e)}", exc_info=True)
            raise
    
    def setup_all_lifecycles(self):
        """
        Setup lifecycle policies for all buckets
        """
        bucket_configs = settings.BUCKET_CONFIGS
        
        # Prescriptions
        if 'prescriptions' in bucket_configs:
            self.create_prescription_lifecycle(bucket_configs['prescriptions']['bucket'])
        
        # Reports
        if 'reports' in bucket_configs:
            self.create_reports_lifecycle(bucket_configs['reports']['bucket'])
        
        # Backups
        if 'backups' in bucket_configs:
            self.create_backups_lifecycle(bucket_configs['backups']['bucket'])
        
        # Invoices
        if 'invoices' in bucket_configs:
            self.create_invoices_lifecycle(bucket_configs['invoices']['bucket'])
        
        logger.info("All lifecycle policies setup completed")


# Singleton instance
lifecycle_manager = LifecycleManager()
