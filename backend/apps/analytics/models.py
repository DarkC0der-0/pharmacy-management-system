"""
Analytics models
"""
import uuid
from django.db import models
from django.utils import timezone


class AnalyticsReport(models.Model):
    """
    Generated analytics reports
    """
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]
    
    REPORT_TYPE_CHOICES = [
        ('sales_analysis', 'Sales Analysis'),
        ('customer_segmentation', 'Customer Segmentation'),
        ('inventory_analysis', 'Inventory Analysis'),
        ('financial_report', 'Financial Report'),
        ('comprehensive', 'Comprehensive Report'),
    ]
    
    report_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    report_type = models.CharField(max_length=50, choices=REPORT_TYPE_CHOICES, db_index=True)
    parameters = models.JSONField(default=dict)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', db_index=True)
    result = models.JSONField(null=True, blank=True)
    file_url = models.URLField(max_length=500, null=True, blank=True)
    created_by = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(null=True, blank=True)
    
    class Meta:
        db_table = 'analytics_reports'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_report_type_display()} - {self.status}"
    
    def mark_processing(self):
        """Mark report as processing"""
        self.status = 'processing'
        self.save(update_fields=['status'])
    
    def mark_completed(self, result, file_url=None):
        """Mark report as completed"""
        self.status = 'completed'
        self.result = result
        self.file_url = file_url
        self.completed_at = timezone.now()
        self.save(update_fields=['status', 'result', 'file_url', 'completed_at'])
    
    def mark_failed(self, error_message):
        """Mark report as failed"""
        self.status = 'failed'
        self.error_message = error_message
        self.completed_at = timezone.now()
        self.save(update_fields=['status', 'error_message', 'completed_at'])


class MetricSnapshot(models.Model):
    """
    Daily metric snapshots for trend analysis
    """
    snapshot_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    metric_name = models.CharField(max_length=100, db_index=True)
    value = models.DecimalField(max_digits=15, decimal_places=2)
    metadata = models.JSONField(default=dict, blank=True)
    snapshot_date = models.DateField(db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'metric_snapshots'
        ordering = ['-snapshot_date', 'metric_name']
        unique_together = [('metric_name', 'snapshot_date')]
        indexes = [
            models.Index(fields=['metric_name', 'snapshot_date']),
        ]
    
    def __str__(self):
        return f"{self.metric_name}: {self.value} ({self.snapshot_date})"
    
    @classmethod
    def record_metric(cls, metric_name, value, snapshot_date=None, metadata=None):
        """Record a metric snapshot"""
        if snapshot_date is None:
            snapshot_date = timezone.now().date()
        
        snapshot, created = cls.objects.update_or_create(
            metric_name=metric_name,
            snapshot_date=snapshot_date,
            defaults={
                'value': value,
                'metadata': metadata or {}
            }
        )
        return snapshot


class CustomerSegment(models.Model):
    """
    Customer RFM segmentation
    """
    SEGMENT_CHOICES = [
        ('champions', 'Champions'),
        ('loyal', 'Loyal'),
        ('potential_loyalists', 'Potential Loyalists'),
        ('new_customers', 'New Customers'),
        ('promising', 'Promising'),
        ('need_attention', 'Need Attention'),
        ('about_to_sleep', 'About to Sleep'),
        ('at_risk', 'At Risk'),
        ('cant_lose', "Can't Lose"),
        ('hibernating', 'Hibernating'),
        ('lost', 'Lost'),
    ]
    
    segment_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    customer_id = models.CharField(max_length=255, db_index=True)
    segment_name = models.CharField(max_length=50, choices=SEGMENT_CHOICES, db_index=True)
    rfm_score = models.CharField(max_length=3)  # e.g., "555"
    recency_score = models.IntegerField()  # 1-5
    frequency_score = models.IntegerField()  # 1-5
    monetary_score = models.IntegerField()  # 1-5
    recency_days = models.IntegerField()
    frequency_count = models.IntegerField()
    monetary_value = models.DecimalField(max_digits=10, decimal_places=2)
    calculated_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        db_table = 'customer_segments'
        ordering = ['-calculated_at']
        indexes = [
            models.Index(fields=['customer_id', 'calculated_at']),
            models.Index(fields=['segment_name', 'calculated_at']),
        ]
    
    def __str__(self):
        return f"{self.customer_id} - {self.get_segment_name_display()} ({self.rfm_score})"
    
    @classmethod
    def get_segment_from_rfm(cls, r_score, f_score, m_score):
        """Determine segment from RFM scores"""
        rfm = f"{r_score}{f_score}{m_score}"
        
        # Champions
        if rfm in ['555', '554', '544', '545', '454', '455', '445']:
            return 'champions'
        
        # Loyal
        elif rfm in ['543', '444', '435', '355', '354', '345', '344', '335']:
            return 'loyal'
        
        # Potential Loyalists
        elif rfm in ['553', '551', '552', '541', '542', '533', '532', '531', '452', '451', '442', '441', '431', '453', '433', '432', '423', '353', '352', '351', '342', '341', '333', '323']:
            return 'potential_loyalists'
        
        # New Customers
        elif rfm in ['512', '511', '422', '421', '412', '411', '311']:
            return 'new_customers'
        
        # Promising
        elif rfm in ['525', '524', '523', '522', '521', '515', '514', '513', '425', '424', '413', '414', '415', '315', '314', '313']:
            return 'promising'
        
        # Need Attention
        elif rfm in ['535', '534', '443', '434', '343', '334', '325', '324']:
            return 'need_attention'
        
        # About to Sleep
        elif rfm in ['331', '321', '312', '221', '213', '231', '241', '251']:
            return 'about_to_sleep'
        
        # At Risk
        elif rfm in ['255', '254', '245', '244', '253', '252', '243', '242', '235', '234', '225', '224', '153', '152', '145', '143', '142', '135', '134', '133', '125', '124']:
            return 'at_risk'
        
        # Can't Lose
        elif rfm in ['155', '154', '144', '214', '215', '115', '114', '113']:
            return 'cant_lose'
        
        # Hibernating
        elif rfm in ['332', '322', '233', '232', '223', '222', '132', '123', '122', '212', '211']:
            return 'hibernating'
        
        # Lost
        else:
            return 'lost'


class ProductPerformance(models.Model):
    """
    Product performance metrics cache
    """
    performance_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product_id = models.CharField(max_length=255, db_index=True)
    period_start = models.DateField()
    period_end = models.DateField()
    revenue = models.DecimalField(max_digits=12, decimal_places=2)
    units_sold = models.IntegerField()
    orders_count = models.IntegerField()
    avg_price = models.DecimalField(max_digits=10, decimal_places=2)
    margin_percentage = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    calculated_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'product_performance'
        ordering = ['-revenue']
        indexes = [
            models.Index(fields=['product_id', 'period_start', 'period_end']),
        ]
    
    def __str__(self):
        return f"Product {self.product_id} - {self.revenue}"
