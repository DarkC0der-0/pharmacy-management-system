"""
Inventory optimization
"""
import logging
import numpy as np
from scipy import stats

logger = logging.getLogger(__name__)


class InventoryOptimizer:
    """
    Inventory optimization with EOQ and safety stock
    """
    
    def optimize_stock_levels(self, product_id, demand_forecast, lead_time=7, service_level=0.95):
        """
        Calculate optimal stock levels
        
        Args:
            product_id: Product ID
            demand_forecast: List of forecasted demand
            lead_time: Lead time in days
            service_level: Desired service level (0-1)
            
        Returns:
            dict with recommendations
        """
        try:
            # Calculate average daily demand
            avg_daily_demand = np.mean(demand_forecast)
            
            # Calculate demand standard deviation
            demand_std = np.std(demand_forecast)
            
            # Annual demand
            annual_demand = avg_daily_demand * 365
            
            # Costs (would come from database in production)
            ordering_cost = 50  # Cost per order
            holding_cost_rate = 0.25  # 25% of item cost per year
            item_cost = 10  # Placeholder
            holding_cost = item_cost * holding_cost_rate
            
            # Calculate Economic Order Quantity (EOQ)
            # EOQ = sqrt((2 × D × S) / H)
            eoq = np.sqrt((2 * annual_demand * ordering_cost) / holding_cost)
            
            # Calculate Safety Stock
            # Safety Stock = Z × σ × sqrt(Lead Time)
            z_score = stats.norm.ppf(service_level)
            safety_stock = z_score * demand_std * np.sqrt(lead_time)
            
            # Calculate Reorder Point
            # ROP = (Average Daily Demand × Lead Time) + Safety Stock
            reorder_point = (avg_daily_demand * lead_time) + safety_stock
            
            # Optimal stock level
            optimal_stock = reorder_point + (eoq / 2)
            
            return {
                'product_id': product_id,
                'optimal_stock': float(optimal_stock),
                'reorder_point': float(reorder_point),
                'order_quantity': float(eoq),
                'safety_stock': float(safety_stock),
                'avg_daily_demand': float(avg_daily_demand),
                'lead_time_days': lead_time
            }
            
        except Exception as e:
            logger.error(f"Error optimizing stock levels: {str(e)}", exc_info=True)
            raise
    
    def detect_slow_moving(self, inventory_data, turnover_threshold=4):
        """
        Detect slow-moving items
        
        Args:
            inventory_data: DataFrame with product_id, current_stock, annual_sales
            turnover_threshold: Minimum acceptable turnover ratio
            
        Returns:
            list of slow-moving items with recommendations
        """
        try:
            slow_moving = []
            
            for _, row in inventory_data.iterrows():
                # Calculate turnover ratio
                if row['current_stock'] > 0:
                    turnover = row['annual_sales'] / row['current_stock']
                else:
                    turnover = 0
                
                if turnover < turnover_threshold:
                    # Generate recommendations
                    if turnover < 1:
                        action = 'Consider discontinuing'
                    elif turnover < 2:
                        action = 'Apply discount (20-30%)'
                    else:
                        action = 'Create bundle offer'
                    
                    slow_moving.append({
                        'product_id': str(row['product_id']),
                        'current_stock': int(row['current_stock']),
                        'annual_sales': int(row['annual_sales']),
                        'turnover_ratio': float(turnover),
                        'recommended_action': action
                    })
            
            return slow_moving
            
        except Exception as e:
            logger.error(f"Error detecting slow-moving items: {str(e)}", exc_info=True)
            raise
    
    def detect_anomalies(self, sales_data, threshold=2.5):
        """
        Detect anomalies in sales data
        
        Args:
            sales_data: DataFrame with date and sales
            threshold: Z-score threshold for anomaly detection
            
        Returns:
            list of anomalies
        """
        try:
            # Calculate z-scores
            mean = sales_data['sales'].mean()
            std = sales_data['sales'].std()
            sales_data['z_score'] = (sales_data['sales'] - mean) / std
            
            # Detect anomalies
            anomalies = sales_data[np.abs(sales_data['z_score']) > threshold]
            
            result = []
            for _, row in anomalies.iterrows():
                severity = 'high' if abs(row['z_score']) > 3 else 'medium'
                
                result.append({
                    'date': row['date'].isoformat() if hasattr(row['date'], 'isoformat') else str(row['date']),
                    'value': float(row['sales']),
                    'expected': float(mean),
                    'z_score': float(row['z_score']),
                    'severity': severity
                })
            
            return result
            
        except Exception as e:
            logger.error(f"Error detecting anomalies: {str(e)}", exc_info=True)
            raise


# Singleton instance
inventory_optimizer = InventoryOptimizer()
