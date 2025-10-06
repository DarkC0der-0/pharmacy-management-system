"""
JWT Authentication Middleware
Validates JWT tokens from Next.js
"""
import jwt
import logging
from django.conf import settings
from django.http import JsonResponse

logger = logging.getLogger(__name__)


class JWTAuthenticationMiddleware:
    """
    Middleware to validate JWT tokens from Next.js
    Extracts user_id and attaches it to the request
    """

    def __init__(self, get_response):
        self.get_response = get_response
        # Paths that don't require authentication
        self.exempt_paths = [
            '/',  # Root endpoint
            '/admin/',
            '/api/health/',
            '/favicon.ico',
        ]

    def __call__(self, request):
        # Check if path is exempt
        if any(request.path.startswith(path) for path in self.exempt_paths):
            return self.get_response(request)

        # Get token from Authorization header
        auth_header = request.headers.get('Authorization', '')
        
        if not auth_header.startswith('Bearer '):
            # Check for API key authentication
            api_key = request.headers.get('X-API-Key', '')
            if api_key and api_key == settings.DJANGO_API_KEY:
                request.user_id = None  # Service-to-service call
                request.is_authenticated = True
                return self.get_response(request)
            
            return JsonResponse(
                {'error': 'Authentication required'},
                status=401
            )

        token = auth_header.split(' ')[1]

        try:
            # Decode JWT token
            payload = jwt.decode(
                token,
                settings.JWT_SECRET_KEY,
                algorithms=[settings.JWT_ALGORITHM]
            )
            
            # Attach user info to request
            request.user_id = payload.get('user_id') or payload.get('sub')
            request.user_email = payload.get('email')
            request.user_role = payload.get('role')
            request.is_authenticated = True
            
            logger.debug(f"Authenticated user: {request.user_id}")

        except jwt.ExpiredSignatureError:
            return JsonResponse(
                {'error': 'Token has expired'},
                status=401
            )
        except jwt.InvalidTokenError as e:
            logger.warning(f"Invalid token: {str(e)}")
            return JsonResponse(
                {'error': 'Invalid token'},
                status=401
            )

        return self.get_response(request)
