"""
Custom exception handlers for REST API
"""
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
import logging

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """
    Custom exception handler for DRF
    Returns consistent error responses
    """
    # Call REST framework's default exception handler first
    response = exception_handler(exc, context)

    if response is not None:
        # Customize the response data
        custom_response_data = {
            'error': True,
            'message': str(exc),
            'details': response.data if isinstance(response.data, dict) else {'detail': response.data}
        }
        response.data = custom_response_data
    else:
        # Handle unexpected exceptions
        logger.error(f"Unhandled exception: {str(exc)}", exc_info=True)
        response = Response(
            {
                'error': True,
                'message': 'An unexpected error occurred',
                'details': {'detail': str(exc)}
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

    return response


class NextJSAPIError(Exception):
    """Exception raised when Next.js API call fails"""
    pass


class WebhookValidationError(Exception):
    """Exception raised when webhook signature validation fails"""
    pass
