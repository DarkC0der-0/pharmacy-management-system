"""
Customer churn prediction and segmentation
"""
import logging
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from imblearn.over_sampling import SMOTE

logger = logging.getLogger(__name__)


class ChurnPredictor:
    """
    Customer churn prediction with Random Forest
    """
    
    def __init__(self):
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.scaler = StandardScaler()
        self.feature_names = []
    
    def engineer_features(self, customer_data):
        """Create features for churn prediction"""
        features = pd.DataFrame()
        
        # Recency (days since last purchase)
        features['recency'] = customer_data['days_since_last_purchase']
        
        # Frequency (purchases per month)
        features['frequency'] = customer_data['purchase_count'] / customer_data['tenure_months'].replace(0, 1)
        
        # Monetary (average order value)
        features['monetary'] = customer_data['total_spent'] / customer_data['purchase_count'].replace(0, 1)
        
        # Tenure
        features['tenure'] = customer_data['tenure_months']
        
        # Product diversity
        features['product_diversity'] = customer_data['unique_products']
        
        # Engagement metrics
        features['email_open_rate'] = customer_data.get('email_open_rate', 0)
        features['sms_response_rate'] = customer_data.get('sms_response_rate', 0)
        
        # Days between purchases
        features['avg_days_between_purchases'] = customer_data.get('avg_days_between_purchases', 30)
        
        self.feature_names = features.columns.tolist()
        
        return features
    
    def train(self, customer_data, labels):
        """
        Train churn prediction model
        
        Args:
            customer_data: DataFrame with customer features
            labels: Churn labels (0/1)
            
        Returns:
            dict with metrics
        """
        try:
            # Engineer features
            X = self.engineer_features(customer_data)
            y = labels
            
            # Handle class imbalance with SMOTE
            smote = SMOTE(random_state=42)
            X_resampled, y_resampled = smote.fit_resample(X, y)
            
            # Scale features
            X_scaled = self.scaler.fit_transform(X_resampled)
            
            # Train model
            self.model.fit(X_scaled, y_resampled)
            
            # Feature importance
            feature_importance = dict(zip(self.feature_names, self.model.feature_importances_))
            
            # Calculate metrics
            accuracy = self.model.score(X_scaled, y_resampled)
            
            metrics = {
                'accuracy': float(accuracy),
                'feature_importance': {k: float(v) for k, v in feature_importance.items()}
            }
            
            logger.info(f"Churn model trained: {metrics}")
            
            return metrics
            
        except Exception as e:
            logger.error(f"Error training churn predictor: {str(e)}", exc_info=True)
            raise
    
    def predict(self, customer_id, customer_data):
        """
        Predict churn probability
        
        Args:
            customer_id: Customer ID
            customer_data: Customer features
            
        Returns:
            dict with prediction and recommendations
        """
        try:
            # Engineer features
            X = self.engineer_features(pd.DataFrame([customer_data]))
            
            # Scale
            X_scaled = self.scaler.transform(X)
            
            # Predict
            churn_prob = self.model.predict_proba(X_scaled)[0][1]
            
            # Get feature importance for this prediction
            feature_values = X.iloc[0].to_dict()
            feature_importance = self.model.feature_importances_
            
            factors = []
            for i, feature in enumerate(self.feature_names):
                factors.append({
                    'factor': feature,
                    'value': float(feature_values[feature]),
                    'impact': float(feature_importance[i])
                })
            
            # Sort by impact
            factors = sorted(factors, key=lambda x: abs(x['impact']), reverse=True)
            
            # Determine risk level
            if churn_prob < 0.3:
                risk_level = 'low'
            elif churn_prob < 0.6:
                risk_level = 'medium'
            else:
                risk_level = 'high'
            
            # Generate recommendations
            recommendations = self.generate_recommendations(churn_prob, factors)
            
            return {
                'churn_probability': float(churn_prob),
                'risk_level': risk_level,
                'factors': factors[:5],  # Top 5 factors
                'recommendations': recommendations
            }
            
        except Exception as e:
            logger.error(f"Error predicting churn: {str(e)}", exc_info=True)
            raise
    
    def generate_recommendations(self, churn_prob, factors):
        """Generate recommendations based on churn probability"""
        recommendations = []
        
        if churn_prob > 0.6:
            recommendations.append("Send personalized re-engagement email")
            recommendations.append("Offer exclusive loyalty discount (20% off)")
            recommendations.append("Schedule personal call from account manager")
        elif churn_prob > 0.3:
            recommendations.append("Send re-engagement email")
            recommendations.append("Offer loyalty discount (10% off)")
            recommendations.append("Highlight new products")
        else:
            recommendations.append("Continue regular engagement")
            recommendations.append("Invite to loyalty program")
        
        # Add specific recommendations based on top factors
        top_factor = factors[0]['factor']
        if top_factor == 'recency' and factors[0]['value'] > 60:
            recommendations.append("Customer hasn't purchased in 60+ days - urgent action needed")
        elif top_factor == 'frequency' and factors[0]['value'] < 0.5:
            recommendations.append("Low purchase frequency - send product recommendations")
        
        return recommendations


class CustomerSegmenter:
    """
    Customer segmentation with KMeans
    """
    
    def __init__(self, n_clusters=5):
        self.model = KMeans(n_clusters=n_clusters, random_state=42)
        self.scaler = StandardScaler()
        self.segment_names = ['High Value', 'Regular', 'Occasional', 'New', 'At Risk']
    
    def train(self, customer_data):
        """Train segmentation model"""
        try:
            # Engineer features
            features = pd.DataFrame({
                'recency': customer_data['days_since_last_purchase'],
                'frequency': customer_data['purchase_count'],
                'monetary': customer_data['total_spent']
            })
            
            # Normalize
            X_scaled = self.scaler.fit_transform(features)
            
            # Train KMeans
            self.model.fit(X_scaled)
            
            logger.info("Customer segmentation model trained")
            
            return {'n_clusters': self.model.n_clusters}
            
        except Exception as e:
            logger.error(f"Error training segmenter: {str(e)}", exc_info=True)
            raise
    
    def predict(self, customer_id, customer_data):
        """Predict customer segment"""
        try:
            features = pd.DataFrame([{
                'recency': customer_data['days_since_last_purchase'],
                'frequency': customer_data['purchase_count'],
                'monetary': customer_data['total_spent']
            }])
            
            X_scaled = self.scaler.transform(features)
            segment = self.model.predict(X_scaled)[0]
            
            return {
                'segment': self.segment_names[segment],
                'segment_id': int(segment)
            }
            
        except Exception as e:
            logger.error(f"Error predicting segment: {str(e)}", exc_info=True)
            raise


# Singleton instances
churn_predictor = ChurnPredictor()
customer_segmenter = CustomerSegmenter()
