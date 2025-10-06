"""
OAuth2 authentication handler
"""
import logging
from requests_oauthlib import OAuth2Session
from django.conf import settings

logger = logging.getLogger(__name__)


class OAuth2Handler:
    """
    Handle OAuth2 authentication flow
    """
    
    # OAuth2 configurations for different providers
    OAUTH_CONFIGS = {
        'quickbooks': {
            'authorization_base_url': 'https://appcenter.intuit.com/connect/oauth2',
            'token_url': 'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer',
            'scope': ['com.intuit.quickbooks.accounting']
        },
        'xero': {
            'authorization_base_url': 'https://login.xero.com/identity/connect/authorize',
            'token_url': 'https://identity.xero.com/connect/token',
            'scope': ['accounting.transactions', 'accounting.contacts']
        }
    }
    
    def get_authorization_url(self, provider, redirect_uri):
        """
        Generate OAuth2 authorization URL
        
        Args:
            provider: Provider name
            redirect_uri: Callback URL
            
        Returns:
            Authorization URL
        """
        try:
            config = self.OAUTH_CONFIGS.get(provider)
            
            if not config:
                raise ValueError(f"Unknown provider: {provider}")
            
            # Get client credentials from settings
            client_id = getattr(settings, f'{provider.upper()}_CLIENT_ID')
            
            oauth = OAuth2Session(
                client_id,
                redirect_uri=redirect_uri,
                scope=config['scope']
            )
            
            authorization_url, state = oauth.authorization_url(
                config['authorization_base_url']
            )
            
            logger.info(f"Generated authorization URL for {provider}")
            
            return {
                'authorization_url': authorization_url,
                'state': state
            }
            
        except Exception as e:
            logger.error(f"Error generating authorization URL: {str(e)}")
            raise
    
    def handle_callback(self, provider, code, redirect_uri):
        """
        Exchange authorization code for access token
        
        Args:
            provider: Provider name
            code: Authorization code
            redirect_uri: Callback URL
            
        Returns:
            Token data
        """
        try:
            config = self.OAUTH_CONFIGS.get(provider)
            
            if not config:
                raise ValueError(f"Unknown provider: {provider}")
            
            # Get client credentials
            client_id = getattr(settings, f'{provider.upper()}_CLIENT_ID')
            client_secret = getattr(settings, f'{provider.upper()}_CLIENT_SECRET')
            
            oauth = OAuth2Session(client_id, redirect_uri=redirect_uri)
            
            token = oauth.fetch_token(
                config['token_url'],
                code=code,
                client_secret=client_secret
            )
            
            logger.info(f"Obtained access token for {provider}")
            
            return {
                'access_token': token.get('access_token'),
                'refresh_token': token.get('refresh_token'),
                'expires_at': token.get('expires_at')
            }
            
        except Exception as e:
            logger.error(f"Error handling OAuth callback: {str(e)}")
            raise
    
    def refresh_token(self, provider, refresh_token):
        """
        Refresh expired access token
        
        Args:
            provider: Provider name
            refresh_token: Refresh token
            
        Returns:
            New token data
        """
        try:
            config = self.OAUTH_CONFIGS.get(provider)
            
            if not config:
                raise ValueError(f"Unknown provider: {provider}")
            
            # Get client credentials
            client_id = getattr(settings, f'{provider.upper()}_CLIENT_ID')
            client_secret = getattr(settings, f'{provider.upper()}_CLIENT_SECRET')
            
            oauth = OAuth2Session(client_id)
            
            token = oauth.refresh_token(
                config['token_url'],
                refresh_token=refresh_token,
                client_id=client_id,
                client_secret=client_secret
            )
            
            logger.info(f"Refreshed access token for {provider}")
            
            return {
                'access_token': token.get('access_token'),
                'refresh_token': token.get('refresh_token'),
                'expires_at': token.get('expires_at')
            }
            
        except Exception as e:
            logger.error(f"Error refreshing token: {str(e)}")
            raise


# Singleton instance
oauth2_handler = OAuth2Handler()
