"""
Customer analytics service
"""
import logging
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from django.db.models import Sum, Count, Max, Min
from django.utils import timezone
from ..models import CustomerSegment

logger = logging.getLogger(__name__)


class CustomerAnalytics:
    """
    Customer analytics and segmentation
    """
    
    def rfm_segmentation(self, reference_date=None):
        """
        RFM (Recency, Frequency, Monetary) segmentation
        
        Args:
            reference_date: Reference date for recency calculation
            
        Returns:
            dict with segments and metrics
        """
        try:
            from apps.core.models import Sale
            
            if reference_date is None:
                reference_date = timezone.now().date()
            
            # Get customer purchase data
            customers = Sale.objects.values('customer_id').annotate(
                last_purchase=Max('sale_date'),
                purchase_count=Count('id'),
                total_spent=Sum('total_amount')
            )
            
            # Convert to DataFrame
            df = pd.DataFrame(list(customers))
            
            if df.empty:
                return {'segments': [], 'total_customers': 0}
            
            # Calculate recency (days since last purchase)
            df['recency'] = (reference_date - pd.to_datetime(df['last_purchase']).dt.date).dt.days
            df['frequency'] = df['purchase_count']
            df['monetary'] = df['total_spent']
            
            # Score each dimension (1-5, 5 being best)
            df['r_score'] = pd.qcut(df['recency'], q=5, labels=[5, 4, 3, 2, 1], duplicates='drop')
            df['f_score'] = pd.qcut(df['frequency'], q=5, labels=[1, 2, 3, 4, 5], duplicates='drop')
            df['m_score'] = pd.qcut(df['monetary'], q=5, labels=[1, 2, 3, 4, 5], duplicates='drop')
            
            # Create RFM score
            df['rfm_score'] = df['r_score'].astype(str) + df['f_score'].astype(str) + df['m_score'].astype(str)
            
            # Determine segment
            df['segment'] = df.apply(
                lambda row: CustomerSegment.get_segment_from_rfm(
                    int(row['r_score']),
                    int(row['f_score']),
                    int(row['m_score'])
                ),
                axis=1
            )
            
            # Save to database
            CustomerSegment.objects.all().delete()  # Clear old segments
            
            for _, row in df.iterrows():
                CustomerSegment.objects.create(
                    customer_id=row['customer_id'],
                    segment_name=row['segment'],
                    rfm_score=row['rfm_score'],
                    recency_score=int(row['r_score']),
                    frequency_score=int(row['f_score']),
                    monetary_score=int(row['m_score']),
                    recency_days=int(row['recency']),
                    frequency_count=int(row['frequency']),
                    monetary_value=float(row['monetary'])
                )
            
            # Aggregate by segment
            segments = df.groupby('segment').agg({
                'customer_id': 'count',
                'monetary': 'mean'
            }).reset_index()
            
            segments.columns = ['name', 'count', 'avg_value']
            segments['percentage'] = (segments['count'] / len(df)) * 100
            
            # Sort by count
            segments = segments.sort_values('count', ascending=False)
            
            result = segments.to_dict('records')
            for record in result:
                record['avg_value'] = float(record['avg_value'])
                record['percentage'] = float(record['percentage'])
            
            return {
                'segments': result,
                'total_customers': len(df)
            }
            
        except Exception as e:
            logger.error(f"Error in RFM segmentation: {str(e)}", exc_info=True)
            raise
    
    def cohort_analysis(self, start_date, cohort_period='monthly'):
        """
        Cohort retention analysis
        
        Args:
            start_date: Analysis start date
            cohort_period: Cohort period (monthly, weekly)
            
        Returns:
            dict with cohort data
        """
        try:
            from apps.core.models import Sale
            
            # Get all sales
            sales = Sale.objects.filter(
                sale_date__gte=start_date
            ).values('customer_id', 'sale_date')
            
            df = pd.DataFrame(list(sales))
            
            if df.empty:
                return {'cohorts': []}
            
            df['sale_date'] = pd.to_datetime(df['sale_date'])
            
            # Get first purchase date for each customer
            df['cohort'] = df.groupby('customer_id')['sale_date'].transform('min')
            
            # Period since cohort
            if cohort_period == 'monthly':
                df['cohort_period'] = df['cohort'].dt.to_period('M')
                df['sale_period'] = df['sale_date'].dt.to_period('M')
            else:  # weekly
                df['cohort_period'] = df['cohort'].dt.to_period('W')
                df['sale_period'] = df['sale_date'].dt.to_period('W')
            
            df['period_number'] = (df['sale_period'] - df['cohort_period']).apply(lambda x: x.n)
            
            # Create cohort matrix
            cohort_data = df.groupby(['cohort_period', 'period_number'])['customer_id'].nunique().reset_index()
            cohort_pivot = cohort_data.pivot(index='cohort_period', columns='period_number', values='customer_id')
            
            # Calculate retention rates
            cohort_size = cohort_pivot.iloc[:, 0]
            retention = cohort_pivot.divide(cohort_size, axis=0) * 100
            
            return {
                'cohorts': retention.to_dict(),
                'cohort_sizes': cohort_size.to_dict()
            }
            
        except Exception as e:
            logger.error(f"Error in cohort analysis: {str(e)}", exc_info=True)
            raise
    
    def calculate_lifetime_value(self, customer_id=None):
        """
        Calculate Customer Lifetime Value
        
        Args:
            customer_id: Optional specific customer ID
            
        Returns:
            dict with CLV metrics
        """
        try:
            from apps.core.models import Sale
            
            if customer_id:
                sales = Sale.objects.filter(customer_id=customer_id)
            else:
                sales = Sale.objects.all()
            
            # Group by customer
            customer_data = sales.values('customer_id').annotate(
                total_spent=Sum('total_amount'),
                purchase_count=Count('id'),
                first_purchase=Min('sale_date'),
                last_purchase=Max('sale_date')
            )
            
            df = pd.DataFrame(list(customer_data))
            
            if df.empty:
                return {'avg_clv': 0, 'customers': []}
            
            # Calculate lifespan in days
            df['lifespan_days'] = (
                pd.to_datetime(df['last_purchase']) - pd.to_datetime(df['first_purchase'])
            ).dt.days
            
            # Avoid division by zero
            df['lifespan_days'] = df['lifespan_days'].replace(0, 1)
            
            # Calculate CLV = (Average Order Value) × (Purchase Frequency) × (Customer Lifespan)
            df['avg_order_value'] = df['total_spent'] / df['purchase_count']
            df['purchase_frequency'] = df['purchase_count'] / (df['lifespan_days'] / 365)
            df['clv'] = df['avg_order_value'] * df['purchase_frequency'] * (df['lifespan_days'] / 365)
            
            if customer_id:
                return {
                    'clv': float(df['clv'].iloc[0]),
                    'avg_order_value': float(df['avg_order_value'].iloc[0]),
                    'purchase_frequency': float(df['purchase_frequency'].iloc[0]),
                    'lifespan_years': float(df['lifespan_days'].iloc[0] / 365)
                }
            else:
                return {
                    'avg_clv': float(df['clv'].mean()),
                    'median_clv': float(df['clv'].median()),
                    'total_customers': len(df)
                }
            
        except Exception as e:
            logger.error(f"Error calculating CLV: {str(e)}", exc_info=True)
            raise
    
    def get_churn_risk(self, days_inactive=90):
        """
        Identify customers at risk of churning
        
        Args:
            days_inactive: Days of inactivity threshold
            
        Returns:
            list of at-risk customers
        """
        try:
            from apps.core.models import Sale
            
            cutoff_date = timezone.now().date() - timedelta(days=days_inactive)
            
            # Get customers with last purchase before cutoff
            customers = Sale.objects.values('customer_id').annotate(
                last_purchase=Max('sale_date'),
                total_spent=Sum('total_amount'),
                purchase_count=Count('id')
            ).filter(last_purchase__lt=cutoff_date)
            
            df = pd.DataFrame(list(customers))
            
            if df.empty:
                return []
            
            # Calculate days since last purchase
            df['days_since_purchase'] = (timezone.now().date() - pd.to_datetime(df['last_purchase']).dt.date).dt.days
            
            # Calculate churn probability (simplified)
            df['churn_probability'] = np.minimum(df['days_since_purchase'] / 180, 1.0) * 100
            
            # Sort by value (prioritize high-value customers)
            df = df.sort_values('total_spent', ascending=False)
            
            result = df.to_dict('records')
            for record in result:
                record['total_spent'] = float(record['total_spent'])
                record['churn_probability'] = float(record['churn_probability'])
                record['last_purchase'] = record['last_purchase'].isoformat()
            
            return result
            
        except Exception as e:
            logger.error(f"Error getting churn risk: {str(e)}", exc_info=True)
            raise


# Singleton instance
customer_analytics = CustomerAnalytics()
