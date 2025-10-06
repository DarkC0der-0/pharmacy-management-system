"""
Tests for file storage
"""
from django.test import TestCase
from apps.storage.models import FileUpload, PrescriptionDocument, ProductImage
from apps.storage.validators import file_validator
from io import BytesIO


class TestFileUploadModel(TestCase):
    """Test FileUpload model"""
    
    def test_create_file_upload(self):
        """Test creating file upload record"""
        file_upload = FileUpload.objects.create(
            file_name='test.pdf',
            file_type='application/pdf',
            file_size=1024000,
            bucket='prescriptions',
            s3_key='prescriptions/2024/01/01/test.pdf',
            s3_url='https://s3.amazonaws.com/...',
            uploaded_by='test_user'
        )
        
        self.assertIsNotNone(file_upload.file_id)
        self.assertEqual(file_upload.file_name, 'test.pdf')
        self.assertFalse(file_upload.is_deleted)
    
    def test_file_size_mb(self):
        """Test file size in MB calculation"""
        file_upload = FileUpload.objects.create(
            file_name='test.pdf',
            file_type='application/pdf',
            file_size=5242880,  # 5 MB
            bucket='prescriptions',
            s3_key='test.pdf',
            s3_url='https://...',
            uploaded_by='test_user'
        )
        
        self.assertEqual(file_upload.file_size_mb, 5.0)
    
    def test_soft_delete(self):
        """Test soft delete"""
        file_upload = FileUpload.objects.create(
            file_name='test.pdf',
            file_type='application/pdf',
            file_size=1024,
            bucket='prescriptions',
            s3_key='test.pdf',
            s3_url='https://...',
            uploaded_by='test_user'
        )
        
        file_upload.soft_delete(deleted_by='admin')
        
        self.assertTrue(file_upload.is_deleted)
        self.assertIsNotNone(file_upload.deleted_at)
        self.assertEqual(file_upload.deleted_by, 'admin')
    
    def test_restore(self):
        """Test restore"""
        file_upload = FileUpload.objects.create(
            file_name='test.pdf',
            file_type='application/pdf',
            file_size=1024,
            bucket='prescriptions',
            s3_key='test.pdf',
            s3_url='https://...',
            uploaded_by='test_user'
        )
        
        file_upload.soft_delete(deleted_by='admin')
        file_upload.restore()
        
        self.assertFalse(file_upload.is_deleted)
        self.assertIsNone(file_upload.deleted_at)
    
    def test_storage_usage(self):
        """Test storage usage calculation"""
        FileUpload.objects.create(
            file_name='test1.pdf',
            file_type='application/pdf',
            file_size=1024000,
            bucket='prescriptions',
            s3_key='test1.pdf',
            s3_url='https://...',
            uploaded_by='test_user'
        )
        
        FileUpload.objects.create(
            file_name='test2.pdf',
            file_type='application/pdf',
            file_size=2048000,
            bucket='prescriptions',
            s3_key='test2.pdf',
            s3_url='https://...',
            uploaded_by='test_user'
        )
        
        usage = FileUpload.get_storage_usage(bucket='prescriptions')
        
        self.assertEqual(usage['total_files'], 2)
        self.assertEqual(usage['total_size_bytes'], 3072000)


class TestPrescriptionDocument(TestCase):
    """Test PrescriptionDocument model"""
    
    def test_verify_document(self):
        """Test document verification"""
        file_upload = FileUpload.objects.create(
            file_name='prescription.pdf',
            file_type='application/pdf',
            file_size=1024,
            bucket='prescriptions',
            s3_key='prescription.pdf',
            s3_url='https://...',
            uploaded_by='test_user'
        )
        
        doc = PrescriptionDocument.objects.create(
            prescription_id='rx_123',
            file=file_upload,
            document_type='pdf'
        )
        
        self.assertFalse(doc.verified)
        
        doc.verify(verified_by='pharmacist', notes='Verified prescription')
        
        self.assertTrue(doc.verified)
        self.assertEqual(doc.verified_by, 'pharmacist')
        self.assertIsNotNone(doc.verified_at)


class TestProductImage(TestCase):
    """Test ProductImage model"""
    
    def test_set_as_primary(self):
        """Test setting image as primary"""
        file_upload1 = FileUpload.objects.create(
            file_name='product1.jpg',
            file_type='image/jpeg',
            file_size=1024,
            bucket='products',
            s3_key='product1.jpg',
            s3_url='https://...',
            uploaded_by='test_user'
        )
        
        file_upload2 = FileUpload.objects.create(
            file_name='product2.jpg',
            file_type='image/jpeg',
            file_size=1024,
            bucket='products',
            s3_key='product2.jpg',
            s3_url='https://...',
            uploaded_by='test_user'
        )
        
        img1 = ProductImage.objects.create(
            product_id='prod_123',
            file=file_upload1,
            is_primary=True,
            display_order=0
        )
        
        img2 = ProductImage.objects.create(
            product_id='prod_123',
            file=file_upload2,
            is_primary=False,
            display_order=1
        )
        
        img2.set_as_primary()
        
        img1.refresh_from_db()
        img2.refresh_from_db()
        
        self.assertFalse(img1.is_primary)
        self.assertTrue(img2.is_primary)
