"""
Paystack payment gateway integration
"""
import logging
import requests
from django.conf import settings
from decimal import Decimal

logger = logging.getLogger(__name__)


class PaystackGateway:
    """
    Paystack payment gateway (African payments)
    """
    
    def __init__(self):
        self.secret_key = settings.PAYSTACK_SECRET_KEY
        self.public_key = settings.PAYSTACK_PUBLIC_KEY
        self.base_url = 'https://api.paystack.co'
        self.headers = {
            'Authorization': f'Bearer {self.secret_key}',
            'Content-Type': 'application/json'
        }
    
    def initialize_transaction(self, amount, email, metadata, callback_url=None):
        """
        Initialize Paystack transaction
        
        Args:
            amount: Amount in kobo (smallest currency unit)
            email: Customer email
            metadata: Transaction metadata
            callback_url: Optional callback URL
            
        Returns:
            dict with authorization_url and reference
        """
        try:
            # Convert amount to kobo (for NGN) or cents
            amount_kobo = int(Decimal(str(amount)) * 100)
            
            data = {
                'amount': amount_kobo,
                'email': email,
                'metadata': metadata
            }
            
            if callback_url:
                data['callback_url'] = callback_url
            
            response = requests.post(
                f'{self.base_url}/transaction/initialize',
                json=data,
                headers=self.headers,
                timeout=30
            )
            
            response.raise_for_status()
            result = response.json()
            
            if result['status']:
                logger.info(f"Initialized Paystack transaction: {result['data']['reference']}")
                
                return {
                    'authorization_url': result['data']['authorization_url'],
                    'access_code': result['data']['access_code'],
                    'reference': result['data']['reference']
                }
            else:
                raise Exception(result.get('message', 'Transaction initialization failed'))
                
        except requests.RequestException as e:
            logger.error(f"Paystack error initializing transaction: {str(e)}", exc_info=True)
            raise
    
    def verify_transaction(self, reference):
        """
        Verify transaction status
        
        Args:
            reference: Transaction reference
            
        Returns:
            dict with transaction details
        """
        try:
            response = requests.get(
                f'{self.base_url}/transaction/verify/{reference}',
                headers=self.headers,
                timeout=30
            )
            
            response.raise_for_status()
            result = response.json()
            
            if result['status']:
                data = result['data']
                
                logger.info(f"Verified Paystack transaction: {reference}")
                
                return {
                    'reference': data['reference'],
                    'status': data['status'],
                    'amount': data['amount'] / 100,
                    'currency': data['currency'],
                    'customer': data['customer'],
                    'authorization': data.get('authorization'),
                    'paid_at': data.get('paid_at')
                }
            else:
                raise Exception(result.get('message', 'Transaction verification failed'))
                
        except requests.RequestException as e:
            logger.error(f"Paystack error verifying transaction: {str(e)}", exc_info=True)
            raise
    
    def charge_authorization(self, authorization_code, amount, email, metadata=None):
        """
        Charge saved authorization (card/mobile money)
        
        Args:
            authorization_code: Authorization code from previous transaction
            amount: Amount to charge
            email: Customer email
            metadata: Optional metadata
            
        Returns:
            dict with charge details
        """
        try:
            amount_kobo = int(Decimal(str(amount)) * 100)
            
            data = {
                'authorization_code': authorization_code,
                'amount': amount_kobo,
                'email': email
            }
            
            if metadata:
                data['metadata'] = metadata
            
            response = requests.post(
                f'{self.base_url}/transaction/charge_authorization',
                json=data,
                headers=self.headers,
                timeout=30
            )
            
            response.raise_for_status()
            result = response.json()
            
            if result['status']:
                data = result['data']
                
                logger.info(f"Charged authorization: {data['reference']}")
                
                return {
                    'reference': data['reference'],
                    'status': data['status'],
                    'amount': data['amount'] / 100,
                    'currency': data['currency']
                }
            else:
                raise Exception(result.get('message', 'Charge failed'))
                
        except requests.RequestException as e:
            logger.error(f"Paystack error charging authorization: {str(e)}", exc_info=True)
            raise
    
    def create_refund(self, transaction_id, amount=None):
        """
        Create refund
        
        Args:
            transaction_id: Transaction ID or reference
            amount: Refund amount (None for full refund)
            
        Returns:
            dict with refund details
        """
        try:
            data = {
                'transaction': transaction_id
            }
            
            if amount:
                data['amount'] = int(Decimal(str(amount)) * 100)
            
            response = requests.post(
                f'{self.base_url}/refund',
                json=data,
                headers=self.headers,
                timeout=30
            )
            
            response.raise_for_status()
            result = response.json()
            
            if result['status']:
                logger.info(f"Created Paystack refund for transaction: {transaction_id}")
                
                return {
                    'id': result['data']['id'],
                    'status': result['data']['status'],
                    'transaction': transaction_id
                }
            else:
                raise Exception(result.get('message', 'Refund failed'))
                
        except requests.RequestException as e:
            logger.error(f"Paystack error creating refund: {str(e)}", exc_info=True)
            raise
    
    def list_banks(self, country='NG'):
        """
        Get list of banks for bank transfer
        
        Args:
            country: Country code (NG, GH, ZA, etc.)
            
        Returns:
            list of banks
        """
        try:
            response = requests.get(
                f'{self.base_url}/bank',
                params={'country': country},
                headers=self.headers,
                timeout=30
            )
            
            response.raise_for_status()
            result = response.json()
            
            if result['status']:
                return [
                    {
                        'name': bank['name'],
                        'code': bank['code'],
                        'slug': bank['slug']
                    }
                    for bank in result['data']
                ]
            else:
                raise Exception(result.get('message', 'Failed to fetch banks'))
                
        except requests.RequestException as e:
            logger.error(f"Paystack error listing banks: {str(e)}", exc_info=True)
            raise
    
    def create_transfer_recipient(self, account_number, bank_code, name):
        """
        Create transfer recipient for payouts
        
        Args:
            account_number: Bank account number
            bank_code: Bank code
            name: Account holder name
            
        Returns:
            dict with recipient details
        """
        try:
            data = {
                'type': 'nuban',
                'name': name,
                'account_number': account_number,
                'bank_code': bank_code,
                'currency': 'NGN'
            }
            
            response = requests.post(
                f'{self.base_url}/transferrecipient',
                json=data,
                headers=self.headers,
                timeout=30
            )
            
            response.raise_for_status()
            result = response.json()
            
            if result['status']:
                logger.info(f"Created transfer recipient: {result['data']['recipient_code']}")
                
                return {
                    'recipient_code': result['data']['recipient_code'],
                    'type': result['data']['type'],
                    'name': result['data']['name'],
                    'account_number': result['data']['details']['account_number']
                }
            else:
                raise Exception(result.get('message', 'Failed to create recipient'))
                
        except requests.RequestException as e:
            logger.error(f"Paystack error creating recipient: {str(e)}", exc_info=True)
            raise
    
    def initiate_transfer(self, recipient_code, amount, reason):
        """
        Initiate transfer/payout
        
        Args:
            recipient_code: Recipient code
            amount: Transfer amount
            reason: Transfer reason
            
        Returns:
            dict with transfer details
        """
        try:
            amount_kobo = int(Decimal(str(amount)) * 100)
            
            data = {
                'source': 'balance',
                'amount': amount_kobo,
                'recipient': recipient_code,
                'reason': reason
            }
            
            response = requests.post(
                f'{self.base_url}/transfer',
                json=data,
                headers=self.headers,
                timeout=30
            )
            
            response.raise_for_status()
            result = response.json()
            
            if result['status']:
                logger.info(f"Initiated transfer: {result['data']['transfer_code']}")
                
                return {
                    'transfer_code': result['data']['transfer_code'],
                    'status': result['data']['status'],
                    'amount': result['data']['amount'] / 100
                }
            else:
                raise Exception(result.get('message', 'Transfer failed'))
                
        except requests.RequestException as e:
            logger.error(f"Paystack error initiating transfer: {str(e)}", exc_info=True)
            raise


# Singleton instance
paystack_gateway = PaystackGateway()
