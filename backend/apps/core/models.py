"""
Read-only models mirrored from Prisma schema
These models are managed by Next.js/Prisma, Django only reads from them
"""
from django.db import models


class User(models.Model):
    """User model - managed by Prisma"""
    id = models.CharField(primary_key=True, max_length=255)
    email = models.EmailField(unique=True)
    name = models.CharField(max_length=255, null=True, blank=True)
    password = models.CharField(max_length=255, null=True, blank=True)
    image = models.CharField(max_length=500, null=True, blank=True)
    role_id = models.CharField(max_length=255, db_column='roleId')
    is_active = models.BooleanField(default=True, db_column='isActive')
    created_at = models.DateTimeField(auto_now_add=True, db_column='createdAt')
    updated_at = models.DateTimeField(auto_now=True, db_column='updatedAt')

    class Meta:
        managed = False
        db_table = 'users'

    def __str__(self):
        return self.email


class Role(models.Model):
    """Role model - managed by Prisma"""
    id = models.CharField(primary_key=True, max_length=255)
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(null=True, blank=True)
    permissions = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True, db_column='createdAt')
    updated_at = models.DateTimeField(auto_now=True, db_column='updatedAt')

    class Meta:
        managed = False
        db_table = 'roles'

    def __str__(self):
        return self.name


class Product(models.Model):
    """Product model - managed by Prisma"""
    id = models.CharField(primary_key=True, max_length=255)
    name = models.CharField(max_length=255)
    generic_name = models.CharField(max_length=255, null=True, blank=True, db_column='genericName')
    brand = models.CharField(max_length=255, null=True, blank=True)
    category = models.CharField(max_length=100)
    subcategory = models.CharField(max_length=100, null=True, blank=True)
    dosage_form = models.CharField(max_length=100, db_column='dosageForm')
    strength = models.CharField(max_length=100, null=True, blank=True)
    barcode = models.CharField(max_length=100, unique=True, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    manufacturer = models.CharField(max_length=255, null=True, blank=True)
    requires_prescription = models.BooleanField(default=False, db_column='requiresPrescription')
    is_controlled_drug = models.BooleanField(default=False, db_column='isControlledDrug')
    min_stock_level = models.IntegerField(default=10, db_column='minStockLevel')
    max_stock_level = models.IntegerField(default=1000, db_column='maxStockLevel')
    unit_price = models.FloatField(db_column='unitPrice')
    selling_price = models.FloatField(db_column='sellingPrice')
    is_active = models.BooleanField(default=True, db_column='isActive')
    created_at = models.DateTimeField(auto_now_add=True, db_column='createdAt')
    updated_at = models.DateTimeField(auto_now=True, db_column='updatedAt')

    class Meta:
        managed = False
        db_table = 'products'

    def __str__(self):
        return self.name


class Customer(models.Model):
    """Customer model - managed by Prisma"""
    id = models.CharField(primary_key=True, max_length=255)
    name = models.CharField(max_length=255)
    email = models.EmailField(null=True, blank=True)
    phone = models.CharField(max_length=50, null=True, blank=True)
    date_of_birth = models.DateTimeField(null=True, blank=True, db_column='dateOfBirth')
    address = models.TextField(null=True, blank=True)
    city = models.CharField(max_length=100, null=True, blank=True)
    emergency_contact = models.CharField(max_length=50, null=True, blank=True, db_column='emergencyContact')
    allergies = models.TextField(null=True, blank=True)
    chronic_conditions = models.TextField(null=True, blank=True, db_column='chronicConditions')
    insurance_info = models.JSONField(null=True, blank=True, db_column='insuranceInfo')
    is_active = models.BooleanField(default=True, db_column='isActive')
    created_at = models.DateTimeField(auto_now_add=True, db_column='createdAt')
    updated_at = models.DateTimeField(auto_now=True, db_column='updatedAt')

    class Meta:
        managed = False
        db_table = 'customers'

    def __str__(self):
        return self.name


class Sale(models.Model):
    """Sale model - managed by Prisma"""
    id = models.CharField(primary_key=True, max_length=255)
    sale_number = models.CharField(max_length=100, unique=True, db_column='saleNumber')
    customer_id = models.CharField(max_length=255, null=True, blank=True, db_column='customerId')
    user_id = models.CharField(max_length=255, db_column='userId')
    sale_date = models.DateTimeField(db_column='saleDate')
    subtotal = models.FloatField()
    discount = models.FloatField(default=0)
    tax = models.FloatField(default=0)
    total = models.FloatField()
    payment_method = models.CharField(max_length=50, db_column='paymentMethod')
    payment_status = models.CharField(max_length=50, db_column='paymentStatus')
    prescription_id = models.CharField(max_length=255, null=True, blank=True, db_column='prescriptionId')
    notes = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_column='createdAt')
    updated_at = models.DateTimeField(auto_now=True, db_column='updatedAt')

    class Meta:
        managed = False
        db_table = 'sales'

    def __str__(self):
        return self.sale_number


class Batch(models.Model):
    """Batch model - managed by Prisma"""
    id = models.CharField(primary_key=True, max_length=255)
    product_id = models.CharField(max_length=255, db_column='productId')
    batch_number = models.CharField(max_length=100, db_column='batchNumber')
    expiry_date = models.DateTimeField(db_column='expiryDate')
    manufacture_date = models.DateTimeField(null=True, blank=True, db_column='manufactureDate')
    quantity = models.IntegerField()
    cost_price = models.FloatField(db_column='costPrice')
    supplier_id = models.CharField(max_length=255, null=True, blank=True, db_column='supplierId')
    received_date = models.DateTimeField(db_column='receivedDate')
    is_active = models.BooleanField(default=True, db_column='isActive')
    created_at = models.DateTimeField(auto_now_add=True, db_column='createdAt')
    updated_at = models.DateTimeField(auto_now=True, db_column='updatedAt')

    class Meta:
        managed = False
        db_table = 'batches'

    def __str__(self):
        return f"{self.batch_number}"
