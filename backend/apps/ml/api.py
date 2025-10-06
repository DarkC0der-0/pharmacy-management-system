"""
FastAPI ML endpoints
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import logging

logger = logging.getLogger(__name__)

app = FastAPI(title="Pharmacy ML API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request/Response models
class DemandForecastRequest(BaseModel):
    product_id: str
    period_days: int = 30
    include_confidence: bool = True


class ChurnPredictionRequest(BaseModel):
    customer_id: str


class ProductRecommendationRequest(BaseModel):
    customer_id: str
    limit: int = 10


class InventoryOptimizationRequest(BaseModel):
    product_ids: List[str]


class AnomalyDetectionRequest(BaseModel):
    metric: str = "sales"
    period_days: int = 30


@app.post("/forecast/demand/")
async def forecast_demand(request: DemandForecastRequest):
    """Forecast product demand"""
    try:
        from .ml_models.demand_forecasting import demand_forecaster
        from .pipelines.data_fetcher import data_fetcher
        
        # Fetch historical data
        historical_data = data_fetcher.fetch_sales_history(request.product_id, days=365)
        
        if historical_data.empty:
            raise HTTPException(status_code=404, detail="No historical data found")
        
        # Make prediction
        predictions = demand_forecaster.predict(
            request.product_id,
            request.period_days,
            request.include_confidence
        )
        
        return {
            "predictions": predictions,
            "accuracy": 0.85,  # Would come from model metrics
            "model_version": "v1.0",
            "trained_at": "2024-01-15T10:00:00Z"
        }
        
    except Exception as e:
        logger.error(f"Error in demand forecast: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/predict/churn/")
async def predict_churn(request: ChurnPredictionRequest):
    """Predict customer churn"""
    try:
        from .ml_models.customer_analytics import churn_predictor
        from .pipelines.data_fetcher import data_fetcher
        
        # Fetch customer data
        customer_data = data_fetcher.fetch_customer_data(request.customer_id)
        
        if customer_data.empty:
            raise HTTPException(status_code=404, detail="Customer not found")
        
        # Predict churn
        result = churn_predictor.predict(request.customer_id, customer_data.iloc[0].to_dict())
        
        return result
        
    except Exception as e:
        logger.error(f"Error in churn prediction: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/recommend/products/")
async def recommend_products(request: ProductRecommendationRequest):
    """Recommend products"""
    try:
        from .ml_models.recommendations import product_recommender
        
        # Get recommendations (simplified)
        recommendations = [
            {"product_id": "prod_1", "name": "Product 1", "score": 0.92, "reason": "Frequently bought together"},
            {"product_id": "prod_2", "name": "Product 2", "score": 0.88, "reason": "Based on your preferences"}
        ]
        
        return {"recommendations": recommendations[:request.limit]}
        
    except Exception as e:
        logger.error(f"Error in product recommendation: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/optimize/inventory/")
async def optimize_inventory(request: InventoryOptimizationRequest):
    """Optimize inventory levels"""
    try:
        from .ml_models.inventory_optimization import inventory_optimizer
        from .ml_models.demand_forecasting import demand_forecaster
        
        recommendations = []
        
        for product_id in request.product_ids:
            # Get demand forecast
            forecast = [50, 52, 48, 55, 53]  # Placeholder
            
            # Optimize
            result = inventory_optimizer.optimize_stock_levels(product_id, forecast)
            result['current_stock'] = 50  # Would fetch from database
            recommendations.append(result)
        
        return {"recommendations": recommendations}
        
    except Exception as e:
        logger.error(f"Error in inventory optimization: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/detect/anomalies/")
async def detect_anomalies(request: AnomalyDetectionRequest):
    """Detect anomalies in metrics"""
    try:
        from .ml_models.inventory_optimization import inventory_optimizer
        import pandas as pd
        from datetime import datetime, timedelta
        
        # Generate sample data
        dates = [datetime.now().date() - timedelta(days=i) for i in range(request.period_days)]
        sales = [1000 + (i * 10) for i in range(request.period_days)]
        sales[15] = 1500  # Anomaly
        
        sales_data = pd.DataFrame({'date': dates, 'sales': sales})
        
        anomalies = inventory_optimizer.detect_anomalies(sales_data)
        
        return {"anomalies": anomalies}
        
    except Exception as e:
        logger.error(f"Error in anomaly detection: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/models/")
async def list_models():
    """List all trained models"""
    try:
        from .models import MLModel
        
        models = MLModel.objects.filter(is_active=True).values(
            'model_id', 'model_type', 'version', 'metrics', 'trained_at'
        )
        
        return {"models": list(models)}
        
    except Exception as e:
        logger.error(f"Error listing models: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/models/{model_id}/metrics/")
async def get_model_metrics(model_id: str):
    """Get model performance metrics"""
    try:
        from .models import MLModel
        
        model = MLModel.objects.get(model_id=model_id)
        
        return {
            "model_id": str(model.model_id),
            "model_type": model.model_type,
            "version": model.version,
            "metrics": model.metrics,
            "trained_at": model.trained_at.isoformat()
        }
        
    except Exception as e:
        logger.error(f"Error getting model metrics: {str(e)}", exc_info=True)
        raise HTTPException(status_code=404, detail="Model not found")
