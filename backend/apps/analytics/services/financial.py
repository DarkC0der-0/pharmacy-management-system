"""
Financial analytics service
"""
import logging
import pandas as pd
import numpy as np
from datetime import timedelta
from django.db.models import Sum, Count, F, Q
from django.utils import timezone

logger = logging.getLogger(__name__)


class FinancialAnalytics:
    """
    Financial analytics and reporting
    """
    
    def profit_margins(self, group_by='product', start_date=None, end_date=None):
        """
        Calculate profit margins
        
        Args:
            group_by: Grouping (product, category, supplier)
            start_date: Start date
            end_date: End date
            
        Returns:
            dict with margin analysis
        """
        try:
            from apps.core.models import SaleItem, Product
            
            if not end_date:
                end_date = timezone.now().date()
            if not start_date:
                start_date = end_date - timedelta(days=30)
            
            # Get sales with cost
            items = SaleItem.objects.filter(
                sale__sale_date__gte=start_date,
                sale__sale_date__lte=end_date
            ).select_related('product')
            
            data = []
            for item in items:
                revenue = float(item.quantity * item.unit_price)
                cost = float(item.quantity * 8)  # Placeholder cost
                profit = revenue - cost
                margin = (profit / revenue * 100) if revenue > 0 else 0
                
                data.append({
                    'product_id': str(item.product_id),
                    'product_name': item.product.name if hasattr(item, 'product') else 'Unknown',
                    'category': item.product.category if hasattr(item, 'product') else 'Unknown',
                    'revenue': revenue,
                    'cost': cost,
                    'profit': profit,
                    'margin': margin
                })
            
            df = pd.DataFrame(data)
            
            if df.empty:
                return {'margins': [], 'total_margin': 0}
            
            # Group by specified dimension
            if group_by == 'product':
                grouped = df.groupby(['product_id', 'product_name']).agg({
                    'revenue': 'sum',
                    'cost': 'sum',
                    'profit': 'sum'
                }).reset_index()
            elif group_by == 'category':
                grouped = df.groupby('category').agg({
                    'revenue': 'sum',
                    'cost': 'sum',
                    'profit': 'sum'
                }).reset_index()
            else:
                grouped = df
            
            grouped['margin'] = (grouped['profit'] / grouped['revenue']) * 100
            
            # Sort by margin
            grouped = grouped.sort_values('margin', ascending=False)
            
            result = grouped.to_dict('records')
            for record in result:
                record['revenue'] = float(record['revenue'])
                record['cost'] = float(record['cost'])
                record['profit'] = float(record['profit'])
                record['margin'] = float(record['margin'])
            
            total_margin = float((df['profit'].sum() / df['revenue'].sum()) * 100) if df['revenue'].sum() > 0 else 0
            
            return {
                'margins': result,
                'total_margin': total_margin
            }
            
        except Exception as e:
            logger.error(f"Error calculating margins: {str(e)}", exc_info=True)
            raise
    
    def revenue_analysis(self, period='monthly'):
        """
        Analyze revenue streams
        
        Args:
            period: Analysis period
            
        Returns:
            dict with revenue breakdown
        """
        try:
            from apps.core.models import Sale
            
            # Get sales
            sales = Sale.objects.all().values('sale_date', 'total_amount', 'payment_method')
            
            df = pd.DataFrame(list(sales))
            
            if df.empty:
                return {'breakdown': []}
            
            df['sale_date'] = pd.to_datetime(df['sale_date'])
            
            # Group by period
            if period == 'monthly':
                df['period'] = df['sale_date'].dt.to_period('M')
            elif period == 'weekly':
                df['period'] = df['sale_date'].dt.to_period('W')
            else:
                df['period'] = df['sale_date'].dt.date
            
            # Aggregate
            revenue = df.groupby('period')['total_amount'].sum().reset_index()
            revenue.columns = ['period', 'revenue']
            
            # Calculate trend
            if len(revenue) > 1:
                revenue['growth'] = revenue['revenue'].pct_change() * 100
            else:
                revenue['growth'] = 0
            
            result = revenue.to_dict('records')
            for record in result:
                record['period'] = str(record['period'])
                record['revenue'] = float(record['revenue'])
                record['growth'] = float(record.get('growth', 0))
            
            return {'breakdown': result}
            
        except Exception as e:
            logger.error(f"Error in revenue analysis: {str(e)}", exc_info=True)
            raise
    
    def cost_analysis(self, group_by='category'):
        """
        Analyze costs
        
        Args:
            group_by: Grouping dimension
            
        Returns:
            dict with cost breakdown
        """
        try:
            from apps.core.models import Product, Purchase
            
            # Get purchases (cost data)
            purchases = Purchase.objects.all().values('product_id', 'quantity', 'unit_cost')
            
            df = pd.DataFrame(list(purchases))
            
            if df.empty:
                return {'costs': []}
            
            df['total_cost'] = df['quantity'] * df['unit_cost']
            
            # Get product details
            product_ids = df['product_id'].unique()
            products = Product.objects.filter(id__in=product_ids).values('id', 'name', 'category')
            products_df = pd.DataFrame(list(products))
            
            df = df.merge(products_df, left_on='product_id', right_on='id', how='left')
            
            # Group
            if group_by == 'category':
                costs = df.groupby('category')['total_cost'].sum().reset_index()
            else:
                costs = df.groupby(['product_id', 'name'])['total_cost'].sum().reset_index()
            
            costs = costs.sort_values('total_cost', ascending=False)
            
            result = costs.to_dict('records')
            for record in result:
                record['total_cost'] = float(record['total_cost'])
            
            return {'costs': result}
            
        except Exception as e:
            logger.error(f"Error in cost analysis: {str(e)}", exc_info=True)
            raise
    
    def cash_flow_projection(self, months=6):
        """
        Project future cash flow
        
        Args:
            months: Number of months to project
            
        Returns:
            dict with projections
        """
        try:
            from apps.core.models import Sale
            
            # Get historical data
            six_months_ago = timezone.now().date() - timedelta(days=180)
            sales = Sale.objects.filter(sale_date__gte=six_months_ago).values('sale_date', 'total_amount')
            
            df = pd.DataFrame(list(sales))
            
            if df.empty:
                return {'projections': []}
            
            df['sale_date'] = pd.to_datetime(df['sale_date'])
            df['month'] = df['sale_date'].dt.to_period('M')
            
            # Monthly revenue
            monthly = df.groupby('month')['total_amount'].sum().reset_index()
            
            # Simple linear projection
            monthly['month_num'] = range(len(monthly))
            
            if len(monthly) > 2:
                # Linear regression
                z = np.polyfit(monthly['month_num'], monthly['total_amount'], 1)
                p = np.poly1d(z)
                
                # Project future months
                future_months = range(len(monthly), len(monthly) + months)
                projections = []
                
                for month_num in future_months:
                    projected_revenue = float(p(month_num))
                    projections.append({
                        'month': month_num - len(monthly) + 1,
                        'projected_revenue': projected_revenue,
                        'projected_expenses': projected_revenue * 0.7,  # Placeholder
                        'projected_cash_flow': projected_revenue * 0.3
                    })
                
                return {'projections': projections}
            else:
                return {'projections': []}
            
        except Exception as e:
            logger.error(f"Error in cash flow projection: {str(e)}", exc_info=True)
            raise


# Singleton instance
financial_analytics = FinancialAnalytics()
