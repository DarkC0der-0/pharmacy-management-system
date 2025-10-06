"""
Django admin interface for payments
"""
from django.contrib import admin
from django.utils.html import format_html
from django.utils import timezone
from .models import Payment, Refund, PaymentMethod, PaymentReconciliation, FraudCheck


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    """Admin interface for payments"""
    
    list_display = [
        'payment_id',
        'gateway_badge',
        'amount_display',
        'status_badge',
        'customer_id',
        'created_at',
        'duration'
    ]
    list_filter = ['gateway', 'status', 'payment_method', 'created_at']
    search_fields = ['payment_id', 'external_id', 'customer_id', 'customer_email']
    readonly_fields = [
        'payment_id', 'external_id', 'created_at', 'completed_at',
        'receipt_url', 'authorization_url', 'duration'
    ]
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Payment Info', {
            'fields': ('payment_id', 'external_id', 'gateway', 'status')
        }),
        ('Amount', {
            'fields': ('amount', 'currency')
        }),
        ('Customer', {
            'fields': ('customer_id', 'customer_email')
        }),
        ('Payment Method', {
            'fields': ('payment_method', 'payment_method_details')
        }),
        ('URLs', {
            'fields': ('receipt_url', 'authorization_url', 'callback_url'),
            'classes': ('collapse',)
        }),
        ('Timing', {
            'fields': ('created_at', 'completed_at', 'duration')
        }),
        ('Error', {
            'fields': ('error_message', 'error_code'),
            'classes': ('collapse',)
        }),
        ('Metadata', {
            'fields': ('metadata', 'idempotency_key'),
            'classes': ('collapse',)
        }),
    )
    
    actions = ['process_refund', 'mark_as_failed']
    
    def gateway_badge(self, obj):
        """Display gateway as badge"""
        colors = {'stripe': '#635BFF', 'paystack': '#00C3F7'}
        color = colors.get(obj.gateway, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.gateway.upper()
        )
    gateway_badge.short_description = 'Gateway'
    
    def amount_display(self, obj):
        """Display amount with currency"""
        return f"{obj.currency} {obj.amount}"
    amount_display.short_description = 'Amount'
    
    def status_badge(self, obj):
        """Display status as badge"""
        colors = {
            'pending': '#ffc107',
            'processing': '#17a2b8',
            'succeeded': '#28a745',
            'failed': '#dc3545',
            'refunded': '#6c757d',
            'partially_refunded': '#fd7e14',
            'canceled': '#6c757d'
        }
        color = colors.get(obj.status, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'
    
    def duration(self, obj):
        """Calculate payment duration"""
        if obj.completed_at and obj.created_at:
            delta = obj.completed_at - obj.created_at
            seconds = delta.total_seconds()
            if seconds < 60:
                return f"{seconds:.0f}s"
            else:
                return f"{seconds/60:.1f}m"
        return "N/A"
    duration.short_description = 'Duration'
    
    def process_refund(self, request, queryset):
        """Process refund for selected payments"""
        count = 0
        for payment in queryset.filter(status='succeeded'):
            try:
                from .gateways.stripe import stripe_gateway
                from .gateways.paystack import paystack_gateway
                
                if payment.gateway == 'stripe':
                    result = stripe_gateway.create_refund(payment.external_id)
                elif payment.gateway == 'paystack':
                    result = paystack_gateway.create_refund(payment.external_id)
                
                Refund.objects.create(
                    payment=payment,
                    external_id=result['id'],
                    amount=payment.amount,
                    reason='Admin refund',
                    status='succeeded'
                )
                
                payment.status = 'refunded'
                payment.save()
                count += 1
            except Exception as e:
                self.message_user(request, f"Error refunding {payment.payment_id}: {str(e)}", level='error')
        
        self.message_user(request, f"Processed {count} refunds")
    process_refund.short_description = "Process refund for selected payments"


@admin.register(Refund)
class RefundAdmin(admin.ModelAdmin):
    """Admin interface for refunds"""
    
    list_display = [
        'refund_id',
        'payment',
        'amount',
        'status_badge',
        'created_at'
    ]
    list_filter = ['status', 'created_at']
    search_fields = ['refund_id', 'external_id', 'payment__payment_id']
    readonly_fields = ['refund_id', 'external_id', 'created_at', 'processed_at']
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Refund Info', {
            'fields': ('refund_id', 'external_id', 'payment', 'status')
        }),
        ('Details', {
            'fields': ('amount', 'reason')
        }),
        ('Timing', {
            'fields': ('created_at', 'processed_at')
        }),
        ('Error', {
            'fields': ('error_message', 'error_code'),
            'classes': ('collapse',)
        }),
    )
    
    def status_badge(self, obj):
        """Display status as badge"""
        colors = {
            'pending': '#ffc107',
            'succeeded': '#28a745',
            'failed': '#dc3545',
            'canceled': '#6c757d'
        }
        color = colors.get(obj.status, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'


@admin.register(PaymentMethod)
class PaymentMethodAdmin(admin.ModelAdmin):
    """Admin interface for payment methods"""
    
    list_display = [
        'method_id',
        'customer_id',
        'gateway',
        'type',
        'display_info',
        'is_default',
        'is_active',
        'created_at'
    ]
    list_filter = ['gateway', 'type', 'is_default', 'is_active', 'created_at']
    search_fields = ['method_id', 'customer_id', 'external_id', 'last4']
    readonly_fields = ['method_id', 'external_id', 'created_at', 'last_used_at']
    
    fieldsets = (
        ('Method Info', {
            'fields': ('method_id', 'customer_id', 'gateway', 'external_id', 'type')
        }),
        ('Card Details', {
            'fields': ('last4', 'brand', 'exp_month', 'exp_year'),
            'classes': ('collapse',)
        }),
        ('Mobile Money', {
            'fields': ('phone_number', 'provider'),
            'classes': ('collapse',)
        }),
        ('Status', {
            'fields': ('is_default', 'is_active')
        }),
        ('Timing', {
            'fields': ('created_at', 'last_used_at')
        }),
    )
    
    def display_info(self, obj):
        """Display payment method info"""
        return str(obj)
    display_info.short_description = 'Info'


@admin.register(PaymentReconciliation)
class PaymentReconciliationAdmin(admin.ModelAdmin):
    """Admin interface for payment reconciliation"""
    
    list_display = [
        'reconciliation_id',
        'date',
        'gateway',
        'total_payments',
        'total_amount',
        'net_amount',
        'status_badge'
    ]
    list_filter = ['gateway', 'status', 'date']
    search_fields = ['reconciliation_id']
    readonly_fields = [
        'reconciliation_id', 'total_payments', 'total_amount',
        'total_refunds', 'total_refund_amount', 'fees', 'net_amount',
        'created_at', 'completed_at'
    ]
    date_hierarchy = 'date'
    
    fieldsets = (
        ('Reconciliation Info', {
            'fields': ('reconciliation_id', 'date', 'gateway', 'status')
        }),
        ('Payments', {
            'fields': ('total_payments', 'total_amount')
        }),
        ('Refunds', {
            'fields': ('total_refunds', 'total_refund_amount')
        }),
        ('Fees & Net', {
            'fields': ('fees', 'net_amount')
        }),
        ('Notes', {
            'fields': ('notes',)
        }),
        ('Timing', {
            'fields': ('created_at', 'completed_at')
        }),
    )
    
    actions = ['recalculate_totals']
    
    def status_badge(self, obj):
        """Display status as badge"""
        colors = {
            'pending': '#ffc107',
            'completed': '#28a745',
            'discrepancy': '#dc3545'
        }
        color = colors.get(obj.status, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'
    
    def recalculate_totals(self, request, queryset):
        """Recalculate reconciliation totals"""
        for reconciliation in queryset:
            reconciliation.calculate_totals()
        
        self.message_user(request, f"Recalculated {queryset.count()} reconciliations")
    recalculate_totals.short_description = "Recalculate totals"


@admin.register(FraudCheck)
class FraudCheckAdmin(admin.ModelAdmin):
    """Admin interface for fraud checks"""
    
    list_display = [
        'check_id',
        'payment',
        'risk_level_badge',
        'risk_score',
        'created_at'
    ]
    list_filter = ['risk_level', 'created_at']
    search_fields = ['check_id', 'payment__payment_id']
    readonly_fields = ['check_id', 'payment', 'created_at']
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Check Info', {
            'fields': ('check_id', 'payment', 'created_at')
        }),
        ('Risk Assessment', {
            'fields': ('risk_level', 'risk_score', 'flags')
        }),
        ('Checks Performed', {
            'fields': ('checks_performed',)
        }),
        ('Request Info', {
            'fields': ('ip_address', 'user_agent'),
            'classes': ('collapse',)
        }),
    )
    
    def risk_level_badge(self, obj):
        """Display risk level as badge"""
        colors = {
            'low': '#28a745',
            'medium': '#ffc107',
            'high': '#fd7e14',
            'blocked': '#dc3545'
        }
        color = colors.get(obj.risk_level, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 10px; border-radius: 3px;">{}</span>',
            color,
            obj.get_risk_level_display()
        )
    risk_level_badge.short_description = 'Risk Level'


# Customize admin site
admin.site.site_header = "Pharmacy Payment System"
admin.site.index_title = "Payment Management"
