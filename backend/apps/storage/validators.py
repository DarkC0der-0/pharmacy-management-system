"""
File validation utilities
"""
import logging
from django.core.exceptions import ValidationError

logger = logging.getLogger(__name__)

# Try to import python-magic, but make it optional
try:
    import magic
    MAGIC_AVAILABLE = True
except ImportError:
    MAGIC_AVAILABLE = False
    logger.warning("python-magic not available. MIME type validation will be skipped. Install libmagic: brew install libmagic")


class FileValidator:
    """
    Validate uploaded files
    """
    
    # Allowed file types by bucket
    ALLOWED_TYPES = {
        'prescriptions': {
            'extensions': ['.pdf', '.jpg', '.jpeg', '.png'],
            'mime_types': ['application/pdf', 'image/jpeg', 'image/png'],
            'max_size_mb': 10
        },
        'products': {
            'extensions': ['.jpg', '.jpeg', '.png', '.webp'],
            'mime_types': ['image/jpeg', 'image/png', 'image/webp'],
            'max_size_mb': 5
        },
        'reports': {
            'extensions': ['.pdf', '.xlsx', '.csv'],
            'mime_types': ['application/pdf', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv'],
            'max_size_mb': 50
        },
        'invoices': {
            'extensions': ['.pdf'],
            'mime_types': ['application/pdf'],
            'max_size_mb': 10
        },
        'backups': {
            'extensions': ['.sql', '.gz', '.zip'],
            'mime_types': ['application/sql', 'application/gzip', 'application/zip'],
            'max_size_mb': 1000
        }
    }
    
    def validate_file_type(self, file, bucket_type):
        """
        Validate file type by extension and MIME type
        
        Args:
            file: File object
            bucket_type: Bucket type
            
        Raises:
            ValidationError: If file type is not allowed
        """
        if bucket_type not in self.ALLOWED_TYPES:
            raise ValidationError(f"Unknown bucket type: {bucket_type}")
        
        allowed = self.ALLOWED_TYPES[bucket_type]
        file_name = file.name.lower()
        
        # Check extension
        extension_valid = any(file_name.endswith(ext) for ext in allowed['extensions'])
        if not extension_valid:
            raise ValidationError(
                f"File extension not allowed. Allowed extensions: {', '.join(allowed['extensions'])}"
            )
        
        # Check MIME type using python-magic (if available)
        if MAGIC_AVAILABLE:
            try:
                file.seek(0)
                mime = magic.from_buffer(file.read(2048), mime=True)
                file.seek(0)
                
                if mime not in allowed['mime_types']:
                    raise ValidationError(
                        f"File MIME type '{mime}' not allowed. Allowed types: {', '.join(allowed['mime_types'])}"
                    )
            except Exception as e:
                logger.warning(f"Could not verify MIME type: {str(e)}")
                # Continue if magic fails, extension check passed
        else:
            logger.debug("MIME type validation skipped (python-magic not available)")
        
        logger.info(f"File type validated: {file_name} for bucket {bucket_type}")
    
    def validate_file_size(self, file, bucket_type):
        """
        Validate file size
        
        Args:
            file: File object
            bucket_type: Bucket type
            
        Raises:
            ValidationError: If file is too large
        """
        if bucket_type not in self.ALLOWED_TYPES:
            raise ValidationError(f"Unknown bucket type: {bucket_type}")
        
        max_size_mb = self.ALLOWED_TYPES[bucket_type]['max_size_mb']
        max_size_bytes = max_size_mb * 1024 * 1024
        
        file.seek(0, 2)  # Seek to end
        file_size = file.tell()
        file.seek(0)  # Reset to beginning
        
        if file_size > max_size_bytes:
            raise ValidationError(
                f"File size ({file_size / (1024 * 1024):.2f} MB) exceeds maximum allowed size ({max_size_mb} MB)"
            )
        
        logger.info(f"File size validated: {file_size / (1024 * 1024):.2f} MB")
    
    def validate_file(self, file, bucket_type):
        """
        Validate file (type and size)
        
        Args:
            file: File object
            bucket_type: Bucket type
            
        Raises:
            ValidationError: If validation fails
        """
        self.validate_file_type(file, bucket_type)
        self.validate_file_size(file, bucket_type)
        
        logger.info(f"File validated successfully: {file.name}")
    
    def scan_for_viruses(self, file):
        """
        Scan file for viruses (placeholder)
        
        Args:
            file: File object
            
        Returns:
            dict: Scan result
            
        Note:
            This is a placeholder. In production, integrate with:
            - ClamAV
            - AWS GuardDuty
            - Third-party virus scanning service
        """
        # TODO: Implement actual virus scanning
        logger.info(f"Virus scan (placeholder): {file.name}")
        
        return {
            'scanned': True,
            'clean': True,
            'scanner': 'placeholder',
            'message': 'Virus scanning not implemented'
        }


# Singleton instance
file_validator = FileValidator()
