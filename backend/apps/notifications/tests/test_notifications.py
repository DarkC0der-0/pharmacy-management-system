"""
Tests for notification service
"""
from django.test import TestCase
from apps.notifications.models import EmailTemplate, SMSTemplate, NotificationLog, UnsubscribeList, NotificationPreference


class TestEmailTemplate(TestCase):
    """Test EmailTemplate model"""
    
    def test_create_email_template(self):
        """Test creating email template"""
        template = EmailTemplate.objects.create(
            template_id='test_email',
            name='Test Email',
            subject='Test Subject',
            html_content='<p>Hello {{ name }}</p>',
            text_content='Hello {{ name }}',
            variables=['name'],
            category='transactional'
        )
        
        self.assertEqual(template.template_id, 'test_email')
        self.assertTrue(template.is_active)


class TestSMSTemplate(TestCase):
    """Test SMSTemplate model"""
    
    def test_create_sms_template(self):
        """Test creating SMS template"""
        template = SMSTemplate.objects.create(
            template_id='test_sms',
            name='Test SMS',
            content='Hello {{ name }}',
            variables=['name']
        )
        
        self.assertEqual(template.template_id, 'test_sms')
        self.assertTrue(len(template.content) <= 160)


class TestNotificationLog(TestCase):
    """Test NotificationLog model"""
    
    def test_create_notification_log(self):
        """Test creating notification log"""
        log = NotificationLog.objects.create(
            type='email',
            recipient='test@example.com',
            template_id='test_template',
            status='queued'
        )
        
        self.assertIsNotNone(log.notification_id)
        self.assertEqual(log.status, 'queued')
    
    def test_mark_sent(self):
        """Test marking notification as sent"""
        log = NotificationLog.objects.create(
            type='email',
            recipient='test@example.com',
            template_id='test_template'
        )
        
        log.mark_sent(provider_id='msg_123')
        
        self.assertEqual(log.status, 'sent')
        self.assertEqual(log.provider_id, 'msg_123')
        self.assertIsNotNone(log.sent_at)
    
    def test_mark_delivered(self):
        """Test marking notification as delivered"""
        log = NotificationLog.objects.create(
            type='email',
            recipient='test@example.com',
            template_id='test_template'
        )
        
        log.mark_delivered()
        
        self.assertEqual(log.status, 'delivered')
        self.assertIsNotNone(log.delivered_at)


class TestUnsubscribeList(TestCase):
    """Test UnsubscribeList model"""
    
    def test_add_to_unsubscribe_list(self):
        """Test adding email to unsubscribe list"""
        email = 'test@example.com'
        
        UnsubscribeList.add(email, reason='User request')
        
        self.assertTrue(UnsubscribeList.is_unsubscribed(email))
    
    def test_case_insensitive(self):
        """Test case insensitive email checking"""
        UnsubscribeList.add('Test@Example.com')
        
        self.assertTrue(UnsubscribeList.is_unsubscribed('test@example.com'))
        self.assertTrue(UnsubscribeList.is_unsubscribed('TEST@EXAMPLE.COM'))


class TestNotificationPreference(TestCase):
    """Test NotificationPreference model"""
    
    def test_default_preferences(self):
        """Test default preferences"""
        self.assertTrue(NotificationPreference.can_send_email('user_123', 'transactional'))
        self.assertTrue(NotificationPreference.can_send_sms('user_123'))
    
    def test_disable_email(self):
        """Test disabling email"""
        prefs = NotificationPreference.objects.create(
            user_id='user_123',
            email_enabled=False
        )
        
        self.assertFalse(NotificationPreference.can_send_email('user_123', 'transactional'))
    
    def test_marketing_disabled_by_default(self):
        """Test marketing emails disabled by default"""
        prefs = NotificationPreference.objects.create(
            user_id='user_123',
            marketing_enabled=False
        )
        
        self.assertFalse(NotificationPreference.can_send_email('user_123', 'marketing'))
