import axios from 'axios'
import { logger } from '../logger'
import { config } from '../config'

// Types for supplier integration
export interface SupplierSystem {
  id: string
  name: string
  apiUrl: string
  apiKey?: string
  active: boolean
}

export interface SupplierProduct {
  supplierProductId: string
  name: string
  sku: string
  description?: string
  price: number
  minOrderQuantity: number
  availableQuantity: number
  category?: string
  manufacturer?: string
  leadTime?: number // in days
  imageUrl?: string
}

export interface OrderRequest {
  products: Array<{
    supplierProductId: string
    quantity: number
    unitPrice: number
  }>
  shippingAddress: {
    name: string
    street: string
    city: string
    state: string
    postalCode: string
    country: string
  }
  purchaseOrderNumber: string
  requestedDeliveryDate?: Date
  notes?: string
}

export interface OrderResponse {
  orderId: string
  status: 'confirmed' | 'pending' | 'rejected'
  estimatedDeliveryDate?: Date
  totalAmount: number
  trackingNumber?: string
  rejectionReason?: string
}

/**
 * Get available supplier systems
 * @returns List of supplier systems
 */
export async function getSupplierSystems(): Promise<SupplierSystem[]> {
  try {
    // In a real system, this might come from a database
    // For now, we'll return from config
    return config.integrations.suppliers.map(supplier => ({
      id: supplier.id,
      name: supplier.name,
      apiUrl: supplier.apiUrl,
      active: supplier.enabled
    }))
  } catch (error) {
    logger.error('Failed to get supplier systems', { module: 'supplier', metadata: { error } })
    return []
  }
}

/**
 * Get products from a specific supplier
 * @param supplierId Supplier system ID
 * @param searchTerm Optional search term
 * @param category Optional category filter
 * @returns List of supplier products
 */
