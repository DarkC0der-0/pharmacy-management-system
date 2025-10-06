"""
Django admin for ML
"""
from django.contrib import admin
from django.utils.html import format_html
from .models import MLModel, Prediction


@admin.register(MLModel)
class MLModelAdmin(admin.ModelAdmin):
    list_display = ['model_id', 'model_type', 'version', 'status_badge', 'accuracy_display', 'trained_at']
    list_filter = ['model_type', 'is_active', 'trained_at']
    search_fields = ['model_id', 'version']
    readonly_fields = ['model_id', 'trained_at', 'training_duration']
    
    fieldsets = (
        ('Model Info', {
            'fields': ('model_id', 'model_type', 'version', 'is_active')
        }),
        ('Files', {
            'fields': ('file_path',)
        }),
        ('Training', {
            'fields': ('parameters', 'training_data_size', 'training_duration', 'trained_at')
        }),
        ('Metrics', {
            'fields': ('metrics',)
        }),
    )
    
    def status_badge(self, obj):
        if obj.is_active:
            return format_html('<span style="background-color: #28a745; color: white; padding: 3px 10px; border-radius: 3px;">Active</span>')
        return format_html('<span style="background-color: #6c757d; color: white; padding: 3px 10px; border-radius: 3px;">Inactive</span>')
    status_badge.short_description = 'Status'
    
    def accuracy_display(self, obj):
        accuracy = obj.metrics.get('accuracy', 0)
        return f"{accuracy:.2f}%"
    accuracy_display.short_description = 'Accuracy'


@admin.register(Prediction)
class PredictionAdmin(admin.ModelAdmin):
    list_display = ['prediction_id', 'prediction_type', 'model', 'confidence', 'created_at', 'error']
    list_filter = ['prediction_type', 'created_at']
    search_fields = ['prediction_id']
    readonly_fields = ['prediction_id', 'created_at']
    
    fieldsets = (
        ('Prediction Info', {
            'fields': ('prediction_id', 'model', 'prediction_type', 'confidence', 'created_at')
        }),
        ('Data', {
            'fields': ('input_data', 'prediction')
        }),
        ('Evaluation', {
            'fields': ('actual_value', 'error'),
            'classes': ('collapse',)
        }),
    )


admin.site.site_header = "Pharmacy ML System"
