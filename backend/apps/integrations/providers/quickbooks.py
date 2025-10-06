"""
QuickBooks integration
"""
import logging
from ..base import BaseIntegration

logger = logging.getLogger(__name__)


class QuickBooksIntegration(BaseIntegration):
    """
    QuickBooks Online API integration
    """
    
    def __init__(self, credentials):
        super().__init__()
        self.name = 'QuickBooks'
        self.base_url = 'https://quickbooks.api.intuit.com/v3'
        self.client_id = credentials.get('client_id')
        self.client_secret = credentials.get('client_secret')
        self.realm_id = credentials.get('realm_id')
        self.access_token = credentials.get('access_token')
        self.refresh_token = credentials.get('refresh_token')
    
    def authenticate(self):
        """OAuth2 authentication"""
        # In production, implement full OAuth2 flow
        logger.info("Authenticating with QuickBooks")
        return True
    
    def sync_invoices(self):
        """Fetch invoices from QuickBooks"""
        try:
            response = self.make_request(
                'GET',
                f'/company/{self.realm_id}/query',
                params={'query': 'SELECT * FROM Invoice'}
            )
            
            invoices = response.json().get('QueryResponse', {}).get('Invoice', [])
            logger.info(f"Fetched {len(invoices)} invoices from QuickBooks")
            
            return invoices
            
        except Exception as e:
            logger.error(f"Error syncing invoices: {str(e)}")
            raise
    
    def create_invoice(self, sale_data):
        """Create invoice in QuickBooks"""
        try:
            invoice_data = {
                'Line': [{
                    'Amount': sale_data['total_amount'],
                    'DetailType': 'SalesItemLineDetail',
                    'SalesItemLineDetail': {
                        'ItemRef': {'value': '1'},
                        'Qty': 1
                    }
                }],
                'CustomerRef': {'value': sale_data['customer_id']}
            }
            
            response = self.make_request(
                'POST',
                f'/company/{self.realm_id}/invoice',
                data=invoice_data
            )
            
            invoice = response.json().get('Invoice', {})
            logger.info(f"Created invoice {invoice.get('Id')} in QuickBooks")
            
            return invoice.get('Id')
            
        except Exception as e:
            logger.error(f"Error creating invoice: {str(e)}")
            raise
    
    def sync_customers(self):
        """Sync customer data"""
        try:
            response = self.make_request(
                'GET',
                f'/company/{self.realm_id}/query',
                params={'query': 'SELECT * FROM Customer'}
            )
            
            customers = response.json().get('QueryResponse', {}).get('Customer', [])
            logger.info(f"Fetched {len(customers)} customers from QuickBooks")
            
            return customers
            
        except Exception as e:
            logger.error(f"Error syncing customers: {str(e)}")
            raise
    
    def sync_payments(self):
        """Sync payment records"""
        try:
            response = self.make_request(
                'GET',
                f'/company/{self.realm_id}/query',
                params={'query': 'SELECT * FROM Payment'}
            )
            
            payments = response.json().get('QueryResponse', {}).get('Payment', [])
            logger.info(f"Fetched {len(payments)} payments from QuickBooks")
            
            return payments
            
        except Exception as e:
            logger.error(f"Error syncing payments: {str(e)}")
            raise
    
    def sync(self):
        """Full synchronization"""
        results = {
            'invoices': self.sync_invoices(),
            'customers': self.sync_customers(),
            'payments': self.sync_payments()
        }
        return results
    
    def handle_webhook(self, payload):
        """Process QuickBooks webhook"""
        event_type = payload.get('eventNotifications', [{}])[0].get('dataChangeEvent', {}).get('entities', [{}])[0].get('name')
        logger.info(f"Processing QuickBooks webhook: {event_type}")
        return True


# Singleton instance
quickbooks_integration = QuickBooksIntegration
