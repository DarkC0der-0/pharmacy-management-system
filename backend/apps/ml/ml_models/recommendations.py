"""
Product recommendation system
"""
import logging
import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from scipy.sparse import csr_matrix

logger = logging.getLogger(__name__)


class ProductRecommender:
    """
    Hybrid product recommendation system
    """
    
    def __init__(self):
        self.user_item_matrix = None
        self.item_similarity_matrix = None
        self.product_features = None
    
    def train(self, purchase_history, product_features):
        """
        Train recommendation model
        
        Args:
            purchase_history: DataFrame with customer_id, product_id, quantity
            product_features: DataFrame with product features
            
        Returns:
            dict with metrics
        """
        try:
            # Create user-item matrix for collaborative filtering
            self.user_item_matrix = purchase_history.pivot_table(
                index='customer_id',
                columns='product_id',
                values='quantity',
                fill_value=0
            )
            
            # Calculate item-item similarity
            item_matrix = self.user_item_matrix.T
            self.item_similarity_matrix = cosine_similarity(item_matrix)
            
            # Store product features for content-based filtering
            self.product_features = product_features
            
            logger.info("Recommendation model trained")
            
            return {
                'n_users': len(self.user_item_matrix),
                'n_products': len(self.user_item_matrix.columns),
                'sparsity': float(1 - (self.user_item_matrix.astype(bool).sum().sum() / self.user_item_matrix.size))
            }
            
        except Exception as e:
            logger.error(f"Error training recommender: {str(e)}", exc_info=True)
            raise
    
    def recommend_collaborative(self, customer_id, limit=10):
        """Collaborative filtering recommendations"""
        try:
            if customer_id not in self.user_item_matrix.index:
                return []
            
            # Get user's purchase history
            user_purchases = self.user_item_matrix.loc[customer_id]
            
            # Find similar items
            scores = {}
            for product_id in user_purchases[user_purchases > 0].index:
                product_idx = self.user_item_matrix.columns.get_loc(product_id)
                similar_scores = self.item_similarity_matrix[product_idx]
                
                for idx, score in enumerate(similar_scores):
                    similar_product = self.user_item_matrix.columns[idx]
                    if similar_product not in user_purchases[user_purchases > 0].index:
                        scores[similar_product] = scores.get(similar_product, 0) + score
            
            # Sort by score
            recommendations = sorted(scores.items(), key=lambda x: x[1], reverse=True)[:limit]
            
            return [{'product_id': str(pid), 'score': float(score), 'method': 'collaborative'} for pid, score in recommendations]
            
        except Exception as e:
            logger.error(f"Error in collaborative filtering: {str(e)}", exc_info=True)
            return []
    
    def recommend_content_based(self, customer_id, purchase_history, limit=10):
        """Content-based filtering recommendations"""
        try:
            # Get customer's purchased products
            customer_products = purchase_history[purchase_history['customer_id'] == customer_id]['product_id'].unique()
            
            if len(customer_products) == 0:
                return []
            
            # Get features of purchased products
            purchased_features = self.product_features[self.product_features['product_id'].isin(customer_products)]
            
            # Calculate similarity with all products
            all_features = self.product_features
            
            # Simple category-based recommendation (simplified)
            preferred_categories = purchased_features['category'].value_counts().index[:3]
            
            recommendations = self.product_features[
                (self.product_features['category'].isin(preferred_categories)) &
                (~self.product_features['product_id'].isin(customer_products))
            ].head(limit)
            
            return [
                {'product_id': str(row['product_id']), 'score': 0.8, 'method': 'content_based'}
                for _, row in recommendations.iterrows()
            ]
            
        except Exception as e:
            logger.error(f"Error in content-based filtering: {str(e)}", exc_info=True)
            return []
    
    def recommend(self, customer_id, purchase_history, limit=10):
        """
        Hybrid recommendations
        
        Args:
            customer_id: Customer ID
            purchase_history: Purchase history DataFrame
            limit: Number of recommendations
            
        Returns:
            list of recommendations
        """
        try:
            # Get collaborative recommendations
            collab_recs = self.recommend_collaborative(customer_id, limit)
            
            # Get content-based recommendations
            content_recs = self.recommend_content_based(customer_id, purchase_history, limit)
            
            # Combine with hybrid approach (weighted)
            all_recs = {}
            
            for rec in collab_recs:
                all_recs[rec['product_id']] = {
                    'score': rec['score'] * 0.6,  # 60% weight for collaborative
                    'reason': 'Customers like you also bought this'
                }
            
            for rec in content_recs:
                if rec['product_id'] in all_recs:
                    all_recs[rec['product_id']]['score'] += rec['score'] * 0.4  # 40% weight for content
                else:
                    all_recs[rec['product_id']] = {
                        'score': rec['score'] * 0.4,
                        'reason': 'Based on your preferences'
                    }
            
            # Sort by score
            sorted_recs = sorted(all_recs.items(), key=lambda x: x[1]['score'], reverse=True)[:limit]
            
            # Format output
            recommendations = []
            for product_id, data in sorted_recs:
                recommendations.append({
                    'product_id': product_id,
                    'score': float(data['score']),
                    'reason': data['reason']
                })
            
            return recommendations
            
        except Exception as e:
            logger.error(f"Error generating recommendations: {str(e)}", exc_info=True)
            raise


# Singleton instance
product_recommender = ProductRecommender()
