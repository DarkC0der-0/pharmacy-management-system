"""
Data fetching for ML models
"""
import logging
import pandas as pd
from django.db.models import Sum, Count, Avg, Max, Min
from datetime import timedelta
from django.utils import timezone

logger = logging.getLogger(__name__)


class DataFetcher:
    """
    Fetch data from database for ML models
    """
    
    def fetch_sales_history(self, product_id=None, days=365):
        """Fetch sales history"""
        try:
            from apps.core.models import Sale, SaleItem
            
            start_date = timezone.now().date() - timedelta(days=days)
            
            query = SaleItem.objects.filter(sale__sale_date__gte=start_date)
            
            if product_id:
                query = query.filter(product_id=product_id)
            
            data = query.values('sale__sale_date', 'product_id').annotate(
                demand=Sum('quantity')
            ).order_by('sale__sale_date')
            
            df = pd.DataFrame(list(data))
            if not df.empty:
                df.rename(columns={'sale__sale_date': 'date'}, inplace=True)
            
            return df
            
        except Exception as e:
            logger.error(f"Error fetching sales history: {str(e)}", exc_info=True)
            return pd.DataFrame()
    
    def fetch_customer_data(self, customer_id=None):
        """Fetch customer data"""
        try:
            from apps.core.models import Sale
            
            query = Sale.objects.all()
            
            if customer_id:
                query = query.filter(customer_id=customer_id)
            
            customer_data = query.values('customer_id').annotate(
                purchase_count=Count('id'),
                total_spent=Sum('total_amount'),
                last_purchase=Max('sale_date'),
                first_purchase=Min('sale_date')
            )
            
            df = pd.DataFrame(list(customer_data))
            
            if not df.empty:
                # Calculate additional features
                today = timezone.now().date()
                df['days_since_last_purchase'] = (today - pd.to_datetime(df['last_purchase']).dt.date).dt.days
                df['tenure_months'] = ((today - pd.to_datetime(df['first_purchase']).dt.date).dt.days / 30).astype(int)
                df['unique_products'] = 5  # Placeholder
            
            return df
            
        except Exception as e:
            logger.error(f"Error fetching customer data: {str(e)}", exc_info=True)
            return pd.DataFrame()
    
    def fetch_inventory_data(self):
        """Fetch inventory data"""
        try:
            from apps.core.models import Batch, Product
            
            inventory = Batch.objects.filter(is_active=True).values('product_id').annotate(
                current_stock=Sum('quantity')
            )
            
            df = pd.DataFrame(list(inventory))
            
            return df
            
        except Exception as e:
            logger.error(f"Error fetching inventory data: {str(e)}", exc_info=True)
            return pd.DataFrame()


# Singleton instance
data_fetcher = DataFetcher()
