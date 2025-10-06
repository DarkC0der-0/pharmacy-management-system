"""
Drug database integrations
"""
import logging
from ..base import BaseIntegration

logger = logging.getLogger(__name__)


class FDADrugDatabase(BaseIntegration):
    """FDA Drug Database integration"""
    
    def __init__(self):
        super().__init__()
        self.name = 'FDA Drug Database'
        self.base_url = 'https://api.fda.gov/drug'
    
    def authenticate(self):
        """No authentication required for FDA API"""
        return True
    
    def search_drug(self, drug_name):
        """Search FDA database"""
        try:
            response = self.make_request(
                'GET',
                '/label.json',
                params={'search': f'openfda.brand_name:"{drug_name}"', 'limit': 10}
            )
            
            results = response.json().get('results', [])
            logger.info(f"Found {len(results)} drugs matching '{drug_name}'")
            
            return [{
                'brand_name': r.get('openfda', {}).get('brand_name', [''])[0],
                'generic_name': r.get('openfda', {}).get('generic_name', [''])[0],
                'manufacturer': r.get('openfda', {}).get('manufacturer_name', [''])[0],
                'warnings': r.get('warnings', [''])[0][:500]
            } for r in results]
            
        except Exception as e:
            logger.error(f"Error searching drug: {str(e)}")
            raise
    
    def get_drug_interactions(self, drug_ids):
        """Get drug interactions"""
        try:
            # Simplified - would need actual drug interaction API
            logger.info(f"Checking interactions for {len(drug_ids)} drugs")
            return {'interactions': [], 'warnings': []}
            
        except Exception as e:
            logger.error(f"Error getting interactions: {str(e)}")
            raise
    
    def get_recalls(self):
        """Get recent drug recalls"""
        try:
            response = self.make_request(
                'GET',
                '/enforcement.json',
                params={'limit': 20}
            )
            
            recalls = response.json().get('results', [])
            logger.info(f"Found {len(recalls)} recent recalls")
            
            return [{
                'product': r.get('product_description'),
                'reason': r.get('reason_for_recall'),
                'classification': r.get('classification'),
                'recall_date': r.get('recall_initiation_date')
            } for r in recalls]
            
        except Exception as e:
            logger.error(f"Error getting recalls: {str(e)}")
            raise
    
    def sync(self):
        """Sync drug data"""
        return {'recalls': self.get_recalls()}
    
    def handle_webhook(self, payload):
        """Process webhook"""
        return True


class WHOMedicationDatabase(BaseIntegration):
    """WHO Medication Database integration"""
    
    def __init__(self):
        super().__init__()
        self.name = 'WHO Medication Database'
        self.base_url = 'https://www.whocc.no/atc_ddd_index'
    
    def authenticate(self):
        """No authentication required"""
        return True
    
    def search_medication(self, name):
        """Search WHO database"""
        try:
            # Simplified - WHO doesn't have a public API
            logger.info(f"Searching WHO database for '{name}'")
            return {'results': []}
            
        except Exception as e:
            logger.error(f"Error searching medication: {str(e)}")
            raise
    
    def get_atc_code(self, medication_name):
        """Get ATC classification"""
        try:
            logger.info(f"Getting ATC code for '{medication_name}'")
            return {'atc_code': 'N/A'}
            
        except Exception as e:
            logger.error(f"Error getting ATC code: {str(e)}")
            raise
    
    def sync(self):
        """Sync medication data"""
        return {'medications': []}
    
    def handle_webhook(self, payload):
        """Process webhook"""
        return True


# Singleton instances
fda_drug_database = FDADrugDatabase
who_medication_database = WHOMedicationDatabase
