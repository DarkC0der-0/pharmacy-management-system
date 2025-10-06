"""
Shipping provider integrations
"""
import logging
from ..base import BaseIntegration

logger = logging.getLogger(__name__)


class DHLIntegration(BaseIntegration):
    """DHL shipping integration"""
    
    def __init__(self, credentials):
        super().__init__()
        self.name = 'DHL'
        self.base_url = 'https://api.dhl.com'
        self.api_key = credentials.get('api_key')
    
    def authenticate(self):
        """Authenticate with DHL"""
        logger.info("Authenticating with DHL")
        return True
    
    def create_shipment(self, order_data):
        """Create shipment"""
        try:
            shipment_data = {
                'shipmentDetails': {
                    'product': 'P',
                    'accounts': [{'typeCode': 'shipper', 'number': self.api_key}],
                    'content': {'packages': [{'weight': order_data.get('weight', 1)}]}
                }
            }
            
            response = self.make_request('POST', '/shipments', data=shipment_data)
            result = response.json()
            
            logger.info(f"Created DHL shipment: {result.get('shipmentTrackingNumber')}")
            
            return {
                'tracking_number': result.get('shipmentTrackingNumber'),
                'label_url': result.get('documents', [{}])[0].get('url')
            }
            
        except Exception as e:
            logger.error(f"Error creating shipment: {str(e)}")
            raise
    
    def track_shipment(self, tracking_number):
        """Track shipment"""
        try:
            response = self.make_request('GET', f'/track/shipments?trackingNumber={tracking_number}')
            result = response.json()
            
            return {
                'status': result.get('shipments', [{}])[0].get('status', {}).get('statusCode'),
                'location': result.get('shipments', [{}])[0].get('status', {}).get('location')
            }
            
        except Exception as e:
            logger.error(f"Error tracking shipment: {str(e)}")
            raise
    
    def get_rates(self, from_address, to_address, weight):
        """Get shipping rates"""
        try:
            rate_data = {
                'customerDetails': {'shipperDetails': from_address, 'receiverDetails': to_address},
                'packages': [{'weight': weight}]
            }
            
            response = self.make_request('POST', '/rates', data=rate_data)
            rates = response.json().get('products', [])
            
            return [{'service': r.get('productName'), 'price': r.get('totalPrice', [{}])[0].get('price')} for r in rates]
            
        except Exception as e:
            logger.error(f"Error getting rates: {str(e)}")
            raise
    
    def sync(self):
        """Sync shipments"""
        return {'shipments': []}
    
    def handle_webhook(self, payload):
        """Process shipping webhook"""
        logger.info(f"Processing DHL webhook")
        return True


class FedExIntegration(BaseIntegration):
    """FedEx shipping integration"""
    
    def __init__(self, credentials):
        super().__init__()
        self.name = 'FedEx'
        self.base_url = 'https://apis.fedex.com'
        self.api_key = credentials.get('api_key')
    
    def authenticate(self):
        """Authenticate with FedEx"""
        logger.info("Authenticating with FedEx")
        return True
    
    def create_shipment(self, order_data):
        """Create shipment"""
        try:
            shipment_data = {
                'requestedShipment': {
                    'shipper': order_data.get('from_address'),
                    'recipient': order_data.get('to_address'),
                    'requestedPackageLineItems': [{'weight': {'value': order_data.get('weight', 1)}}]
                }
            }
            
            response = self.make_request('POST', '/ship/v1/shipments', data=shipment_data)
            result = response.json()
            
            return {
                'tracking_number': result.get('output', {}).get('transactionShipments', [{}])[0].get('masterTrackingNumber'),
                'label_url': result.get('output', {}).get('transactionShipments', [{}])[0].get('pieceResponses', [{}])[0].get('packageDocuments', [{}])[0].get('url')
            }
            
        except Exception as e:
            logger.error(f"Error creating FedEx shipment: {str(e)}")
            raise
    
    def track_shipment(self, tracking_number):
        """Track shipment"""
        try:
            response = self.make_request('POST', '/track/v1/trackingnumbers', data={'trackingInfo': [{'trackingNumberInfo': {'trackingNumber': tracking_number}}]})
            result = response.json()
            
            return {
                'status': result.get('output', {}).get('completeTrackResults', [{}])[0].get('trackResults', [{}])[0].get('latestStatusDetail', {}).get('statusByLocale'),
                'location': result.get('output', {}).get('completeTrackResults', [{}])[0].get('trackResults', [{}])[0].get('latestStatusDetail', {}).get('scanLocation')
            }
            
        except Exception as e:
            logger.error(f"Error tracking FedEx shipment: {str(e)}")
            raise
    
    def sync(self):
        """Sync shipments"""
        return {'shipments': []}
    
    def handle_webhook(self, payload):
        """Process FedEx webhook"""
        logger.info(f"Processing FedEx webhook")
        return True


# Singleton instances
dhl_integration = DHLIntegration
fedex_integration = FedExIntegration
