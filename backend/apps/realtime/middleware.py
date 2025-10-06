"""
WebSocket Authentication Middleware
Validates JWT tokens for WebSocket connections
"""
import jwt
import logging
from urllib.parse import parse_qs
from channels.db import database_sync_to_async
from channels.middleware import BaseMiddleware
from django.conf import settings
from django.contrib.auth.models import AnonymousUser

logger = logging.getLogger(__name__)


class JWTAuthMiddleware(BaseMiddleware):
    """
    Custom middleware to authenticate WebSocket connections using JWT tokens
    Token can be provided via:
    1. Query parameter: ?token=<jwt_token>
    2. Header: Authorization: Bearer <jwt_token>
    """
    
    async def __call__(self, scope, receive, send):
        # Extract token from query string or headers
        token = self.get_token_from_scope(scope)
        
        if token:
            try:
                # Decode and validate JWT token
                payload = jwt.decode(
                    token,
                    settings.JWT_SECRET_KEY,
                    algorithms=[settings.JWT_ALGORITHM]
                )
                
                # Attach user info to scope
                scope['user'] = {
                    'user_id': payload.get('user_id') or payload.get('sub'),
                    'email': payload.get('email'),
                    'role': payload.get('role'),
                    'is_authenticated': True
                }
                
                logger.debug(f"WebSocket authenticated: {scope['user']['user_id']}")
                
            except jwt.ExpiredSignatureError:
                logger.warning("WebSocket connection rejected: Token expired")
                scope['user'] = {'is_authenticated': False, 'error': 'token_expired'}
                
            except jwt.InvalidTokenError as e:
                logger.warning(f"WebSocket connection rejected: Invalid token - {str(e)}")
                scope['user'] = {'is_authenticated': False, 'error': 'invalid_token'}
        else:
            # No token provided - check if API key is present
            api_key = self.get_api_key_from_scope(scope)
            if api_key and api_key == settings.DJANGO_API_KEY:
                scope['user'] = {
                    'user_id': 'service',
                    'is_authenticated': True,
                    'is_service': True
                }
            else:
                logger.warning("WebSocket connection rejected: No authentication provided")
                scope['user'] = {'is_authenticated': False, 'error': 'no_auth'}
        
        return await super().__call__(scope, receive, send)
    
    def get_token_from_scope(self, scope):
        """
        Extract JWT token from WebSocket scope
        Checks query parameters and headers
        """
        # Try query parameters first
        query_string = scope.get('query_string', b'').decode()
        query_params = parse_qs(query_string)
        
        if 'token' in query_params:
            return query_params['token'][0]
        
        # Try headers
        headers = dict(scope.get('headers', []))
        
        # Check Authorization header
        auth_header = headers.get(b'authorization', b'').decode()
        if auth_header.startswith('Bearer '):
            return auth_header.split(' ')[1]
        
        return None
    
    def get_api_key_from_scope(self, scope):
        """Extract API key from headers"""
        headers = dict(scope.get('headers', []))
        return headers.get(b'x-api-key', b'').decode()


class RateLimitMiddleware(BaseMiddleware):
    """
    Rate limiting middleware for WebSocket connections
    Limits messages per connection
    """
    
    def __init__(self, inner):
        super().__init__(inner)
        self.message_counts = {}
        self.rate_limit = 100  # messages per minute
        self.time_window = 60  # seconds
    
    async def __call__(self, scope, receive, send):
        from time import time
        
        channel_name = scope.get('channel_name')
        current_time = time()
        
        # Initialize or update message count
        if channel_name not in self.message_counts:
            self.message_counts[channel_name] = {
                'count': 0,
                'window_start': current_time
            }
        
        # Check if we need to reset the window
        window_data = self.message_counts[channel_name]
        if current_time - window_data['window_start'] > self.time_window:
            window_data['count'] = 0
            window_data['window_start'] = current_time
        
        # Attach rate limit info to scope
        scope['rate_limit'] = {
            'limit': self.rate_limit,
            'remaining': max(0, self.rate_limit - window_data['count']),
            'reset_at': window_data['window_start'] + self.time_window
        }
        
        return await super().__call__(scope, receive, send)
    
    def increment_count(self, channel_name):
        """Increment message count for a channel"""
        if channel_name in self.message_counts:
            self.message_counts[channel_name]['count'] += 1
    
    def is_rate_limited(self, channel_name):
        """Check if channel is rate limited"""
        if channel_name not in self.message_counts:
            return False
        return self.message_counts[channel_name]['count'] >= self.rate_limit


def JWTAuthMiddlewareStack(inner):
    """
    Convenience function to apply JWT auth middleware
    """
    return JWTAuthMiddleware(RateLimitMiddleware(inner))
