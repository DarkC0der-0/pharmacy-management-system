"""
Chart generation with Plotly
"""
import logging
import plotly.graph_objects as go
import plotly.express as px
from plotly.utils import PlotlyJSONEncoder
import json

logger = logging.getLogger(__name__)


class ChartGenerator:
    """
    Generate Plotly charts for analytics
    """
    
    def create_sales_trend_chart(self, data):
        """
        Create sales trend line chart
        
        Args:
            data: List of dicts with date, revenue, orders
            
        Returns:
            Plotly JSON
        """
        try:
            dates = [d['date'] for d in data]
            revenue = [d['revenue'] for d in data]
            orders = [d['orders'] for d in data]
            
            fig = go.Figure()
            
            fig.add_trace(go.Scatter(
                x=dates,
                y=revenue,
                name='Revenue',
                mode='lines+markers',
                line=dict(color='#4CAF50', width=2)
            ))
            
            fig.add_trace(go.Scatter(
                x=dates,
                y=orders,
                name='Orders',
                mode='lines+markers',
                yaxis='y2',
                line=dict(color='#2196F3', width=2)
            ))
            
            fig.update_layout(
                title='Sales Trends',
                xaxis_title='Date',
                yaxis_title='Revenue ($)',
                yaxis2=dict(
                    title='Orders',
                    overlaying='y',
                    side='right'
                ),
                hovermode='x unified',
                template='plotly_white'
            )
            
            return json.loads(json.dumps(fig, cls=PlotlyJSONEncoder))
            
        except Exception as e:
            logger.error(f"Error creating sales trend chart: {str(e)}", exc_info=True)
            return {}
    
    def create_customer_segment_chart(self, segments):
        """
        Create customer segment pie chart
        
        Args:
            segments: List of segment dicts
            
        Returns:
            Plotly JSON
        """
        try:
            names = [s['name'] for s in segments]
            counts = [s['count'] for s in segments]
            
            fig = go.Figure(data=[go.Pie(
                labels=names,
                values=counts,
                hole=0.3,
                textinfo='label+percent',
                marker=dict(
                    colors=px.colors.qualitative.Set3
                )
            )])
            
            fig.update_layout(
                title='Customer Segments Distribution',
                template='plotly_white'
            )
            
            return json.loads(json.dumps(fig, cls=PlotlyJSONEncoder))
            
        except Exception as e:
            logger.error(f"Error creating segment chart: {str(e)}", exc_info=True)
            return {}
    
    def create_product_performance_chart(self, products):
        """
        Create product performance bar chart
        
        Args:
            products: List of product dicts
            
        Returns:
            Plotly JSON
        """
        try:
            names = [p.get('name', p.get('product_name', 'Unknown'))[:30] for p in products[:20]]
            revenue = [p['revenue'] for p in products[:20]]
            
            fig = go.Figure(data=[go.Bar(
                x=names,
                y=revenue,
                marker=dict(color='#FF9800')
            )])
            
            fig.update_layout(
                title='Top 20 Products by Revenue',
                xaxis_title='Product',
                yaxis_title='Revenue ($)',
                xaxis_tickangle=-45,
                template='plotly_white'
            )
            
            return json.loads(json.dumps(fig, cls=PlotlyJSONEncoder))
            
        except Exception as e:
            logger.error(f"Error creating product chart: {str(e)}", exc_info=True)
            return {}
    
    def create_abc_chart(self, classification):
        """
        Create ABC Pareto chart
        
        Args:
            classification: ABC classification dict
            
        Returns:
            Plotly JSON
        """
        try:
            categories = ['A', 'B', 'C']
            percentages = [
                classification['A']['value_percentage'],
                classification['B']['value_percentage'],
                classification['C']['value_percentage']
            ]
            
            fig = go.Figure(data=[go.Bar(
                x=categories,
                y=percentages,
                marker=dict(color=['#4CAF50', '#FFC107', '#F44336'])
            )])
            
            fig.update_layout(
                title='ABC Classification (Pareto Analysis)',
                xaxis_title='Category',
                yaxis_title='Value Percentage (%)',
                template='plotly_white'
            )
            
            return json.loads(json.dumps(fig, cls=PlotlyJSONEncoder))
            
        except Exception as e:
            logger.error(f"Error creating ABC chart: {str(e)}", exc_info=True)
            return {}
    
    def create_cohort_heatmap(self, cohort_data):
        """
        Create cohort retention heatmap
        
        Args:
            cohort_data: Cohort retention matrix
            
        Returns:
            Plotly JSON
        """
        try:
            import pandas as pd
            
            df = pd.DataFrame(cohort_data)
            
            fig = go.Figure(data=go.Heatmap(
                z=df.values,
                x=df.columns,
                y=df.index,
                colorscale='RdYlGn',
                text=df.values,
                texttemplate='%{text:.1f}%',
                textfont={"size": 10}
            ))
            
            fig.update_layout(
                title='Cohort Retention Analysis',
                xaxis_title='Periods Since First Purchase',
                yaxis_title='Cohort',
                template='plotly_white'
            )
            
            return json.loads(json.dumps(fig, cls=PlotlyJSONEncoder))
            
        except Exception as e:
            logger.error(f"Error creating cohort heatmap: {str(e)}", exc_info=True)
            return {}
    
    def create_margin_chart(self, margins):
        """
        Create profit margin chart
        
        Args:
            margins: List of margin dicts
            
        Returns:
            Plotly JSON
        """
        try:
            categories = [m.get('category', m.get('product_name', 'Unknown'))[:30] for m in margins[:15]]
            margin_pct = [m['margin'] for m in margins[:15]]
            
            fig = go.Figure(data=[go.Bar(
                x=categories,
                y=margin_pct,
                marker=dict(
                    color=margin_pct,
                    colorscale='RdYlGn',
                    showscale=True
                )
            )])
            
            fig.update_layout(
                title='Profit Margins by Category',
                xaxis_title='Category',
                yaxis_title='Margin (%)',
                xaxis_tickangle=-45,
                template='plotly_white'
            )
            
            return json.loads(json.dumps(fig, cls=PlotlyJSONEncoder))
            
        except Exception as e:
            logger.error(f"Error creating margin chart: {str(e)}", exc_info=True)
            return {}


# Singleton instance
chart_generator = ChartGenerator()
