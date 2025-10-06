"""
Analytics URLs
"""
from django.urls import path
from . import views

urlpatterns = [
    # Sales analytics
    path('sales/trends/', views.get_sales_trends, name='sales-trends'),
    path('sales/top-products/', views.get_top_products, name='top-products'),
    path('sales/by-category/', views.get_sales_by_category, name='sales-by-category'),
    path('sales/hourly-patterns/', views.get_hourly_patterns, name='hourly-patterns'),
    
    # Customer analytics
    path('customers/segments/', views.get_customer_segments, name='customer-segments'),
    path('customers/cohort/', views.get_cohort_analysis, name='cohort-analysis'),
    path('customers/clv/', views.get_customer_lifetime_value, name='customer-clv'),
    path('customers/churn-risk/', views.get_churn_risk, name='churn-risk'),
    
    # Inventory analytics
    path('inventory/abc/', views.get_abc_classification, name='abc-classification'),
    path('inventory/turnover/', views.get_turnover_analysis, name='turnover-analysis'),
    path('inventory/optimization/', views.get_stock_optimization, name='stock-optimization'),
    path('inventory/expiry/', views.get_expiry_analysis, name='expiry-analysis'),
    
    # Financial analytics
    path('financial/margins/', views.get_profit_margins, name='profit-margins'),
    path('financial/revenue/', views.get_revenue_analysis, name='revenue-analysis'),
    path('financial/cash-flow/', views.get_cash_flow_projection, name='cash-flow'),
    
    # Reports
    path('reports/generate/', views.generate_report, name='generate-report'),
    path('reports/<uuid:report_id>/', views.get_report_status, name='report-status'),
    
    # Dashboard
    path('dashboard/', views.get_dashboard, name='dashboard'),
]
