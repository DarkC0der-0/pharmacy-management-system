"""
Django admin configuration for core models

Note: Core models (User, Role, Product, Customer, Sale, Batch) are managed by Prisma in Next.js.
These tables exist in PostgreSQL but not in Django's SQLite database.
Admin registrations are disabled to prevent errors.

To enable admin for these models:
1. Configure Django to use the same PostgreSQL database as Next.js
2. Uncomment the admin class registrations below
"""
from django.contrib import admin

# Customize admin site header
admin.site.site_header = "Pharmacy Management System - Django Backend"
admin.site.site_title = "Pharmacy Admin"
admin.site.index_title = "Backend Administration"

# Admin classes are commented out because tables don't exist in SQLite
# Uncomment when connecting to PostgreSQL database

# from .models import User, Role, Product, Customer, Sale, Batch
#
# @admin.register(User)
# class UserAdmin(admin.ModelAdmin):
#     list_display = ('email', 'name', 'role_id', 'is_active', 'created_at')
#     list_filter = ('is_active', 'created_at')
#     search_fields = ('email', 'name')
#     readonly_fields = ('id', 'created_at', 'updated_at')
#
# @admin.register(Role)
# class RoleAdmin(admin.ModelAdmin):
#     list_display = ('name', 'description', 'created_at')
#     search_fields = ('name',)
#     readonly_fields = ('id', 'created_at', 'updated_at')
#
# @admin.register(Product)
# class ProductAdmin(admin.ModelAdmin):
#     list_display = ('name', 'category', 'brand', 'selling_price', 'is_active', 'created_at')
#     list_filter = ('category', 'is_active', 'requires_prescription')
#     search_fields = ('name', 'generic_name', 'barcode')
#     readonly_fields = ('id', 'created_at', 'updated_at')
#
# @admin.register(Customer)
# class CustomerAdmin(admin.ModelAdmin):
#     list_display = ('name', 'email', 'phone', 'city', 'is_active', 'created_at')
#     list_filter = ('is_active', 'city')
#     search_fields = ('name', 'email', 'phone')
#     readonly_fields = ('id', 'created_at', 'updated_at')
#
# @admin.register(Sale)
# class SaleAdmin(admin.ModelAdmin):
#     list_display = ('sale_number', 'customer_id', 'total', 'payment_method', 'payment_status', 'sale_date')
#     list_filter = ('payment_method', 'payment_status', 'sale_date')
#     search_fields = ('sale_number',)
#     readonly_fields = ('id', 'created_at', 'updated_at')
#
# @admin.register(Batch)
# class BatchAdmin(admin.ModelAdmin):
#     list_display = ('batch_number', 'product_id', 'quantity', 'expiry_date', 'is_active')
#     list_filter = ('is_active', 'expiry_date')
#     search_fields = ('batch_number',)
#     readonly_fields = ('id', 'created_at', 'updated_at')
