"""
Sales analytics service
"""
import logging
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from django.db.models import Sum, Count, Avg, F
from django.utils import timezone

logger = logging.getLogger(__name__)


class SalesAnalytics:
    """
    Sales analytics and reporting
    """
    
    def get_trends(self, period='daily', start_date=None, end_date=None, group_by=None):
        """
        Get sales trends
        
        Args:
            period: Aggregation period (hourly, daily, weekly, monthly)
            start_date: Start date
            end_date: End date
            group_by: Optional grouping (product, category)
            
        Returns:
            dict with trend data and metrics
        """
        try:
            from apps.core.models import Sale
            
            # Default date range
            if not end_date:
                end_date = timezone.now().date()
            if not start_date:
                start_date = end_date - timedelta(days=30)
            
            # Query sales
            sales = Sale.objects.filter(
                sale_date__gte=start_date,
                sale_date__lte=end_date
            ).values(
                'sale_date',
                'total_amount',
                'id'
            )
            
            # Convert to DataFrame
            df = pd.DataFrame(list(sales))
            
            if df.empty:
                return {
                    'data': [],
                    'total_revenue': 0,
                    'total_orders': 0,
                    'avg_order_value': 0,
                    'growth_rate': 0
                }
            
            # Aggregate by period
            df['sale_date'] = pd.to_datetime(df['sale_date'])
            
            if period == 'hourly':
                df['period'] = df['sale_date'].dt.floor('H')
            elif period == 'daily':
                df['period'] = df['sale_date'].dt.date
            elif period == 'weekly':
                df['period'] = df['sale_date'].dt.to_period('W').dt.start_time
            elif period == 'monthly':
                df['period'] = df['sale_date'].dt.to_period('M').dt.start_time
            
            # Group and aggregate
            grouped = df.groupby('period').agg({
                'total_amount': 'sum',
                'id': 'count'
            }).reset_index()
            
            grouped.columns = ['date', 'revenue', 'orders']
            grouped['avg_order_value'] = grouped['revenue'] / grouped['orders']
            
            # Calculate growth rate
            if len(grouped) > 1:
                current_revenue = grouped['revenue'].iloc[-1]
                previous_revenue = grouped['revenue'].iloc[-2]
                growth_rate = ((current_revenue - previous_revenue) / previous_revenue * 100) if previous_revenue > 0 else 0
            else:
                growth_rate = 0
            
            # Convert to records
            data = grouped.to_dict('records')
            for record in data:
                record['date'] = record['date'].isoformat() if hasattr(record['date'], 'isoformat') else str(record['date'])
                record['revenue'] = float(record['revenue'])
                record['avg_order_value'] = float(record['avg_order_value'])
            
            return {
                'data': data,
                'total_revenue': float(df['total_amount'].sum()),
                'total_orders': len(df),
                'avg_order_value': float(df['total_amount'].mean()),
                'growth_rate': float(growth_rate)
            }
            
        except Exception as e:
            logger.error(f"Error getting sales trends: {str(e)}", exc_info=True)
            raise
    
    def get_top_products(self, metric='revenue', top_n=20, period_days=30):
        """
        Get top performing products
        
        Args:
            metric: Metric to rank by (revenue, units, margin)
            top_n: Number of top products
            period_days: Period in days
            
        Returns:
            list of top products
        """
        try:
            from apps.core.models import SaleItem, Product
            
            start_date = timezone.now().date() - timedelta(days=period_days)
            
            # Query sale items
            items = SaleItem.objects.filter(
                sale__sale_date__gte=start_date
            ).values('product_id').annotate(
                revenue=Sum(F('quantity') * F('unit_price')),
                units_sold=Sum('quantity'),
                orders_count=Count('sale_id', distinct=True)
            )
            
            # Convert to DataFrame
            df = pd.DataFrame(list(items))
            
            if df.empty:
                return []
            
            # Get product details
            product_ids = df['product_id'].tolist()
            products = Product.objects.filter(id__in=product_ids).values('id', 'name', 'category')
            products_df = pd.DataFrame(list(products))
            
            # Merge
            df = df.merge(products_df, left_on='product_id', right_on='id', how='left')
            
            # Calculate margin (simplified - would need cost data)
            df['margin'] = 25.0  # Placeholder
            
            # Sort by metric
            if metric == 'revenue':
                df = df.sort_values('revenue', ascending=False)
            elif metric == 'units':
                df = df.sort_values('units_sold', ascending=False)
            elif metric == 'margin':
                df = df.sort_values('margin', ascending=False)
            
            # Get top N
            top_products = df.head(top_n)
            
            # Convert to records
            result = top_products.to_dict('records')
            for record in result:
                record['revenue'] = float(record['revenue'])
                record['margin'] = float(record['margin'])
            
            return result
            
        except Exception as e:
            logger.error(f"Error getting top products: {str(e)}", exc_info=True)
            raise
    
    def calculate_growth_rate(self, current_value, previous_value):
        """Calculate percentage growth rate"""
        if previous_value == 0:
            return 0
        return ((current_value - previous_value) / previous_value) * 100
    
    def get_sales_by_category(self, start_date, end_date):
        """
        Get sales breakdown by category
        
        Args:
            start_date: Start date
            end_date: End date
            
        Returns:
            list of category sales
        """
        try:
            from apps.core.models import SaleItem, Product
            
            # Query sale items with products
            items = SaleItem.objects.filter(
                sale__sale_date__gte=start_date,
                sale__sale_date__lte=end_date
            ).select_related('product')
            
            # Create DataFrame
            data = []
            for item in items:
                data.append({
                    'category': item.product.category if hasattr(item, 'product') else 'Unknown',
                    'revenue': float(item.quantity * item.unit_price)
                })
            
            df = pd.DataFrame(data)
            
            if df.empty:
                return []
            
            # Group by category
            category_sales = df.groupby('category')['revenue'].sum().reset_index()
            category_sales['percentage'] = (category_sales['revenue'] / category_sales['revenue'].sum()) * 100
            
            # Sort by revenue
            category_sales = category_sales.sort_values('revenue', ascending=False)
            
            return category_sales.to_dict('records')
            
        except Exception as e:
            logger.error(f"Error getting sales by category: {str(e)}", exc_info=True)
            raise
    
    def get_hourly_patterns(self, days=30):
        """
        Analyze sales by hour of day
        
        Args:
            days: Number of days to analyze
            
        Returns:
            dict with hourly distribution
        """
        try:
            from apps.core.models import Sale
            
            start_date = timezone.now() - timedelta(days=days)
            
            sales = Sale.objects.filter(
                created_at__gte=start_date
            ).values('created_at', 'total_amount')
            
            df = pd.DataFrame(list(sales))
            
            if df.empty:
                return {'hourly_distribution': []}
            
            df['created_at'] = pd.to_datetime(df['created_at'])
            df['hour'] = df['created_at'].dt.hour
            
            # Group by hour
            hourly = df.groupby('hour').agg({
                'total_amount': ['sum', 'count', 'mean']
            }).reset_index()
            
            hourly.columns = ['hour', 'revenue', 'orders', 'avg_order_value']
            
            # Find peak hour
            peak_hour = hourly.loc[hourly['orders'].idxmax(), 'hour']
            
            result = hourly.to_dict('records')
            for record in result:
                record['revenue'] = float(record['revenue'])
                record['avg_order_value'] = float(record['avg_order_value'])
            
            return {
                'hourly_distribution': result,
                'peak_hour': int(peak_hour)
            }
            
        except Exception as e:
            logger.error(f"Error getting hourly patterns: {str(e)}", exc_info=True)
            raise


# Singleton instance
sales_analytics = SalesAnalytics()
