import { PrismaClient } from "@prisma/client"
import { logger } from "./logger"

// Initialize Prisma client
const prisma = new PrismaClient()

export interface BackupData {
  timestamp: string
  version: string
  data: {
    users: any[]
    products: any[]
    categories: any[]
    suppliers: any[]
    customers: any[]
    prescriptions: any[]
    sales: any[]
    transactions: any[]
    [key: string]: any
  }
  metadata: {
    createdBy: string
    description?: string
    systemVersion: string
  }
}

/**
 * Create a backup of the database
 * @param userId ID of the user creating the backup
 * @param description Optional description of the backup
 * @returns Backup data as JSON string
 */
export async function createBackup(userId: string, description?: string): Promise<string> {
  try {
    logger.info("Creating database backup", { module: "backup", metadata: { userId } })
    
    // Get data from all tables
    const [
      users,
      products,
      categories,
      suppliers,
      customers,
      prescriptions,
      sales,
      transactions
    ] = await Promise.all([
      prisma.user.findMany(),
      prisma.product.findMany(),
      prisma.category.findMany(),
      prisma.supplier.findMany(),
      prisma.customer.findMany(),
      prisma.prescription.findMany(),
      prisma.sale.findMany(),
      prisma.transaction.findMany(),
    ])
    
    // Create backup object
    const backup: BackupData = {
      timestamp: new Date().toISOString(),
      version: "1.0",
      data: {
        users,
        products,
        categories,
        suppliers,
        customers,
        prescriptions,
        sales,
        transactions
      },
      metadata: {
        createdBy: userId,
        description,
        systemVersion: process.env.APP_VERSION || "1.0.0"
      }
    }
    
    logger.info("Backup created successfully", { 
      module: "backup", 
      metadata: { 
        timestamp: backup.timestamp,
        tables: Object.keys(backup.data),
        recordCounts: Object.entries(backup.data).map(([table, data]) => `${table}: ${data.length}`)
      } 
    })
    
    return JSON.stringify(backup)
  } catch (error) {
    logger.error("Failed to create backup", { module: "backup", metadata: { error } })
    throw new Error("Failed to create backup: " + (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Restore database from backup
 * @param backupData Backup data as JSON string
 * @param userId ID of the user performing the restore
 * @param options Restore options
 * @returns Success message
 */
export async function restoreBackup(
  backupData: string, 
  userId: string,
  options: { 
    clearExisting?: boolean,
    tables?: string[]
  } = {}
): Promise<string> {
  try {
    const backup: BackupData = JSON.parse(backupData)
    
    // Validate backup format
    if (!backup.timestamp || !backup.data || !backup.version) {
      throw new Error("Invalid backup format")
    }
    
    logger.info("Starting database restore", { 
      module: "backup", 
      metadata: { 
        userId,
        backupTimestamp: backup.timestamp,
        backupVersion: backup.version,
        options
      } 
    })
    
    // Determine which tables to restore
    const tablesToRestore = options.tables || Object.keys(backup.data)
    
    // Start a transaction for atomicity
    await prisma.$transaction(async (tx) => {
      // For each table in the backup
      for (const table of tablesToRestore) {
        if (!backup.data[table]) continue
        
        const modelName = table.charAt(0).toUpperCase() + table.slice(1, -1) // Convert 'users' to 'User'
        const model = (tx as any)[table.slice(0, -1)] // Get model from transaction
        
        if (!model) {
          logger.warn(`Model not found for table: ${table}`, { module: "backup" })
          continue
        }
        
        // Clear existing data if requested
        if (options.clearExisting) {
          logger.info(`Clearing existing data from ${table}`, { module: "backup" })
          await model.deleteMany({})
        }
        
        // Insert backup data
        if (backup.data[table].length > 0) {
          logger.info(`Restoring ${backup.data[table].length} records to ${table}`, { module: "backup" })
          
          // Insert in batches to avoid memory issues
          const batchSize = 100
          for (let i = 0; i < backup.data[table].length; i += batchSize) {
            const batch = backup.data[table].slice(i, i + batchSize)
            
            // Create records without relations first
            await Promise.all(
              batch.map(async (record: any) => {
                // Remove id to avoid conflicts and let the database generate new ones
                const { id, ...data } = record
                
                try {
                  await model.create({ data })
                } catch (error) {
                  logger.error(`Failed to restore record in ${table}`, { 
                    module: "backup", 
                    metadata: { error, record } 
                  })
                }
              })
            )
          }
        }
      }
      
      // Log the restore operation
      await tx.auditLog.create({
        data: {
          action: "RESTORE_BACKUP",
          userId,
          details: `Restored backup from ${backup.timestamp}`,
          timestamp: new Date()
        }
      })
    })
    
    logger.info("Database restore completed successfully", { module: "backup" })
    return `Database restored successfully from backup created on ${new Date(backup.timestamp).toLocaleString()}`
  } catch (error) {
    logger.error("Failed to restore backup", { module: "backup", metadata: { error } })
    throw new Error("Failed to restore backup: " + (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Validate a backup file
 * @param backupData Backup data as JSON string
 * @returns Validation result with backup info
 */
export function validateBackup(backupData: string): { 
  valid: boolean, 
  message: string,
  info?: {
    timestamp: string,
    tables: string[],
    recordCounts: Record<string, number>,
    createdBy: string,
    version: string
  }
} {
  try {
    const backup: BackupData = JSON.parse(backupData)
    
    // Check required fields
    if (!backup.timestamp || !backup.data || !backup.version || !backup.metadata) {
      return { valid: false, message: "Invalid backup format: missing required fields" }
    }
    
    // Check data structure
    const requiredTables = ["users", "products", "categories"]
    for (const table of requiredTables) {
      if (!backup.data[table]) {
        return { valid: false, message: `Invalid backup format: missing required table '${table}'` }
      }
    }
    
    // Return validation success with backup info
    return {
      valid: true,
      message: "Backup is valid",
      info: {
        timestamp: backup.timestamp,
        tables: Object.keys(backup.data),
        recordCounts: Object.fromEntries(
          Object.entries(backup.data).map(([table, data]) => [table, data.length])
        ),
        createdBy: backup.metadata.createdBy,
        version: backup.version
      }
    }
  } catch (error) {
    return { 
      valid: false, 
      message: "Invalid backup format: " + (error instanceof Error ? error.message : String(error))
    }
  }
}
