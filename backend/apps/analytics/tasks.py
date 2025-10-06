"""
Celery tasks for analytics
"""
import logging
from celery import shared_task
from django.utils import timezone
from datetime import date
from .models import AnalyticsReport, MetricSnapshot
from .services.sales import sales_analytics
from .services.customers import customer_analytics
from .services.inventory import inventory_analytics
from .services.financial import financial_analytics
from .exports import export_to_pdf, export_to_excel

logger = logging.getLogger(__name__)


@shared_task(queue='normal')
def generate_analytics_report(report_id, format_type='pdf', callback_url=None):
    """Generate analytics report"""
    try:
        report = AnalyticsReport.objects.get(report_id=report_id)
        report.mark_processing()
        
        # Generate report based on type
        if report.report_type == 'sales_analysis':
            result = sales_analytics.get_trends(
                period=report.parameters.get('period', 'daily'),
                start_date=report.parameters.get('start_date'),
                end_date=report.parameters.get('end_date')
            )
        elif report.report_type == 'customer_segmentation':
            result = customer_analytics.rfm_segmentation()
        elif report.report_type == 'inventory_analysis':
            result = inventory_analytics.abc_classification()
        elif report.report_type == 'financial_report':
            result = financial_analytics.profit_margins()
        else:
            result = {'message': 'Comprehensive report'}
        
        # Export to file
        if format_type == 'pdf':
            buffer = export_to_pdf({'title': report.get_report_type_display(), 'data': result.get('data', [])})
        else:
            buffer = export_to_excel(result.get('data', []), f'report_{report_id}.xlsx')
        
        # TODO: Upload to S3
        file_url = f'/media/reports/report_{report_id}.{format_type}'
        
        report.mark_completed(result, file_url)
        
        # Send callback
        if callback_url:
            import requests
            requests.post(callback_url, json={'report_id': str(report_id), 'status': 'completed'}, timeout=10)
        
        logger.info(f"Report generated: {report_id}")
        
    except Exception as e:
        logger.error(f"Error generating report: {str(e)}", exc_info=True)
        try:
            report = AnalyticsReport.objects.get(report_id=report_id)
            report.mark_failed(str(e))
        except:
            pass


@shared_task(queue='low')
def daily_metrics_snapshot():
    """Calculate and save daily metrics"""
    try:
        from apps.core.models import Sale
        from datetime import timedelta
        
        today = timezone.now().date()
        yesterday = today - timedelta(days=1)
        
        # Daily revenue
        daily_sales = Sale.objects.filter(sale_date=yesterday)
        revenue = daily_sales.aggregate(total=models.Sum('total_amount'))['total'] or 0
        
        MetricSnapshot.record_metric('daily_revenue', revenue, yesterday)
        
        # Daily orders
        orders = daily_sales.count()
        MetricSnapshot.record_metric('daily_orders', orders, yesterday)
        
        # Average order value
        avg_order = revenue / orders if orders > 0 else 0
        MetricSnapshot.record_metric('avg_order_value', avg_order, yesterday)
        
        logger.info(f"Daily metrics snapshot completed for {yesterday}")
        
    except Exception as e:
        logger.error(f"Error in daily metrics snapshot: {str(e)}", exc_info=True)


@shared_task(queue='normal')
def weekly_customer_segmentation():
    """Run weekly RFM segmentation"""
    try:
        result = customer_analytics.rfm_segmentation()
        
        logger.info(f"Weekly customer segmentation completed: {result['total_customers']} customers")
        
        return result
        
    except Exception as e:
        logger.error(f"Error in weekly segmentation: {str(e)}", exc_info=True)


@shared_task(queue='normal')
def monthly_inventory_analysis():
    """Run monthly inventory analysis"""
    try:
        abc_result = inventory_analytics.abc_classification()
        turnover_result = inventory_analytics.turnover_analysis()
        
        logger.info("Monthly inventory analysis completed")
        
        return {
            'abc': abc_result,
            'turnover': turnover_result
        }
        
    except Exception as e:
        logger.error(f"Error in monthly inventory analysis: {str(e)}", exc_info=True)
