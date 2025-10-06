"""
S3 Manager for file operations
"""
import logging
import boto3
from botocore.exceptions import ClientError
from django.conf import settings
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)


class S3Manager:
    """
    Manager class for S3 operations
    """
    
    def __init__(self):
        self.s3_client = boto3.client(
            's3',
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_S3_REGION_NAME
        )
        self.bucket_configs = settings.BUCKET_CONFIGS
    
    def get_bucket_name(self, bucket_type):
        """Get actual bucket name from bucket type"""
        config = self.bucket_configs.get(bucket_type, {})
        return config.get('bucket', settings.AWS_STORAGE_BUCKET_NAME)
    
    def get_bucket_config(self, bucket_type):
        """Get bucket configuration"""
        return self.bucket_configs.get(bucket_type, {})
    
    def generate_presigned_url(self, bucket_type, key, expires_in=3600, content_type=None):
        """
        Generate pre-signed URL for uploading
        
        Args:
            bucket_type: Type of bucket (prescriptions, products, etc.)
            key: S3 object key
            expires_in: URL expiration time in seconds
            content_type: MIME type of file
            
        Returns:
            dict: Upload URL and metadata
        """
        try:
            bucket_name = self.get_bucket_name(bucket_type)
            config = self.get_bucket_config(bucket_type)
            
            params = {
                'Bucket': bucket_name,
                'Key': key,
            }
            
            # Add content type if provided
            if content_type:
                params['ContentType'] = content_type
            
            # Add ACL
            acl = config.get('acl', 'private')
            params['ACL'] = acl
            
            # Add server-side encryption
            if config.get('encryption'):
                params['ServerSideEncryption'] = config['encryption']
            
            url = self.s3_client.generate_presigned_url(
                'put_object',
                Params=params,
                ExpiresIn=expires_in
            )
            
            expires_at = datetime.utcnow() + timedelta(seconds=expires_in)
            
            return {
                'upload_url': url,
                'bucket': bucket_name,
                'key': key,
                'expires_at': expires_at.isoformat(),
                'expires_in': expires_in
            }
            
        except ClientError as e:
            logger.error(f"Error generating presigned URL: {str(e)}", exc_info=True)
            raise
    
    def generate_download_url(self, bucket_type, key, expires_in=3600, filename=None):
        """
        Generate pre-signed URL for downloading
        
        Args:
            bucket_type: Type of bucket
            key: S3 object key
            expires_in: URL expiration time in seconds
            filename: Optional filename for download
            
        Returns:
            dict: Download URL and metadata
        """
        try:
            bucket_name = self.get_bucket_name(bucket_type)
            
            params = {
                'Bucket': bucket_name,
                'Key': key,
            }
            
            # Add content-disposition for download
            if filename:
                params['ResponseContentDisposition'] = f'attachment; filename="{filename}"'
            
            url = self.s3_client.generate_presigned_url(
                'get_object',
                Params=params,
                ExpiresIn=expires_in
            )
            
            expires_at = datetime.utcnow() + timedelta(seconds=expires_in)
            
            return {
                'download_url': url,
                'bucket': bucket_name,
                'key': key,
                'expires_at': expires_at.isoformat(),
                'expires_in': expires_in
            }
            
        except ClientError as e:
            logger.error(f"Error generating download URL: {str(e)}", exc_info=True)
            raise
    
    def upload_file(self, file_obj, bucket_type, key, metadata=None, content_type=None):
        """
        Upload file to S3
        
        Args:
            file_obj: File object to upload
            bucket_type: Type of bucket
            key: S3 object key
            metadata: Optional metadata dict
            content_type: MIME type
            
        Returns:
            dict: Upload result with S3 URL
        """
        try:
            bucket_name = self.get_bucket_name(bucket_type)
            config = self.get_bucket_config(bucket_type)
            
            extra_args = {}
            
            # Set ACL
            acl = config.get('acl', 'private')
            extra_args['ACL'] = acl
            
            # Set content type
            if content_type:
                extra_args['ContentType'] = content_type
            
            # Set metadata
            if metadata:
                extra_args['Metadata'] = {k: str(v) for k, v in metadata.items()}
            
            # Set encryption
            if config.get('encryption'):
                extra_args['ServerSideEncryption'] = config['encryption']
            
            # Set storage class
            if config.get('storage_class'):
                extra_args['StorageClass'] = config['storage_class']
            
            # Upload file
            self.s3_client.upload_fileobj(
                file_obj,
                bucket_name,
                key,
                ExtraArgs=extra_args
            )
            
            # Generate S3 URL
            s3_url = f"https://{bucket_name}.s3.{settings.AWS_S3_REGION_NAME}.amazonaws.com/{key}"
            
            # Generate CDN URL if applicable
            cdn_url = None
            if config.get('cdn'):
                cdn_url = f"https://{config['cdn']}/{key}"
            
            logger.info(f"File uploaded successfully: {key} to {bucket_name}")
            
            return {
                'success': True,
                'bucket': bucket_name,
                'key': key,
                's3_url': s3_url,
                'cdn_url': cdn_url
            }
            
        except ClientError as e:
            logger.error(f"Error uploading file: {str(e)}", exc_info=True)
            raise
    
    def delete_file(self, bucket_type, key):
        """
        Delete file from S3
        
        Args:
            bucket_type: Type of bucket
            key: S3 object key
            
        Returns:
            bool: Success status
        """
        try:
            bucket_name = self.get_bucket_name(bucket_type)
            
            self.s3_client.delete_object(
                Bucket=bucket_name,
                Key=key
            )
            
            logger.info(f"File deleted successfully: {key} from {bucket_name}")
            
            return True
            
        except ClientError as e:
            logger.error(f"Error deleting file: {str(e)}", exc_info=True)
            raise
    
    def copy_file(self, source_bucket_type, source_key, dest_bucket_type, dest_key):
        """
        Copy file between buckets
        
        Args:
            source_bucket_type: Source bucket type
            source_key: Source S3 key
            dest_bucket_type: Destination bucket type
            dest_key: Destination S3 key
            
        Returns:
            dict: Copy result
        """
        try:
            source_bucket = self.get_bucket_name(source_bucket_type)
            dest_bucket = self.get_bucket_name(dest_bucket_type)
            
            copy_source = {
                'Bucket': source_bucket,
                'Key': source_key
            }
            
            self.s3_client.copy_object(
                CopySource=copy_source,
                Bucket=dest_bucket,
                Key=dest_key
            )
            
            logger.info(f"File copied: {source_key} -> {dest_key}")
            
            return {
                'success': True,
                'source_bucket': source_bucket,
                'source_key': source_key,
                'dest_bucket': dest_bucket,
                'dest_key': dest_key
            }
            
        except ClientError as e:
            logger.error(f"Error copying file: {str(e)}", exc_info=True)
            raise
    
    def list_files(self, bucket_type, prefix='', limit=100, continuation_token=None):
        """
        List files in bucket with pagination
        
        Args:
            bucket_type: Type of bucket
            prefix: Key prefix to filter
            limit: Maximum number of results
            continuation_token: Token for pagination
            
        Returns:
            dict: List of files and next token
        """
        try:
            bucket_name = self.get_bucket_name(bucket_type)
            
            params = {
                'Bucket': bucket_name,
                'MaxKeys': limit
            }
            
            if prefix:
                params['Prefix'] = prefix
            
            if continuation_token:
                params['ContinuationToken'] = continuation_token
            
            response = self.s3_client.list_objects_v2(**params)
            
            files = []
            if 'Contents' in response:
                for obj in response['Contents']:
                    files.append({
                        'key': obj['Key'],
                        'size': obj['Size'],
                        'last_modified': obj['LastModified'].isoformat(),
                        'etag': obj['ETag'].strip('"')
                    })
            
            next_token = response.get('NextContinuationToken')
            
            return {
                'files': files,
                'count': len(files),
                'next_token': next_token,
                'is_truncated': response.get('IsTruncated', False)
            }
            
        except ClientError as e:
            logger.error(f"Error listing files: {str(e)}", exc_info=True)
            raise
    
    def get_file_metadata(self, bucket_type, key):
        """
        Get file metadata from S3
        
        Args:
            bucket_type: Type of bucket
            key: S3 object key
            
        Returns:
            dict: File metadata
        """
        try:
            bucket_name = self.get_bucket_name(bucket_type)
            
            response = self.s3_client.head_object(
                Bucket=bucket_name,
                Key=key
            )
            
            return {
                'content_type': response.get('ContentType'),
                'content_length': response.get('ContentLength'),
                'last_modified': response.get('LastModified').isoformat() if response.get('LastModified') else None,
                'etag': response.get('ETag', '').strip('"'),
                'metadata': response.get('Metadata', {})
            }
            
        except ClientError as e:
            logger.error(f"Error getting file metadata: {str(e)}", exc_info=True)
            raise
    
    def file_exists(self, bucket_type, key):
        """
        Check if file exists in S3
        
        Args:
            bucket_type: Type of bucket
            key: S3 object key
            
        Returns:
            bool: True if file exists
        """
        try:
            bucket_name = self.get_bucket_name(bucket_type)
            
            self.s3_client.head_object(
                Bucket=bucket_name,
                Key=key
            )
            
            return True
            
        except ClientError as e:
            if e.response['Error']['Code'] == '404':
                return False
            logger.error(f"Error checking file existence: {str(e)}", exc_info=True)
            raise


# Singleton instance
s3_manager = S3Manager()
