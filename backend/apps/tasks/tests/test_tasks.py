"""
Tests for Celery tasks
"""
from django.test import TestCase
from apps.tasks.models import BackgroundJob
from apps.tasks import notifications, reports, exports, ml


class TestNotificationTasks(TestCase):
    """Test notification tasks"""
    
    def test_create_email_job(self):
        """Test creating email job"""
        job = BackgroundJob.create_job(
            job_type='email',
            parameters={'to': 'test@example.com', 'template': 'test'},
            created_by='test_user',
            queue='high_priority'
        )
        
        self.assertEqual(job.status, 'pending')
        self.assertEqual(job.queue, 'high_priority')
        self.assertEqual(job.job_type, 'email')
    
    def test_create_sms_job(self):
        """Test creating SMS job"""
        job = BackgroundJob.create_job(
            job_type='sms',
            parameters={'phone': '+1234567890', 'message': 'Test'},
            created_by='test_user',
            queue='high_priority'
        )
        
        self.assertEqual(job.status, 'pending')
        self.assertEqual(job.job_type, 'sms')


class TestReportTasks(TestCase):
    """Test report generation tasks"""
    
    def test_create_sales_report_job(self):
        """Test creating sales report job"""
        job = BackgroundJob.create_job(
            job_type='report_sales',
            parameters={
                'report_type': 'sales',
                'date_range': {'start_date': '2024-01-01', 'end_date': '2024-01-31'},
                'format': 'pdf'
            },
            created_by='test_user',
            queue='normal'
        )
        
        self.assertEqual(job.status, 'pending')
        self.assertEqual(job.queue, 'normal')


class TestBackgroundJobModel(TestCase):
    """Test BackgroundJob model"""
    
    def test_job_creation(self):
        """Test job creation"""
        job = BackgroundJob.create_job(
            job_type='test',
            parameters={'test': 'data'},
            created_by='test_user'
        )
        
        self.assertIsNotNone(job.job_id)
        self.assertEqual(job.status, 'pending')
        self.assertEqual(job.progress, 0)
    
    def test_mark_started(self):
        """Test marking job as started"""
        job = BackgroundJob.create_job(
            job_type='test',
            parameters={},
            created_by='test_user'
        )
        
        job.mark_started()
        
        self.assertEqual(job.status, 'running')
        self.assertIsNotNone(job.started_at)
    
    def test_mark_completed(self):
        """Test marking job as completed"""
        job = BackgroundJob.create_job(
            job_type='test',
            parameters={},
            created_by='test_user'
        )
        
        result = {'success': True}
        job.mark_completed(result)
        
        self.assertEqual(job.status, 'completed')
        self.assertEqual(job.progress, 100)
        self.assertEqual(job.result, result)
        self.assertIsNotNone(job.completed_at)
    
    def test_mark_failed(self):
        """Test marking job as failed"""
        job = BackgroundJob.create_job(
            job_type='test',
            parameters={},
            created_by='test_user'
        )
        
        error = 'Test error'
        job.mark_failed(error)
        
        self.assertEqual(job.status, 'failed')
        self.assertEqual(job.error_message, error)
        self.assertIsNotNone(job.completed_at)
    
    def test_update_progress(self):
        """Test updating job progress"""
        job = BackgroundJob.create_job(
            job_type='test',
            parameters={},
            created_by='test_user'
        )
        
        job.update_progress(50)
        
        self.assertEqual(job.progress, 50)
    
    def test_is_complete(self):
        """Test is_complete property"""
        job = BackgroundJob.create_job(
            job_type='test',
            parameters={},
            created_by='test_user'
        )
        
        self.assertFalse(job.is_complete)
        
        job.mark_completed()
        self.assertTrue(job.is_complete)
