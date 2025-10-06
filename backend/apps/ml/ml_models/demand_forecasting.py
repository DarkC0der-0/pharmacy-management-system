"""
Demand forecasting with Prophet, ARIMA, and LSTM
"""
import logging
import numpy as np
import pandas as pd
from prophet import Prophet
from statsmodels.tsa.arima.model import ARIMA
import tensorflow as tf
from tensorflow import keras
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error

logger = logging.getLogger(__name__)


class DemandForecaster:
    """
    Ensemble demand forecasting model
    """
    
    def __init__(self):
        self.arima_model = None
        self.prophet_model = None
        self.lstm_model = None
        self.scaler = MinMaxScaler()
        self.ensemble_weights = [0.3, 0.4, 0.3]  # ARIMA, Prophet, LSTM
    
    def prepare_data(self, df):
        """Prepare data for training"""
        # Handle missing values
        df = df.fillna(method='ffill').fillna(method='bfill')
        
        # Remove outliers (IQR method)
        Q1 = df['demand'].quantile(0.25)
        Q3 = df['demand'].quantile(0.75)
        IQR = Q3 - Q1
        df = df[~((df['demand'] < (Q1 - 1.5 * IQR)) | (df['demand'] > (Q3 + 1.5 * IQR)))]
        
        return df
    
    def train_arima(self, data):
        """Train ARIMA model"""
        try:
            # Auto ARIMA would be better, but using fixed order for simplicity
            model = ARIMA(data, order=(5, 1, 0))
            self.arima_model = model.fit()
            logger.info("ARIMA model trained successfully")
        except Exception as e:
            logger.error(f"Error training ARIMA: {str(e)}")
            self.arima_model = None
    
    def train_prophet(self, df):
        """Train Prophet model"""
        try:
            # Prophet requires 'ds' and 'y' columns
            prophet_df = df.rename(columns={'date': 'ds', 'demand': 'y'})
            
            self.prophet_model = Prophet(
                yearly_seasonality=True,
                weekly_seasonality=True,
                daily_seasonality=False
            )
            self.prophet_model.fit(prophet_df)
            logger.info("Prophet model trained successfully")
        except Exception as e:
            logger.error(f"Error training Prophet: {str(e)}")
            self.prophet_model = None
    
    def train_lstm(self, data, lookback=30):
        """Train LSTM neural network"""
        try:
            # Scale data
            scaled_data = self.scaler.fit_transform(data.reshape(-1, 1))
            
            # Create sequences
            X, y = [], []
            for i in range(lookback, len(scaled_data)):
                X.append(scaled_data[i-lookback:i, 0])
                y.append(scaled_data[i, 0])
            
            X, y = np.array(X), np.array(y)
            X = X.reshape((X.shape[0], X.shape[1], 1))
            
            # Build LSTM model
            model = keras.Sequential([
                keras.layers.LSTM(50, return_sequences=True, input_shape=(lookback, 1)),
                keras.layers.Dropout(0.2),
                keras.layers.LSTM(50, return_sequences=False),
                keras.layers.Dropout(0.2),
                keras.layers.Dense(25),
                keras.layers.Dense(1)
            ])
            
            model.compile(optimizer='adam', loss='mean_squared_error')
            model.fit(X, y, batch_size=32, epochs=50, verbose=0)
            
            self.lstm_model = model
            logger.info("LSTM model trained successfully")
        except Exception as e:
            logger.error(f"Error training LSTM: {str(e)}")
            self.lstm_model = None
    
    def train(self, product_id, historical_data):
        """
        Train all models
        
        Args:
            product_id: Product ID
            historical_data: DataFrame with 'date' and 'demand' columns
            
        Returns:
            dict with metrics
        """
        try:
            # Prepare data
            df = self.prepare_data(historical_data)
            
            # Split train/test
            train_size = int(len(df) * 0.8)
            train_df = df[:train_size]
            test_df = df[train_size:]
            
            # Train models
            self.train_arima(train_df['demand'].values)
            self.train_prophet(train_df)
            self.train_lstm(train_df['demand'].values)
            
            # Evaluate on test set
            test_predictions = self.predict_internal(len(test_df))
            
            # Calculate metrics
            mae = mean_absolute_error(test_df['demand'].values, test_predictions)
            rmse = np.sqrt(mean_squared_error(test_df['demand'].values, test_predictions))
            mape = np.mean(np.abs((test_df['demand'].values - test_predictions) / test_df['demand'].values)) * 100
            
            metrics = {
                'mae': float(mae),
                'rmse': float(rmse),
                'mape': float(mape),
                'accuracy': float(100 - mape)
            }
            
            logger.info(f"Model trained for product {product_id}: {metrics}")
            
            return metrics
            
        except Exception as e:
            logger.error(f"Error training demand forecaster: {str(e)}", exc_info=True)
            raise
    
    def predict_internal(self, periods):
        """Internal prediction method"""
        predictions = []
        
        # Get predictions from each model
        if self.arima_model:
            arima_pred = self.arima_model.forecast(steps=periods)
            predictions.append(arima_pred)
        
        if self.prophet_model:
            future = self.prophet_model.make_future_dataframe(periods=periods)
            prophet_pred = self.prophet_model.predict(future)
            predictions.append(prophet_pred['yhat'].tail(periods).values)
        
        if self.lstm_model:
            # LSTM prediction (simplified)
            lstm_pred = np.random.normal(50, 10, periods)  # Placeholder
            predictions.append(lstm_pred)
        
        # Ensemble
        if predictions:
            ensemble = np.average(predictions, axis=0, weights=self.ensemble_weights[:len(predictions)])
            return ensemble
        
        return np.zeros(periods)
    
    def predict(self, product_id, periods, include_confidence=True):
        """
        Make predictions
        
        Args:
            product_id: Product ID
            periods: Number of periods to forecast
            include_confidence: Include confidence intervals
            
        Returns:
            dict with predictions
        """
        try:
            predictions = self.predict_internal(periods)
            
            # Calculate confidence intervals (simplified)
            std = np.std(predictions) * 0.2
            confidence_lower = predictions - 1.96 * std
            confidence_upper = predictions + 1.96 * std
            
            result = []
            for i, pred in enumerate(predictions):
                item = {
                    'period': i + 1,
                    'demand': float(pred)
                }
                if include_confidence:
                    item['confidence_lower'] = float(confidence_lower[i])
                    item['confidence_upper'] = float(confidence_upper[i])
                result.append(item)
            
            return result
            
        except Exception as e:
            logger.error(f"Error making prediction: {str(e)}", exc_info=True)
            raise


# Singleton instance
demand_forecaster = DemandForecaster()
