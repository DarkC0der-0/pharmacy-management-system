"""
Cache warming utilities
"""
import logging
from django.core.cache import cache
from datetime import datetime, timedelta
from django.utils import timezone

logger = logging.getLogger(__name__)


class CacheWarmer:
    """
    Warm up cache with frequently accessed data
    """
    
    def warm_products(self):
        """Cache all active products"""
        try:
            from apps.core.models import Product
            
            products = Product.objects.filter(is_active=True)
            count = 0
            
            for product in products:
                cache_key = f"product:{product.id}"
                cache.set(cache_key, product, 3600)
                count += 1
            
            logger.info(f"Warmed {count} products in cache")
            return count
        except Exception as e:
            logger.error(f"Error warming products: {str(e)}")
            return 0
    
    def warm_analytics(self):
        """Pre-calculate and cache analytics"""
        try:
            from apps.analytics.services.sales import sales_analytics
            
            end_date = timezone.now().date()
            start_date = end_date - timedelta(days=30)
            
            # Cache sales trends
            trends = sales_analytics.get_trends('daily', start_date, end_date)
            cache.set('analytics:sales:trends:daily', trends, 3600)
            
            # Cache top products
            top_products = sales_analytics.get_top_products('revenue', 20, 30)
            cache.set('analytics:top_products', top_products, 3600)
            
            logger.info("Warmed analytics cache")
            return 2
        except Exception as e:
            logger.error(f"Error warming analytics: {str(e)}")
            return 0
    
    def warm_ml_predictions(self):
        """Cache ML predictions for top products"""
        try:
            # Get top products
            from apps.core.models import Product
            
            top_products = Product.objects.filter(is_active=True).order_by('-sales_count')[:100]
            count = 0
            
            for product in top_products:
                # Cache placeholder predictions
                predictions = {'product_id': str(product.id), 'forecast': []}
                cache.set(f"ml:forecast:{product.id}", predictions, 3600)
                count += 1
            
            logger.info(f"Warmed {count} ML predictions in cache")
            return count
        except Exception as e:
            logger.error(f"Error warming ML predictions: {str(e)}")
            return 0
    
    def warm_all(self):
        """Warm all caches"""
        total = 0
        total += self.warm_products()
        total += self.warm_analytics()
        total += self.warm_ml_predictions()
        
        logger.info(f"Total cache entries warmed: {total}")
        return total


# Singleton instance
cache_warmer = CacheWarmer()
