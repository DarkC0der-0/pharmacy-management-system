"""
Inventory analytics service
"""
import logging
import pandas as pd
import numpy as np
from datetime import timedelta
from django.db.models import Sum, Count, F
from django.utils import timezone

logger = logging.getLogger(__name__)


class InventoryAnalytics:
    """
    Inventory analytics and optimization
    """
    
    def abc_classification(self):
        """
        ABC classification (Pareto 80/20 analysis)
        
        Returns:
            dict with A, B, C classifications
        """
        try:
            from apps.core.models import Product, SaleItem
            
            # Get annual consumption value
            one_year_ago = timezone.now().date() - timedelta(days=365)
            
            items = SaleItem.objects.filter(
                sale__sale_date__gte=one_year_ago
            ).values('product_id').annotate(
                annual_value=Sum(F('quantity') * F('unit_price')),
                annual_quantity=Sum('quantity')
            )
            
            df = pd.DataFrame(list(items))
            
            if df.empty:
                return {'classification': {'A': {'products': 0}, 'B': {'products': 0}, 'C': {'products': 0}}}
            
            # Get product details
            product_ids = df['product_id'].tolist()
            products = Product.objects.filter(id__in=product_ids).values('id', 'name', 'category')
            products_df = pd.DataFrame(list(products))
            
            df = df.merge(products_df, left_on='product_id', right_on='id', how='left')
            
            # Sort by value
            df = df.sort_values('annual_value', ascending=False)
            
            # Calculate cumulative percentage
            df['cumulative_value'] = df['annual_value'].cumsum()
            total_value = df['annual_value'].sum()
            df['cumulative_percentage'] = (df['cumulative_value'] / total_value) * 100
            
            # Classify
            df['class'] = 'C'
            df.loc[df['cumulative_percentage'] <= 80, 'class'] = 'A'
            df.loc[(df['cumulative_percentage'] > 80) & (df['cumulative_percentage'] <= 95), 'class'] = 'B'
            
            # Aggregate by class
            classification = {}
            for cls in ['A', 'B', 'C']:
                class_df = df[df['class'] == cls]
                classification[cls] = {
                    'products': len(class_df),
                    'value_percentage': float((class_df['annual_value'].sum() / total_value) * 100),
                    'items': class_df[['product_id', 'name', 'annual_value', 'annual_quantity']].to_dict('records')[:20]
                }
            
            return {'classification': classification}
            
        except Exception as e:
            logger.error(f"Error in ABC classification: {str(e)}", exc_info=True)
            raise
    
    def turnover_analysis(self, period_days=365):
        """
        Inventory turnover analysis
        
        Args:
            period_days: Analysis period
            
        Returns:
            dict with turnover metrics
        """
        try:
            from apps.core.models import Product, SaleItem, Batch
            
            start_date = timezone.now().date() - timedelta(days=period_days)
            
            # Get sales
            sales = SaleItem.objects.filter(
                sale__sale_date__gte=start_date
            ).values('product_id').annotate(
                units_sold=Sum('quantity')
            )
            
            sales_df = pd.DataFrame(list(sales))
            
            if sales_df.empty:
                return {'products': []}
            
            # Get current inventory
            inventory = Batch.objects.filter(
                is_active=True
            ).values('product_id').annotate(
                current_stock=Sum('quantity')
            )
            
            inventory_df = pd.DataFrame(list(inventory))
            
            # Merge
            df = sales_df.merge(inventory_df, on='product_id', how='left')
            df['current_stock'] = df['current_stock'].fillna(0)
            
            # Calculate turnover ratio
            df['avg_inventory'] = df['current_stock']  # Simplified
            df['turnover_ratio'] = df['units_sold'] / df['avg_inventory'].replace(0, 1)
            df['days_of_inventory'] = period_days / df['turnover_ratio'].replace(0, 1)
            
            # Classify
            df['movement'] = 'Normal'
            df.loc[df['turnover_ratio'] > 10, 'movement'] = 'Fast-moving'
            df.loc[df['turnover_ratio'] < 2, 'movement'] = 'Slow-moving'
            
            # Get product names
            product_ids = df['product_id'].tolist()
            products = Product.objects.filter(id__in=product_ids).values('id', 'name')
            products_df = pd.DataFrame(list(products))
            
            df = df.merge(products_df, left_on='product_id', right_on='id', how='left')
            
            result = df.to_dict('records')
            for record in result:
                record['turnover_ratio'] = float(record['turnover_ratio'])
                record['days_of_inventory'] = float(record['days_of_inventory'])
            
            return {'products': result}
            
        except Exception as e:
            logger.error(f"Error in turnover analysis: {str(e)}", exc_info=True)
            raise
    
    def stock_optimization(self, product_id=None):
        """
        Calculate optimal stock levels (EOQ, reorder point)
        
        Args:
            product_id: Optional specific product
            
        Returns:
            dict with optimization recommendations
        """
        try:
            from apps.core.models import Product, SaleItem
            
            # Get demand data
            ninety_days_ago = timezone.now().date() - timedelta(days=90)
            
            query = SaleItem.objects.filter(sale__sale_date__gte=ninety_days_ago)
            
            if product_id:
                query = query.filter(product_id=product_id)
            
            demand = query.values('product_id').annotate(
                total_demand=Sum('quantity'),
                avg_daily_demand=Sum('quantity') / 90
            )
            
            df = pd.DataFrame(list(demand))
            
            if df.empty:
                return {'recommendations': []}
            
            # EOQ calculation (simplified)
            # EOQ = sqrt((2 * D * S) / H)
            # D = annual demand, S = ordering cost, H = holding cost
            
            df['annual_demand'] = df['avg_daily_demand'] * 365
            ordering_cost = 50  # Placeholder
            holding_cost_rate = 0.25  # 25% of item cost
            
            # Simplified EOQ
            df['eoq'] = np.sqrt((2 * df['annual_demand'] * ordering_cost) / (10 * holding_cost_rate))
            
            # Reorder point = (avg daily demand * lead time) + safety stock
            lead_time_days = 7
            service_level_z = 1.65  # 95% service level
            df['std_demand'] = df['avg_daily_demand'] * 0.3  # Simplified
            
            df['safety_stock'] = service_level_z * df['std_demand'] * np.sqrt(lead_time_days)
            df['reorder_point'] = (df['avg_daily_demand'] * lead_time_days) + df['safety_stock']
            
            result = df.to_dict('records')
            for record in result:
                record['eoq'] = float(record['eoq'])
                record['reorder_point'] = float(record['reorder_point'])
                record['safety_stock'] = float(record['safety_stock'])
                record['avg_daily_demand'] = float(record['avg_daily_demand'])
            
            return {'recommendations': result}
            
        except Exception as e:
            logger.error(f"Error in stock optimization: {str(e)}", exc_info=True)
            raise
    
    def expiry_analysis(self):
        """
        Analyze products near expiry
        
        Returns:
            dict with at-risk inventory
        """
        try:
            from apps.core.models import Batch
            
            today = timezone.now().date()
            thirty_days = today + timedelta(days=30)
            
            # Get batches expiring soon
            batches = Batch.objects.filter(
                expiry_date__lte=thirty_days,
                expiry_date__gte=today,
                is_active=True,
                quantity__gt=0
            ).select_related('product')
            
            data = []
            for batch in batches:
                days_to_expiry = (batch.expiry_date - today).days
                data.append({
                    'batch_id': str(batch.id),
                    'product_id': str(batch.product_id),
                    'product_name': batch.product.name if hasattr(batch, 'product') else 'Unknown',
                    'quantity': batch.quantity,
                    'expiry_date': batch.expiry_date.isoformat(),
                    'days_to_expiry': days_to_expiry,
                    'estimated_loss': float(batch.quantity * 10)  # Placeholder cost
                })
            
            df = pd.DataFrame(data)
            
            if df.empty:
                return {'at_risk_items': [], 'total_potential_loss': 0}
            
            total_loss = df['estimated_loss'].sum()
            
            return {
                'at_risk_items': df.to_dict('records'),
                'total_potential_loss': float(total_loss)
            }
            
        except Exception as e:
            logger.error(f"Error in expiry analysis: {str(e)}", exc_info=True)
            raise


# Singleton instance
inventory_analytics = InventoryAnalytics()
