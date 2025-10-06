"""
ML model storage and versioning
"""
import logging
import joblib
import os
from django.conf import settings
from ..models import MLModel

logger = logging.getLogger(__name__)


class ModelManager:
    """
    Manage ML model storage and versioning
    """
    
    def __init__(self):
        self.models_dir = getattr(settings, 'ML_MODELS_DIR', os.path.join(settings.BASE_DIR, 'models'))
        os.makedirs(self.models_dir, exist_ok=True)
    
    def save_model(self, model, model_type, metrics, training_data_size, training_duration):
        """Save model to disk and database"""
        try:
            # Get version
            version = self.version_model(model_type)
            
            # Save model file
            filename = f"{model_type}_v{version}.joblib"
            file_path = os.path.join(self.models_dir, filename)
            joblib.dump(model, file_path)
            
            # Create database record
            ml_model = MLModel.objects.create(
                model_type=model_type,
                version=version,
                file_path=file_path,
                parameters={},
                metrics=metrics,
                training_data_size=training_data_size,
                training_duration=training_duration,
                is_active=True
            )
            
            # Deactivate old models
            MLModel.objects.filter(
                model_type=model_type,
                is_active=True
            ).exclude(model_id=ml_model.model_id).update(is_active=False)
            
            logger.info(f"Model saved: {model_type} v{version}")
            
            return str(ml_model.model_id)
            
        except Exception as e:
            logger.error(f"Error saving model: {str(e)}", exc_info=True)
            raise
    
    def load_model(self, model_id=None, model_type=None):
        """Load model from disk"""
        try:
            if model_id:
                ml_model = MLModel.objects.get(model_id=model_id)
            elif model_type:
                ml_model = MLModel.objects.filter(model_type=model_type, is_active=True).latest('trained_at')
            else:
                raise ValueError("Either model_id or model_type must be provided")
            
            model = joblib.load(ml_model.file_path)
            
            return model, ml_model
            
        except Exception as e:
            logger.error(f"Error loading model: {str(e)}", exc_info=True)
            raise
    
    def version_model(self, model_type):
        """Generate version number"""
        try:
            latest = MLModel.objects.filter(model_type=model_type).order_by('-trained_at').first()
            
            if latest:
                # Parse version (e.g., "v1.2" -> 1.2)
                version_num = float(latest.version.replace('v', ''))
                new_version = f"v{version_num + 0.1:.1f}"
            else:
                new_version = "v1.0"
            
            return new_version
            
        except Exception as e:
            logger.error(f"Error versioning model: {str(e)}", exc_info=True)
            return "v1.0"


# Singleton instance
model_manager = ModelManager()
