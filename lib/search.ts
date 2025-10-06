import { PrismaClient } from "@prisma/client"
import { logger } from "./logger"

// Initialize Prisma client
const prisma = new PrismaClient()

export interface SearchOptions {
  searchTerm: string
  filters?: Record<string, any>
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  page?: number
  limit?: number
  includeRelations?: boolean
}

export interface SearchResult<T> {
  items: T[]
  total: number
  page: number
  totalPages: number
  hasMore: boolean
}

/**
 * Perform an advanced search on products
 */
export async function searchProducts(options: SearchOptions): Promise<SearchResult<any>> {
  try {
    const {
      searchTerm,
      filters = {},
      sortBy = 'name',
      sortOrder = 'asc',
      page = 1,
      limit = 20,
      includeRelations = false
    } = options

    // Build where clause
    const where: any = {}

    // Add search term to relevant fields
    if (searchTerm) {
      where.OR = [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } },
        { sku: { contains: searchTerm, mode: 'insensitive' } },
        { batchNumber: { contains: searchTerm, mode: 'insensitive' } }
      ]
    }

    // Add filters
    if (filters.categoryId) {
      where.categoryId = filters.categoryId
    }
    
    if (filters.supplierId) {
      where.supplierId = filters.supplierId
    }
    
    if (filters.minPrice !== undefined) {
      where.price = { ...where.price, gte: parseFloat(filters.minPrice) }
    }
    
    if (filters.maxPrice !== undefined) {
      where.price = { ...where.price, lte: parseFloat(filters.maxPrice) }
    }
    
    if (filters.inStock === true) {
      where.quantity = { gt: 0 }
    }
    
    if (filters.lowStock === true) {
      where.quantity = { gt: 0, lte: filters.lowStockThreshold || 10 }
    }
    
    if (filters.expiryBefore) {
      where.expiryDate = { lte: new Date(filters.expiryBefore) }
    }

    // Count total results
    const total = await prisma.product.count({ where })

    // Calculate pagination
    const skip = (page - 1) * limit
    const totalPages = Math.ceil(total / limit)

    // Build include object for relations
    const include: any = {}
    if (includeRelations) {
      include.category = true
      include.supplier = true
    }

    // Execute search query
    const items = await prisma.product.findMany({
      where,
      include,
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit
    })

    return {
      items,
      total,
      page,
      totalPages,
      hasMore: page < totalPages
    }
  } catch (error) {
    logger.error("Product search failed", { module: "search", metadata: { error, options } })
    throw new Error("Failed to search products: " + (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Perform an advanced search on prescriptions
 */
export async function searchPrescriptions(options: SearchOptions): Promise<SearchResult<any>> {
  try {
    const {
      searchTerm,
      filters = {},
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20,
      includeRelations = false
    } = options

    // Build where clause
    const where: any = {}

    // Add search term to relevant fields
    if (searchTerm) {
      where.OR = [
        { 
          patient: { 
            OR: [
              { name: { contains: searchTerm, mode: 'insensitive' } },
              { email: { contains: searchTerm, mode: 'insensitive' } },
              { phone: { contains: searchTerm, mode: 'insensitive' } }
            ]
          }
        },
        { prescriptionNumber: { contains: searchTerm, mode: 'insensitive' } },
        { doctorName: { contains: searchTerm, mode: 'insensitive' } },
        { notes: { contains: searchTerm, mode: 'insensitive' } }
      ]
    }

    // Add filters
    if (filters.status) {
      where.status = filters.status
    }
    
    if (filters.patientId) {
      where.patientId = filters.patientId
    }
    
    if (filters.startDate) {
      where.createdAt = { ...where.createdAt, gte: new Date(filters.startDate) }
    }
    
    if (filters.endDate) {
      where.createdAt = { ...where.createdAt, lte: new Date(filters.endDate) }
    }
    
    if (filters.hasRefills === true) {
      where.refillsRemaining = { gt: 0 }
    }

    // Count total results
    const total = await prisma.prescription.count({ where })

    // Calculate pagination
    const skip = (page - 1) * limit
    const totalPages = Math.ceil(total / limit)

    // Build include object for relations
    const include: any = {}
    if (includeRelations) {
      include.patient = true
      include.medications = true
    }

    // Execute search query
    const items = await prisma.prescription.findMany({
      where,
      include,
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit
    })

    return {
      items,
      total,
      page,
      totalPages,
      hasMore: page < totalPages
    }
  } catch (error) {
    logger.error("Prescription search failed", { module: "search", metadata: { error, options } })
    throw new Error("Failed to search prescriptions: " + (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Perform an advanced search on customers
 */
export async function searchCustomers(options: SearchOptions): Promise<SearchResult<any>> {
  try {
    const {
      searchTerm,
      filters = {},
      sortBy = 'name',
      sortOrder = 'asc',
      page = 1,
      limit = 20,
      includeRelations = false
    } = options

    // Build where clause
    const where: any = {}

    // Add search term to relevant fields
    if (searchTerm) {
      where.OR = [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { email: { contains: searchTerm, mode: 'insensitive' } },
        { phone: { contains: searchTerm, mode: 'insensitive' } },
        { address: { contains: searchTerm, mode: 'insensitive' } }
      ]
    }

    // Add filters
    if (filters.hasPrescriptions === true) {
      where.prescriptions = { some: {} }
    }
    
    if (filters.registeredAfter) {
      where.createdAt = { ...where.createdAt, gte: new Date(filters.registeredAfter) }
    }
    
    if (filters.registeredBefore) {
      where.createdAt = { ...where.createdAt, lte: new Date(filters.registeredBefore) }
    }

    // Count total results
    const total = await prisma.customer.count({ where })

    // Calculate pagination
    const skip = (page - 1) * limit
    const totalPages = Math.ceil(total / limit)

    // Build include object for relations
    const include: any = {}
    if (includeRelations) {
      include.prescriptions = true
      include.transactions = true
    }

    // Execute search query
    const items = await prisma.customer.findMany({
      where,
      include,
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit
    })

    return {
      items,
      total,
      page,
      totalPages,
      hasMore: page < totalPages
    }
  } catch (error) {
    logger.error("Customer search failed", { module: "search", metadata: { error, options } })
    throw new Error("Failed to search customers: " + (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Perform a global search across multiple entities
 */
export async function globalSearch(searchTerm: string, limit = 5): Promise<{
  products: any[],
  prescriptions: any[],
  customers: any[],
  suppliers: any[],
  categories: any[]
}> {
  try {
    if (!searchTerm || searchTerm.trim().length < 2) {
      return {
        products: [],
        prescriptions: [],
        customers: [],
        suppliers: [],
        categories: []
      }
    }
    
    // Execute parallel searches
    const [products, prescriptions, customers, suppliers, categories] = await Promise.all([
      prisma.product.findMany({
        where: {
          OR: [
            { name: { contains: searchTerm, mode: 'insensitive' } },
            { sku: { contains: searchTerm, mode: 'insensitive' } }
          ]
        },
        take: limit
      }),
      
      prisma.prescription.findMany({
        where: {
          OR: [
            { prescriptionNumber: { contains: searchTerm, mode: 'insensitive' } },
            { doctorName: { contains: searchTerm, mode: 'insensitive' } },
            { patient: { name: { contains: searchTerm, mode: 'insensitive' } } }
          ]
        },
        include: { patient: true },
        take: limit
      }),
      
      prisma.customer.findMany({
        where: {
          OR: [
            { name: { contains: searchTerm, mode: 'insensitive' } },
            { email: { contains: searchTerm, mode: 'insensitive' } },
            { phone: { contains: searchTerm, mode: 'insensitive' } }
          ]
        },
        take: limit
      }),
      
      prisma.supplier.findMany({
        where: {
          OR: [
            { name: { contains: searchTerm, mode: 'insensitive' } },
            { email: { contains: searchTerm, mode: 'insensitive' } },
            { phone: { contains: searchTerm, mode: 'insensitive' } }
          ]
        },
        take: limit
      }),
      
      prisma.category.findMany({
        where: {
          name: { contains: searchTerm, mode: 'insensitive' }
        },
        take: limit
      })
    ])
    
    return {
      products,
      prescriptions,
      customers,
      suppliers,
      categories
    }
  } catch (error) {
    logger.error("Global search failed", { module: "search", metadata: { error, searchTerm } })
    throw new Error("Failed to perform global search: " + (error instanceof Error ? error.message : String(error)))
  }
}
