"""
Django models for ML tracking
"""
import uuid
from django.db import models


class MLModel(models.Model):
    """
    Trained ML model tracking
    """
    MODEL_TYPE_CHOICES = [
        ('demand_forecast', 'Demand Forecast'),
        ('churn_prediction', 'Churn Prediction'),
        ('product_recommendation', 'Product Recommendation'),
        ('inventory_optimization', 'Inventory Optimization'),
        ('anomaly_detection', 'Anomaly Detection'),
    ]
    
    model_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    model_type = models.CharField(max_length=50, choices=MODEL_TYPE_CHOICES, db_index=True)
    version = models.CharField(max_length=20)
    file_path = models.CharField(max_length=500)
    parameters = models.JSONField(default=dict)
    metrics = models.JSONField(default=dict)  # accuracy, precision, recall, RMSE, etc.
    trained_at = models.DateTimeField(auto_now_add=True, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)
    training_data_size = models.IntegerField()
    training_duration = models.IntegerField()  # seconds
    
    class Meta:
        db_table = 'ml_models'
        ordering = ['-trained_at']
        indexes = [
            models.Index(fields=['model_type', 'is_active', 'trained_at']),
        ]
    
    def __str__(self):
        return f"{self.get_model_type_display()} v{self.version}"


class Prediction(models.Model):
    """
    ML prediction logging
    """
    prediction_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    model = models.ForeignKey(MLModel, on_delete=models.CASCADE, related_name='predictions')
    prediction_type = models.CharField(max_length=50, db_index=True)
    input_data = models.JSONField()
    prediction = models.JSONField()
    confidence = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    actual_value = models.JSONField(null=True, blank=True)  # For evaluation
    error = models.FloatField(null=True, blank=True)
    
    class Meta:
        db_table = 'ml_predictions'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['prediction_type', 'created_at']),
            models.Index(fields=['model', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.prediction_type} - {self.created_at}"
    
    def calculate_error(self):
        """Calculate prediction error if actual value is available"""
        if self.actual_value is not None:
            predicted = self.prediction.get('value', 0)
            actual = self.actual_value.get('value', 0)
            self.error = abs(predicted - actual)
            self.save(update_fields=['error'])
