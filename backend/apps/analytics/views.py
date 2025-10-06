"""
REST API endpoints for analytics
"""
import logging
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from django.utils.dateparse import parse_date
from apps.core.utils import format_error_response, format_success_response
from .services.sales import sales_analytics
from .services.customers import customer_analytics
from .services.inventory import inventory_analytics
from .services.financial import financial_analytics
from .charts import chart_generator
from .models import AnalyticsReport
from .serializers import AnalyticsReportSerializer

logger = logging.getLogger(__name__)


@api_view(['GET'])
def get_sales_trends(request):
    """GET /api/analytics/sales/trends/"""
    try:
        period = request.query_params.get('period', 'daily')
        start_date = parse_date(request.query_params.get('start_date')) if request.query_params.get('start_date') else None
        end_date = parse_date(request.query_params.get('end_date')) if request.query_params.get('end_date') else None
        
        result = sales_analytics.get_trends(period, start_date, end_date)
        result['chart'] = chart_generator.create_sales_trend_chart(result['data'])
        
        return Response(format_success_response(result, 'Sales trends retrieved'))
    except Exception as e:
        logger.error(f"Error getting sales trends: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get sales trends', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_top_products(request):
    """GET /api/analytics/sales/top-products/"""
    try:
        metric = request.query_params.get('metric', 'revenue')
        top_n = int(request.query_params.get('top_n', 20))
        period_days = int(request.query_params.get('period_days', 30))
        
        products = sales_analytics.get_top_products(metric, top_n, period_days)
        chart = chart_generator.create_product_performance_chart(products)
        
        return Response(format_success_response({'products': products, 'chart': chart}, 'Top products retrieved'))
    except Exception as e:
        logger.error(f"Error getting top products: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get top products', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_sales_by_category(request):
    """GET /api/analytics/sales/by-category/"""
    try:
        start_date = parse_date(request.query_params.get('start_date')) if request.query_params.get('start_date') else None
        end_date = parse_date(request.query_params.get('end_date')) if request.query_params.get('end_date') else None
        
        from datetime import timedelta
        from django.utils import timezone
        if not end_date:
            end_date = timezone.now().date()
        if not start_date:
            start_date = end_date - timedelta(days=30)
        
        result = sales_analytics.get_sales_by_category(start_date, end_date)
        
        return Response(format_success_response({'categories': result}, 'Sales by category retrieved'))
    except Exception as e:
        logger.error(f"Error getting sales by category: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get sales by category', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_hourly_patterns(request):
    """GET /api/analytics/sales/hourly-patterns/"""
    try:
        days = int(request.query_params.get('days', 30))
        result = sales_analytics.get_hourly_patterns(days)
        
        return Response(format_success_response(result, 'Hourly patterns retrieved'))
    except Exception as e:
        logger.error(f"Error getting hourly patterns: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get hourly patterns', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_customer_segments(request):
    """GET /api/analytics/customers/segments/"""
    try:
        result = customer_analytics.rfm_segmentation()
        result['chart'] = chart_generator.create_customer_segment_chart(result['segments'])
        
        return Response(format_success_response(result, 'Customer segments retrieved'))
    except Exception as e:
        logger.error(f"Error getting customer segments: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get customer segments', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_cohort_analysis(request):
    """GET /api/analytics/customers/cohort/"""
    try:
        start_date = parse_date(request.query_params.get('start_date')) if request.query_params.get('start_date') else None
        cohort_period = request.query_params.get('cohort_period', 'monthly')
        
        from datetime import timedelta
        from django.utils import timezone
        if not start_date:
            start_date = timezone.now().date() - timedelta(days=180)
        
        result = customer_analytics.cohort_analysis(start_date, cohort_period)
        result['chart'] = chart_generator.create_cohort_heatmap(result['cohorts'])
        
        return Response(format_success_response(result, 'Cohort analysis retrieved'))
    except Exception as e:
        logger.error(f"Error getting cohort analysis: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get cohort analysis', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_customer_lifetime_value(request):
    """GET /api/analytics/customers/clv/"""
    try:
        customer_id = request.query_params.get('customer_id')
        result = customer_analytics.calculate_lifetime_value(customer_id)
        
        return Response(format_success_response(result, 'CLV calculated'))
    except Exception as e:
        logger.error(f"Error calculating CLV: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to calculate CLV', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_churn_risk(request):
    """GET /api/analytics/customers/churn-risk/"""
    try:
        days_inactive = int(request.query_params.get('days_inactive', 90))
        result = customer_analytics.get_churn_risk(days_inactive)
        
        return Response(format_success_response({'at_risk_customers': result}, 'Churn risk calculated'))
    except Exception as e:
        logger.error(f"Error getting churn risk: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get churn risk', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_abc_classification(request):
    """GET /api/analytics/inventory/abc/"""
    try:
        result = inventory_analytics.abc_classification()
        result['chart'] = chart_generator.create_abc_chart(result['classification'])
        
        return Response(format_success_response(result, 'ABC classification retrieved'))
    except Exception as e:
        logger.error(f"Error getting ABC classification: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get ABC classification', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_turnover_analysis(request):
    """GET /api/analytics/inventory/turnover/"""
    try:
        period_days = int(request.query_params.get('period_days', 365))
        result = inventory_analytics.turnover_analysis(period_days)
        
        return Response(format_success_response(result, 'Turnover analysis retrieved'))
    except Exception as e:
        logger.error(f"Error getting turnover analysis: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get turnover analysis', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_stock_optimization(request):
    """GET /api/analytics/inventory/optimization/"""
    try:
        product_id = request.query_params.get('product_id')
        result = inventory_analytics.stock_optimization(product_id)
        
        return Response(format_success_response(result, 'Stock optimization retrieved'))
    except Exception as e:
        logger.error(f"Error getting stock optimization: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get stock optimization', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_expiry_analysis(request):
    """GET /api/analytics/inventory/expiry/"""
    try:
        result = inventory_analytics.expiry_analysis()
        
        return Response(format_success_response(result, 'Expiry analysis retrieved'))
    except Exception as e:
        logger.error(f"Error getting expiry analysis: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get expiry analysis', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_profit_margins(request):
    """GET /api/analytics/financial/margins/"""
    try:
        group_by = request.query_params.get('group_by', 'product')
        start_date = parse_date(request.query_params.get('start_date')) if request.query_params.get('start_date') else None
        end_date = parse_date(request.query_params.get('end_date')) if request.query_params.get('end_date') else None
        
        result = financial_analytics.profit_margins(group_by, start_date, end_date)
        result['chart'] = chart_generator.create_margin_chart(result['margins'])
        
        return Response(format_success_response(result, 'Profit margins retrieved'))
    except Exception as e:
        logger.error(f"Error getting profit margins: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get profit margins', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_revenue_analysis(request):
    """GET /api/analytics/financial/revenue/"""
    try:
        period = request.query_params.get('period', 'monthly')
        result = financial_analytics.revenue_analysis(period)
        
        return Response(format_success_response(result, 'Revenue analysis retrieved'))
    except Exception as e:
        logger.error(f"Error getting revenue analysis: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get revenue analysis', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_cash_flow_projection(request):
    """GET /api/analytics/financial/cash-flow/"""
    try:
        months = int(request.query_params.get('months', 6))
        result = financial_analytics.cash_flow_projection(months)
        
        return Response(format_success_response(result, 'Cash flow projection retrieved'))
    except Exception as e:
        logger.error(f"Error getting cash flow projection: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get cash flow projection', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
def generate_report(request):
    """POST /api/analytics/reports/generate/"""
    try:
        report_type = request.data.get('report_type')
        parameters = request.data.get('parameters', {})
        format_type = request.data.get('format', 'pdf')
        callback_url = request.data.get('callback_url')
        
        report = AnalyticsReport.objects.create(
            report_type=report_type,
            parameters=parameters,
            created_by=request.user_id if hasattr(request, 'user_id') else 'anonymous'
        )
        
        # Queue for processing
        from .tasks import generate_analytics_report
        generate_analytics_report.delay(str(report.report_id), format_type, callback_url)
        
        serializer = AnalyticsReportSerializer(report)
        
        return Response(format_success_response(serializer.data, 'Report generation queued'), status=status.HTTP_201_CREATED)
    except Exception as e:
        logger.error(f"Error generating report: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to generate report', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_report_status(request, report_id):
    """GET /api/analytics/reports/{report_id}/"""
    try:
        report = get_object_or_404(AnalyticsReport, report_id=report_id)
        serializer = AnalyticsReportSerializer(report)
        
        return Response(format_success_response(serializer.data, 'Report status retrieved'))
    except Exception as e:
        logger.error(f"Error getting report status: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get report status', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_dashboard(request):
    """GET /api/analytics/dashboard/"""
    try:
        # Aggregate key metrics
        from datetime import timedelta
        from django.utils import timezone
        
        end_date = timezone.now().date()
        start_date = end_date - timedelta(days=30)
        
        dashboard_data = {
            'sales_trends': sales_analytics.get_trends('daily', start_date, end_date),
            'top_products': sales_analytics.get_top_products('revenue', 10, 30),
            'customer_segments': customer_analytics.rfm_segmentation(),
            'expiry_alerts': inventory_analytics.expiry_analysis()
        }
        
        return Response(format_success_response(dashboard_data, 'Dashboard data retrieved'))
    except Exception as e:
        logger.error(f"Error getting dashboard: {str(e)}", exc_info=True)
        return Response(format_error_response('Failed to get dashboard', {'detail': str(e)}), status=status.HTTP_500_INTERNAL_SERVER_ERROR)
