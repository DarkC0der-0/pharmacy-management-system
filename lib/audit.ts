import { PrismaClient } from "@prisma/client"
import { logger } from "./logger"

// Initialize Prisma client
const prisma = new PrismaClient()

export type AuditAction = 
  | "LOGIN" 
  | "LOGOUT" 
  | "CREATE" 
  | "UPDATE" 
  | "DELETE" 
  | "VIEW" 
  | "EXPORT" 
  | "PRINT" 
  | "BACKUP" 
  | "RESTORE" 
  | "SETTINGS_CHANGE" 
  | "PASSWORD_CHANGE" 
  | "PERMISSION_CHANGE"
  | "INVENTORY_ADJUSTMENT"
  | "PRESCRIPTION_FILL"
  | "SALE_COMPLETE"
  | "REFUND"
  | "SYSTEM_ERROR"
  | "SECURITY_ALERT"

export interface AuditLogEntry {
  id?: string
  action: AuditAction
  userId: string
  resourceType?: string
  resourceId?: string
  details: string
  metadata?: Record<string, any>
  ipAddress?: string
  userAgent?: string
  timestamp?: Date
}

/**
 * Create an audit log entry
 * @param entry Audit log entry data
 * @returns Created audit log entry
 */
export async function createAuditLog(entry: AuditLogEntry): Promise<any> {
  try {
    const logEntry = await prisma.auditLog.create({
      data: {
        action: entry.action,
        userId: entry.userId,
        resourceType: entry.resourceType || null,
        resourceId: entry.resourceId || null,
        details: entry.details,
        metadata: entry.metadata ? JSON.stringify(entry.metadata) : null,
        ipAddress: entry.ipAddress || null,
        userAgent: entry.userAgent || null,
        timestamp: entry.timestamp || new Date()
      }
    })
    
    logger.info(`Audit log created: ${entry.action}`, {
      module: "audit",
      metadata: {
        action: entry.action,
        userId: entry.userId,
        resourceType: entry.resourceType,
        resourceId: entry.resourceId
      }
    })
    
    return logEntry
  } catch (error) {
    logger.error("Failed to create audit log", { module: "audit", metadata: { error, entry } })
    // Don't throw error to prevent disrupting application flow
    // Just log the failure
    return null
  }
}

/**
 * Get audit logs with filtering and pagination
 * @param filters Filter criteria
 * @param pagination Pagination options
 * @returns Paginated audit logs
 */
export async function getAuditLogs({
  filters = {},
  pagination = { page: 1, limit: 20 }
}: {
  filters?: {
    userId?: string
    action?: AuditAction | AuditAction[]
    resourceType?: string
    resourceId?: string
    startDate?: Date
    endDate?: Date
    searchTerm?: string
  },
  pagination?: {
    page: number
    limit: number
  }
}): Promise<{ data: any[], total: number, page: number, limit: number }> {
  try {
    const { userId, action, resourceType, resourceId, startDate, endDate, searchTerm } = filters
    const { page, limit } = pagination
    
    // Build where clause
    const where: any = {}
    
    if (userId) where.userId = userId
    if (action) {
      if (Array.isArray(action)) {
        where.action = { in: action }
      } else {
        where.action = action
      }
    }
    if (resourceType) where.resourceType = resourceType
    if (resourceId) where.resourceId = resourceId
    
    // Date range
    if (startDate || endDate) {
      where.timestamp = {}
      if (startDate) where.timestamp.gte = startDate
      if (endDate) where.timestamp.lte = endDate
    }
    
    // Search term (in details field)
    if (searchTerm) {
      where.details = {
        contains: searchTerm,
        mode: 'insensitive'
      }
    }
    
    // Get total count
    const total = await prisma.auditLog.count({ where })
    
    // Get paginated data
    const data = await prisma.auditLog.findMany({
      where,
      orderBy: {
        timestamp: 'desc'
      },
      skip: (page - 1) * limit,
      take: limit
    })
    
    // Parse metadata JSON strings back to objects
    const formattedData = data.map(log => ({
      ...log,
      metadata: log.metadata ? JSON.parse(log.metadata as string) : null
    }))
    
    return {
      data: formattedData,
      total,
      page,
      limit
    }
  } catch (error) {
    logger.error("Failed to retrieve audit logs", { module: "audit", metadata: { error, filters, pagination } })
    throw new Error("Failed to retrieve audit logs: " + (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Get audit logs for a specific user
 * @param userId User ID
 * @param limit Number of logs to retrieve
 * @returns User audit logs
 */
export async function getUserAuditLogs(userId: string, limit = 10): Promise<any[]> {
  try {
    const logs = await prisma.auditLog.findMany({
      where: { userId },
      orderBy: { timestamp: 'desc' },
      take: limit
    })
    
    // Parse metadata JSON strings back to objects
    return logs.map(log => ({
      ...log,
      metadata: log.metadata ? JSON.parse(log.metadata as string) : null
    }))
  } catch (error) {
    logger.error("Failed to retrieve user audit logs", { module: "audit", metadata: { error, userId } })
    throw new Error("Failed to retrieve user audit logs: " + (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Get audit logs for a specific resource
 * @param resourceType Resource type
 * @param resourceId Resource ID
 * @returns Resource audit logs
 */
export async function getResourceAuditLogs(resourceType: string, resourceId: string): Promise<any[]> {
  try {
    const logs = await prisma.auditLog.findMany({
      where: { resourceType, resourceId },
      orderBy: { timestamp: 'desc' }
    })
    
    // Parse metadata JSON strings back to objects
    return logs.map(log => ({
      ...log,
      metadata: log.metadata ? JSON.parse(log.metadata as string) : null
    }))
  } catch (error) {
    logger.error("Failed to retrieve resource audit logs", { 
      module: "audit", 
      metadata: { error, resourceType, resourceId } 
    })
    throw new Error("Failed to retrieve resource audit logs: " + 
      (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Create an audit log middleware for API routes
 * @param defaultResourceType Default resource type
 * @returns Middleware function
 */
export function createAuditMiddleware(defaultResourceType?: string) {
  return async (req: any, res: any, next: () => void) => {
    const originalSend = res.send
    
    // Override send method to capture response
    res.send = function(body: any) {
      res.body = body
      originalSend.call(this, body)
      return this
    }
    
    // Continue with request
    next()
    
    // After response is sent, log the action
    try {
      // Only log successful requests
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const userId = req.user?.id || 'anonymous'
        const method = req.method
        let action: AuditAction
        
        // Determine action based on HTTP method
        switch (method) {
          case 'GET':
            action = 'VIEW'
            break
          case 'POST':
            action = 'CREATE'
            break
          case 'PUT':
          case 'PATCH':
            action = 'UPDATE'
            break
          case 'DELETE':
            action = 'DELETE'
            break
          default:
            action = 'VIEW'
        }
        
        // Extract resource info from URL
        const urlParts = req.url.split('/')
        const resourceType = defaultResourceType || urlParts[1] || 'unknown'
        const resourceId = urlParts[2] || null
        
        await createAuditLog({
          action,
          userId,
          resourceType,
          resourceId,
          details: `${method} ${req.url}`,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          metadata: {
            query: req.query,
            body: req.body,
            responseStatus: res.statusCode
          }
        })
      }
    } catch (error) {
      logger.error("Audit middleware error", { module: "audit", metadata: { error } })
    }
  }
}
