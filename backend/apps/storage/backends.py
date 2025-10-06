"""
Custom storage backends for django-storages
"""
from storages.backends.s3boto3 import S3Boto3Storage
from django.conf import settings


class PrivateMediaStorage(S3Boto3Storage):
    """
    Storage backend for private files (prescriptions, invoices, etc.)
    """
    location = 'private'
    default_acl = 'private'
    file_overwrite = False
    custom_domain = False
    querystring_auth = True
    querystring_expire = 3600


class PublicMediaStorage(S3Boto3Storage):
    """
    Storage backend for public files (product images)
    """
    location = 'public'
    default_acl = 'public-read'
    file_overwrite = False
    custom_domain = settings.AWS_S3_CUSTOM_DOMAIN if hasattr(settings, 'AWS_S3_CUSTOM_DOMAIN') else None


class PrescriptionStorage(S3Boto3Storage):
    """
    Storage backend specifically for prescriptions
    """
    bucket_name = 'pharmacy-prescriptions'
    location = 'prescriptions'
    default_acl = 'private'
    file_overwrite = False
    encryption = True
    querystring_auth = True


class ProductImageStorage(S3Boto3Storage):
    """
    Storage backend specifically for product images
    """
    bucket_name = 'pharmacy-products'
    location = 'products'
    default_acl = 'public-read'
    file_overwrite = False
    custom_domain = 'cdn.pharmacy.com'


class ReportStorage(S3Boto3Storage):
    """
    Storage backend for reports
    """
    bucket_name = 'pharmacy-reports'
    location = 'reports'
    default_acl = 'private'
    file_overwrite = False
    querystring_auth = True


class BackupStorage(S3Boto3Storage):
    """
    Storage backend for backups
    """
    bucket_name = 'pharmacy-backups'
    location = 'backups'
    default_acl = 'private'
    file_overwrite = False
    storage_class = 'GLACIER'


class InvoiceStorage(S3Boto3Storage):
    """
    Storage backend for invoices
    """
    bucket_name = 'pharmacy-invoices'
    location = 'invoices'
    default_acl = 'private'
    file_overwrite = False
    encryption = True
    querystring_auth = True
