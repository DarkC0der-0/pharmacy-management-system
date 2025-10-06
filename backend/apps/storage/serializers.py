"""
DRF Serializers for file storage
"""
from rest_framework import serializers
from .models import FileUpload, PrescriptionDocument, ProductImage, FileAccessLog


class FileUploadSerializer(serializers.ModelSerializer):
    """Serializer for file uploads"""
    
    file_size_mb = serializers.FloatField(read_only=True)
    is_image = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = FileUpload
        fields = [
            'file_id',
            'file_name',
            'file_type',
            'file_size',
            'file_size_mb',
            'is_image',
            'bucket',
            's3_key',
            's3_url',
            'cdn_url',
            'uploaded_by',
            'uploaded_at',
            'is_deleted',
            'deleted_at',
            'deleted_by',
            'metadata',
            'download_count',
            'last_accessed_at'
        ]
        read_only_fields = fields


class PrescriptionDocumentSerializer(serializers.ModelSerializer):
    """Serializer for prescription documents"""
    
    file = FileUploadSerializer(read_only=True)
    
    class Meta:
        model = PrescriptionDocument
        fields = [
            'document_id',
            'prescription_id',
            'file',
            'document_type',
            'verified',
            'verified_by',
            'verified_at',
            'verification_notes',
            'created_at'
        ]
        read_only_fields = fields


class ProductImageSerializer(serializers.ModelSerializer):
    """Serializer for product images"""
    
    file = FileUploadSerializer(read_only=True)
    
    class Meta:
        model = ProductImage
        fields = [
            'image_id',
            'product_id',
            'file',
            'is_primary',
            'display_order',
            'alt_text',
            'thumbnail_url',
            'created_at'
        ]
        read_only_fields = fields


class FileAccessLogSerializer(serializers.ModelSerializer):
    """Serializer for file access logs"""
    
    class Meta:
        model = FileAccessLog
        fields = [
            'log_id',
            'file',
            'action',
            'user_id',
            'ip_address',
            'user_agent',
            'metadata',
            'created_at'
        ]
        read_only_fields = fields