export async function getSupplierProducts(
  supplierId: string,
  searchTerm?: string,
  category?: string
): Promise<SupplierProduct[]> {
  try {
    const supplierConfig = config.integrations.suppliers.find(s => s.id === supplierId)
    
    if (!supplierConfig || !supplierConfig.enabled) {
      logger.warn('Supplier integration is disabled or not found', { 
        module: 'supplier', 
        metadata: { supplierId } 
      })
      return []
    }

    const params: Record<string, string> = {}
    if (searchTerm) params.search = searchTerm
    if (category) params.category = category

    const response = await axios.get(`${supplierConfig.apiUrl}/products`, {
      params,
      headers: {
        'Authorization': `Bearer ${supplierConfig.apiKey}`,
        'Content-Type': 'application/json'
      }
    })

    return response.data.products
  } catch (error) {
    logger.error('Failed to get supplier products', { 
      module: 'supplier', 
      metadata: { error, supplierId, searchTerm, category } 
    })
    
    // Return mock data in development mode
    if (process.env.NODE_ENV === 'development') {
      return getMockSupplierProducts(supplierId, searchTerm, category)
    }
    
    throw new Error('Failed to get supplier products: ' + (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Check product availability with a supplier
 * @param supplierId Supplier system ID
 * @param productIds List of supplier product IDs
 * @returns Availability information
 */
export async function checkProductAvailability(
  supplierId: string,
  productIds: string[]
): Promise<Record<string, { available: boolean; quantity: number; estimatedRestockDate?: Date }>> {
  try {
    const supplierConfig = config.integrations.suppliers.find(s => s.id === supplierId)
    
    if (!supplierConfig || !supplierConfig.enabled) {
      logger.warn('Supplier integration is disabled or not found', { 
        module: 'supplier', 
        metadata: { supplierId } 
      })
      return {}
    }

    const response = await axios.post(
      `${supplierConfig.apiUrl}/check-availability`,
      { productIds },
      {
        headers: {
          'Authorization': `Bearer ${supplierConfig.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    )

    return response.data.availability
  } catch (error) {
    logger.error('Failed to check product availability', { 
      module: 'supplier', 
      metadata: { error, supplierId, productIds } 
    })
    
    // Return mock data in development mode
    if (process.env.NODE_ENV === 'development') {
      return getMockProductAvailability(productIds)
    }
    
    throw new Error('Failed to check product availability: ' + (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Place an order with a supplier
 * @param supplierId Supplier system ID
 * @param order Order request data
 * @returns Order response
 */
export async function placeOrder(supplierId: string, order: OrderRequest): Promise<OrderResponse> {
  try {
    const supplierConfig = config.integrations.suppliers.find(s => s.id === supplierId)
    
    if (!supplierConfig || !supplierConfig.enabled) {
      logger.warn('Supplier integration is disabled or not found', { 
        module: 'supplier', 
        metadata: { supplierId } 
      })
      return {
        orderId: 'local-' + Date.now(),
        status: 'pending',
        totalAmount: order.products.reduce((sum, p) => sum + (p.quantity * p.unitPrice), 0)
      }
    }

    const response = await axios.post(
      `${supplierConfig.apiUrl}/place-order`,
      order,
      {
        headers: {
          'Authorization': `Bearer ${supplierConfig.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    )

    return response.data
  } catch (error) {
    logger.error('Failed to place order with supplier', { 
      module: 'supplier', 
      metadata: { error, supplierId, order } 
    })
    
    // Return mock data in development mode
    if (process.env.NODE_ENV === 'development') {
      return getMockOrderResponse(order)
    }
    
    throw new Error('Failed to place order with supplier: ' + (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Check status of an order
 * @param supplierId Supplier system ID
 * @param orderId Order ID
 * @returns Order status
 */
export async function checkOrderStatus(supplierId: string, orderId: string): Promise<OrderResponse> {
  try {
    const supplierConfig = config.integrations.suppliers.find(s => s.id === supplierId)
    
    if (!supplierConfig || !supplierConfig.enabled) {
      logger.warn('Supplier integration is disabled or not found', { 
        module: 'supplier', 
        metadata: { supplierId } 
      })
      return {
        orderId,
        status: 'pending',
        totalAmount: 0
      }
    }

    const response = await axios.get(
      `${supplierConfig.apiUrl}/order-status/${orderId}`,
      {
        headers: {
          'Authorization': `Bearer ${supplierConfig.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    )

    return response.data
  } catch (error) {
    logger.error('Failed to check order status', { 
      module: 'supplier', 
      metadata: { error, supplierId, orderId } 
    })
    
    // Return mock data in development mode
    if (process.env.NODE_ENV === 'development') {
      return {
        orderId,
        status: Math.random() > 0.3 ? 'confirmed' : 'pending',
        estimatedDeliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        totalAmount: Math.floor(Math.random() * 5000) + 500,
        trackingNumber: Math.random() > 0.5 ? 'TRK' + Math.floor(Math.random() * 1000000) : undefined
      }
    }
    
    throw new Error('Failed to check order status: ' + (error instanceof Error ? error.message : String(error)))
  }
}

// Mock data functions for development/testing
function getMockSupplierProducts(
  supplierId: string,
  searchTerm?: string,
  category?: string
): SupplierProduct[] {
  const products: SupplierProduct[] = [
    {
      supplierProductId: 'SP001',
      name: 'Acetaminophen 500mg',
      sku: 'MED-ACT-500',
      description: 'Pain reliever and fever reducer',
      price: 12.99,
      minOrderQuantity: 10,
      availableQuantity: 500,
      category: 'Pain Relief',
      manufacturer: 'PharmaCorp',
      leadTime: 3
    },
    {
      supplierProductId: 'SP002',
      name: 'Ibuprofen 200mg',
      sku: 'MED-IBU-200',
      description: 'Anti-inflammatory pain reliever',
      price: 14.50,
      minOrderQuantity: 10,
      availableQuantity: 350,
      category: 'Pain Relief',
      manufacturer: 'MediPharm',
      leadTime: 2
    },
    {
      supplierProductId: 'SP003',
      name: 'Amoxicillin 500mg',
      sku: 'MED-AMX-500',
      description: 'Antibiotic for bacterial infections',
      price: 22.75,
      minOrderQuantity: 5,
      availableQuantity: 200,
      category: 'Antibiotics',
      manufacturer: 'BioMed Labs',
      leadTime: 5
    },
    {
      supplierProductId: 'SP004',
      name: 'Loratadine 10mg',
      sku: 'MED-LOR-10',
      description: 'Antihistamine for allergy relief',
      price: 18.25,
      minOrderQuantity: 8,
      availableQuantity: 300,
      category: 'Allergy',
      manufacturer: 'AllerCare',
      leadTime: 2
    },
    {
      supplierProductId: 'SP005',
      name: 'Omeprazole 20mg',
      sku: 'MED-OMP-20',
      description: 'Proton pump inhibitor for acid reflux',
      price: 25.99,
      minOrderQuantity: 5,
      availableQuantity: 150,
      category: 'Digestive Health',
      manufacturer: 'GastroHealth',
      leadTime: 4
    }
  ]
  
  let filteredProducts = [...products]
  
  // Apply search filter if provided
  if (searchTerm) {
    const term = searchTerm.toLowerCase()
    filteredProducts = filteredProducts.filter(p => 
      p.name.toLowerCase().includes(term) || 
      p.sku.toLowerCase().includes(term) || 
      p.description?.toLowerCase().includes(term) ||
      p.manufacturer?.toLowerCase().includes(term)
    )
  }
  
  // Apply category filter if provided
  if (category) {
    filteredProducts = filteredProducts.filter(p => 
      p.category?.toLowerCase() === category.toLowerCase()
    )
  }
  
  return filteredProducts
}

function getMockProductAvailability(
  productIds: string[]
): Record<string, { available: boolean; quantity: number; estimatedRestockDate?: Date }> {
  const result: Record<string, { available: boolean; quantity: number; estimatedRestockDate?: Date }> = {}
  
  productIds.forEach(id => {
    const available = Math.random() > 0.2
    const quantity = available ? Math.floor(Math.random() * 500) + 50 : 0
    
    result[id] = {
      available,
      quantity,
      estimatedRestockDate: !available ? new Date(Date.now() + (Math.floor(Math.random() * 14) + 3) * 24 * 60 * 60 * 1000) : undefined
    }
  })
  
  return result
}

function getMockOrderResponse(order: OrderRequest): OrderResponse {
  const confirmed = Math.random() > 0.1
  const totalAmount = order.products.reduce((sum, p) => sum + (p.quantity * p.unitPrice), 0)
  
  return {
    orderId: 'order-' + Date.now(),
    status: confirmed ? 'confirmed' : 'pending',
    estimatedDeliveryDate: confirmed ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) : undefined, // 7 days from now
    totalAmount,
    trackingNumber: confirmed ? 'TRK' + Math.floor(Math.random() * 1000000) : undefined
  }
}
