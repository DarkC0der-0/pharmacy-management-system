"""
Data mapping between internal and external formats
"""
import logging

logger = logging.getLogger(__name__)


class DataMapper:
    """
    Map data between pharmacy system and external providers
    """
    
    # Field mappings for different providers
    FIELD_MAPPINGS = {
        'quickbooks': {
            'customer': {
                'id': 'Id',
                'name': 'DisplayName',
                'email': 'PrimaryEmailAddr.Address',
                'phone': 'PrimaryPhone.FreeFormNumber'
            },
            'invoice': {
                'id': 'Id',
                'customer_id': 'CustomerRef.value',
                'total': 'TotalAmt',
                'date': 'TxnDate'
            }
        },
        'xero': {
            'customer': {
                'id': 'ContactID',
                'name': 'Name',
                'email': 'EmailAddress',
                'phone': 'Phones[0].PhoneNumber'
            },
            'invoice': {
                'id': 'InvoiceID',
                'customer_id': 'Contact.ContactID',
                'total': 'Total',
                'date': 'Date'
            }
        }
    }
    
    def map_to_external(self, internal_data, provider, data_type):
        """
        Map pharmacy system data to external format
        
        Args:
            internal_data: Internal data dict
            provider: Provider name (quickbooks, xero, etc.)
            data_type: Type of data (customer, invoice, etc.)
            
        Returns:
            Mapped data dict
        """
        try:
            mapping = self.FIELD_MAPPINGS.get(provider, {}).get(data_type, {})
            
            if not mapping:
                logger.warning(f"No mapping found for {provider}.{data_type}")
                return internal_data
            
            external_data = {}
            
            for internal_field, external_field in mapping.items():
                value = internal_data.get(internal_field)
                
                if value is not None:
                    # Handle nested fields (e.g., 'PrimaryEmailAddr.Address')
                    if '.' in external_field:
                        parts = external_field.split('.')
                        current = external_data
                        for part in parts[:-1]:
                            if part not in current:
                                current[part] = {}
                            current = current[part]
                        current[parts[-1]] = value
                    else:
                        external_data[external_field] = value
            
            logger.info(f"Mapped {data_type} to {provider} format")
            
            return external_data
            
        except Exception as e:
            logger.error(f"Error mapping to external: {str(e)}")
            raise
    
    def map_from_external(self, external_data, provider, data_type):
        """
        Map external data to pharmacy system format
        
        Args:
            external_data: External data dict
            provider: Provider name
            data_type: Type of data
            
        Returns:
            Mapped data dict
        """
        try:
            mapping = self.FIELD_MAPPINGS.get(provider, {}).get(data_type, {})
            
            if not mapping:
                logger.warning(f"No mapping found for {provider}.{data_type}")
                return external_data
            
            internal_data = {}
            
            for internal_field, external_field in mapping.items():
                # Handle nested fields
                if '.' in external_field:
                    parts = external_field.split('.')
                    value = external_data
                    for part in parts:
                        if isinstance(value, dict):
                            value = value.get(part)
                        else:
                            value = None
                            break
                else:
                    value = external_data.get(external_field)
                
                if value is not None:
                    internal_data[internal_field] = value
            
            logger.info(f"Mapped {provider} {data_type} to internal format")
            
            return internal_data
            
        except Exception as e:
            logger.error(f"Error mapping from external: {str(e)}")
            raise
    
    def resolve_conflicts(self, local_data, external_data, strategy='external_wins'):
        """
        Resolve data conflicts
        
        Args:
            local_data: Local data dict
            external_data: External data dict
            strategy: Conflict resolution strategy
            
        Returns:
            Resolved data dict
        """
        try:
            if strategy == 'external_wins':
                # External data takes precedence
                resolved = {**local_data, **external_data}
            elif strategy == 'local_wins':
                # Local data takes precedence
                resolved = {**external_data, **local_data}
            elif strategy == 'newest_wins':
                # Use newest data based on updated_at field
                local_updated = local_data.get('updated_at', '')
                external_updated = external_data.get('updated_at', '')
                
                if external_updated > local_updated:
                    resolved = {**local_data, **external_data}
                else:
                    resolved = {**external_data, **local_data}
            else:
                # Default to external wins
                resolved = {**local_data, **external_data}
            
            logger.info(f"Resolved conflicts using strategy: {strategy}")
            
            return resolved
            
        except Exception as e:
            logger.error(f"Error resolving conflicts: {str(e)}")
            raise


# Singleton instance
data_mapper = DataMapper()
