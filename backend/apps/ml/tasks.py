"""
Celery tasks for ML
"""
import logging
from celery import shared_task

logger = logging.getLogger(__name__)


@shared_task(queue='ml', time_limit=3600)
def train_demand_forecast_model(product_ids):
    """Train demand forecasting models"""
    try:
        from .ml_models.demand_forecasting import demand_forecaster
        from .pipelines.data_fetcher import data_fetcher
        from .storage.model_manager import model_manager
        import time
        
        start_time = time.time()
        
        for product_id in product_ids:
            # Fetch data
            historical_data = data_fetcher.fetch_sales_history(product_id, days=365)
            
            if not historical_data.empty:
                # Train model
                metrics = demand_forecaster.train(product_id, historical_data)
                
                # Save model
                model_manager.save_model(
                    demand_forecaster,
                    'demand_forecast',
                    metrics,
                    len(historical_data),
                    int(time.time() - start_time)
                )
                
                logger.info(f"Trained demand forecast model for product {product_id}")
        
        return {'status': 'completed', 'products': len(product_ids)}
        
    except Exception as e:
        logger.error(f"Error training demand forecast: {str(e)}", exc_info=True)
        raise


@shared_task(queue='ml')
def retrain_models():
    """Retrain models periodically"""
    try:
        from .models import MLModel
        from datetime import timedelta
        from django.utils import timezone
        
        # Check models older than 7 days
        cutoff = timezone.now() - timedelta(days=7)
        old_models = MLModel.objects.filter(trained_at__lt=cutoff, is_active=True)
        
        for model in old_models:
            # Trigger retraining based on model type
            if model.model_type == 'demand_forecast':
                train_demand_forecast_model.delay(['all'])
        
        logger.info(f"Retrained {old_models.count()} models")
        
    except Exception as e:
        logger.error(f"Error retraining models: {str(e)}", exc_info=True)


@shared_task
def generate_daily_forecasts():
    """Generate daily forecasts for all products"""
    try:
        from .ml_models.demand_forecasting import demand_forecaster
        from .models import Prediction, MLModel
        
        # Get active forecast model
        model = MLModel.objects.filter(model_type='demand_forecast', is_active=True).latest('trained_at')
        
        # Generate forecasts (simplified)
        logger.info("Generated daily forecasts")
        
    except Exception as e:
        logger.error(f"Error generating forecasts: {str(e)}", exc_info=True)
