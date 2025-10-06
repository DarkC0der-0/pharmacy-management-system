"""
REST API endpoints for payments
"""
import logging
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from apps.core.utils import format_error_response, format_success_response
from .models import Payment, Refund, PaymentMethod
from .serializers import PaymentSerializer, RefundSerializer, PaymentMethodSerializer
from .gateways.stripe import stripe_gateway
from .gateways.paystack import paystack_gateway

logger = logging.getLogger(__name__)


@api_view(['POST'])
def create_payment(request):
    """
    Create payment
    
    POST /api/payments/create/
    
    Body:
    {
        "amount": 150.00,
        "currency": "USD",
        "customer_id": "...",
        "payment_method": "card",
        "gateway": "stripe",
        "metadata": {...},
        "callback_url": "..."
    }
    """
    try:
        amount = request.data.get('amount')
        currency = request.data.get('currency', 'USD')
        customer_id = request.data.get('customer_id')
        payment_method = request.data.get('payment_method', 'card')
        gateway = request.data.get('gateway', 'stripe')
        metadata = request.data.get('metadata', {})
        callback_url = request.data.get('callback_url')
        customer_email = request.data.get('customer_email')
        
        if not all([amount, customer_id]):
            return Response(
                format_error_response('amount and customer_id are required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create payment based on gateway
        if gateway == 'stripe':
            result = stripe_gateway.create_payment_intent(
                amount=amount,
                currency=currency,
                customer_id=customer_id,
                metadata=metadata
            )
            
            payment = Payment.objects.create(
                external_id=result['id'],
                gateway='stripe',
                amount=amount,
                currency=currency,
                customer_id=customer_id,
                customer_email=customer_email,
                payment_method=payment_method,
                metadata=metadata,
                callback_url=callback_url,
                status='pending'
            )
            
            response_data = {
                'payment_id': str(payment.payment_id),
                'client_secret': result['client_secret'],
                'status': payment.status
            }
            
        elif gateway == 'paystack':
            result = paystack_gateway.initialize_transaction(
                amount=amount,
                email=customer_email,
                metadata=metadata,
                callback_url=callback_url
            )
            
            payment = Payment.objects.create(
                external_id=result['reference'],
                gateway='paystack',
                amount=amount,
                currency=currency,
                customer_id=customer_id,
                customer_email=customer_email,
                payment_method=payment_method,
                metadata=metadata,
                callback_url=callback_url,
                authorization_url=result['authorization_url'],
                status='pending'
            )
            
            response_data = {
                'payment_id': str(payment.payment_id),
                'authorization_url': result['authorization_url'],
                'reference': result['reference'],
                'status': payment.status
            }
        else:
            return Response(
                format_error_response('Invalid gateway'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        logger.info(f"Payment created: {payment.payment_id}")
        
        return Response(
            format_success_response(response_data, 'Payment created successfully'),
            status=status.HTTP_201_CREATED
        )
        
    except Exception as e:
        logger.error(f"Error creating payment: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to create payment', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def confirm_payment(request):
    """
    Confirm payment
    
    POST /api/payments/confirm/
    
    Body: {"payment_id": "...", "payment_method_id": "..."}
    """
    try:
        payment_id = request.data.get('payment_id')
        payment_method_id = request.data.get('payment_method_id')
        
        if not payment_id:
            return Response(
                format_error_response('payment_id is required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        payment = get_object_or_404(Payment, payment_id=payment_id)
        
        if payment.gateway == 'stripe':
            result = stripe_gateway.confirm_payment(payment.external_id)
            
            if result['status'] == 'succeeded':
                payment.mark_succeeded()
                payment.receipt_url = result.get('receipt_url')
                payment.save()
        
        elif payment.gateway == 'paystack':
            result = paystack_gateway.verify_transaction(payment.external_id)
            
            if result['status'] == 'success':
                payment.mark_succeeded()
        
        serializer = PaymentSerializer(payment)
        
        return Response(
            format_success_response(serializer.data, 'Payment confirmed')
        )
        
    except Exception as e:
        logger.error(f"Error confirming payment: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to confirm payment', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def create_refund(request):
    """
    Create refund
    
    POST /api/payments/refund/
    
    Body: {"payment_id": "...", "amount": 50.00, "reason": "..."}
    """
    try:
        payment_id = request.data.get('payment_id')
        amount = request.data.get('amount')
        reason = request.data.get('reason', 'Customer request')
        
        if not payment_id:
            return Response(
                format_error_response('payment_id is required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        payment = get_object_or_404(Payment, payment_id=payment_id)
        
        if payment.status != 'succeeded':
            return Response(
                format_error_response('Can only refund succeeded payments'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create refund based on gateway
        if payment.gateway == 'stripe':
            result = stripe_gateway.create_refund(
                payment.external_id,
                amount=amount,
                reason=reason
            )
            
            refund = Refund.objects.create(
                payment=payment,
                external_id=result['id'],
                amount=amount or payment.amount,
                reason=reason,
                status='succeeded'
            )
            
        elif payment.gateway == 'paystack':
            result = paystack_gateway.create_refund(
                payment.external_id,
                amount=amount
            )
            
            refund = Refund.objects.create(
                payment=payment,
                external_id=result['id'],
                amount=amount or payment.amount,
                reason=reason,
                status='pending'
            )
        
        refund.mark_succeeded()
        
        serializer = RefundSerializer(refund)
        
        logger.info(f"Refund created: {refund.refund_id}")
        
        return Response(
            format_success_response(serializer.data, 'Refund created successfully'),
            status=status.HTTP_201_CREATED
        )
        
    except Exception as e:
        logger.error(f"Error creating refund: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to create refund', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_payment(request, payment_id):
    """
    Get payment details
    
    GET /api/payments/{payment_id}/
    """
    try:
        payment = get_object_or_404(Payment, payment_id=payment_id)
        serializer = PaymentSerializer(payment)
        
        return Response(
            format_success_response(serializer.data, 'Payment retrieved')
        )
        
    except Exception as e:
        logger.error(f"Error getting payment: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to get payment', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_payment_history(request):
    """
    Get payment history
    
    GET /api/payments/history/
    
    Query params: ?customer_id=...&status=succeeded&limit=50
    """
    try:
        customer_id = request.query_params.get('customer_id')
        payment_status = request.query_params.get('status')
        gateway = request.query_params.get('gateway')
        limit = min(int(request.query_params.get('limit', 50)), 200)
        
        queryset = Payment.objects.all()
        
        if customer_id:
            queryset = queryset.filter(customer_id=customer_id)
        
        if payment_status:
            queryset = queryset.filter(status=payment_status)
        
        if gateway:
            queryset = queryset.filter(gateway=gateway)
        
        queryset = queryset[:limit]
        
        serializer = PaymentSerializer(queryset, many=True)
        
        return Response(
            format_success_response(
                {'payments': serializer.data, 'count': len(serializer.data)},
                f'Found {len(serializer.data)} payments'
            )
        )
        
    except Exception as e:
        logger.error(f"Error getting payment history: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to get payment history', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
def save_payment_method(request):
    """
    Save payment method
    
    POST /api/payments/methods/save/
    
    Body: {"customer_id": "...", "payment_method_id": "...", "gateway": "stripe", "is_default": true}
    """
    try:
        customer_id = request.data.get('customer_id')
        payment_method_id = request.data.get('payment_method_id')
        gateway = request.data.get('gateway', 'stripe')
        is_default = request.data.get('is_default', False)
        
        if not all([customer_id, payment_method_id]):
            return Response(
                format_error_response('customer_id and payment_method_id are required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if gateway == 'stripe':
            result = stripe_gateway.save_payment_method(customer_id, payment_method_id)
            
            payment_method = PaymentMethod.objects.create(
                customer_id=customer_id,
                gateway='stripe',
                external_id=result['id'],
                type=result['type'],
                last4=result['card']['last4'] if result['card'] else None,
                brand=result['card']['brand'] if result['card'] else None,
                exp_month=result['card']['exp_month'] if result['card'] else None,
                exp_year=result['card']['exp_year'] if result['card'] else None,
                is_default=is_default
            )
            
            if is_default:
                payment_method.set_as_default()
        
        serializer = PaymentMethodSerializer(payment_method)
        
        logger.info(f"Payment method saved: {payment_method.method_id}")
        
        return Response(
            format_success_response(serializer.data, 'Payment method saved'),
            status=status.HTTP_201_CREATED
        )
        
    except Exception as e:
        logger.error(f"Error saving payment method: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to save payment method', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def list_payment_methods(request):
    """
    List payment methods
    
    GET /api/payments/methods/
    
    Query params: ?customer_id=...
    """
    try:
        customer_id = request.query_params.get('customer_id')
        
        if not customer_id:
            return Response(
                format_error_response('customer_id is required'),
                status=status.HTTP_400_BAD_REQUEST
            )
        
        methods = PaymentMethod.objects.filter(
            customer_id=customer_id,
            is_active=True
        )
        
        serializer = PaymentMethodSerializer(methods, many=True)
        
        return Response(
            format_success_response(serializer.data, 'Payment methods retrieved')
        )
        
    except Exception as e:
        logger.error(f"Error listing payment methods: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to list payment methods', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['DELETE'])
def delete_payment_method(request, method_id):
    """
    Delete payment method
    
    DELETE /api/payments/methods/{method_id}/
    """
    try:
        method = get_object_or_404(PaymentMethod, method_id=method_id)
        
        if method.gateway == 'stripe':
            stripe_gateway.detach_payment_method(method.external_id)
        
        method.is_active = False
        method.save()
        
        logger.info(f"Payment method deleted: {method_id}")
        
        return Response(
            format_success_response({'method_id': str(method_id)}, 'Payment method deleted')
        )
        
    except Exception as e:
        logger.error(f"Error deleting payment method: {str(e)}", exc_info=True)
        return Response(
            format_error_response('Failed to delete payment method', {'detail': str(e)}),
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
