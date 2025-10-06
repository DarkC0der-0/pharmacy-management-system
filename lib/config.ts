/**
 * Configuration utility for centralized access to environment variables and settings
 */

import { logger } from "./logger"

interface DatabaseConfig {
  url: string
  provider: "sqlite" | "postgresql" | "mysql"
}

interface AuthConfig {
  secret: string
  maxAge: number
  providers: string[]
}

interface AppConfig {
  name: string
  url: string
  environment: "development" | "test" | "production"
  debug: boolean
}

interface Config {
  app: AppConfig
  database: DatabaseConfig
  auth: AuthConfig
  features: Record<string, boolean>
}

/**
 * Load and validate configuration from environment variables
 */
function loadConfig(): Config {
  // Determine environment
  const environment = (process.env.NODE_ENV || "development") as "development" | "test" | "production"
  const debug = environment !== "production"
  
  // Load database configuration
  const databaseUrl = process.env.DATABASE_URL || "file:./dev.db"
  let databaseProvider: "sqlite" | "postgresql" | "mysql" = "sqlite"
  
  if (databaseUrl.startsWith("postgresql://")) {
    databaseProvider = "postgresql"
  } else if (databaseUrl.startsWith("mysql://")) {
    databaseProvider = "mysql"
  }
  
  // Load auth configuration
  const authSecret = process.env.NEXTAUTH_SECRET || (debug ? "development-secret" : "")
  
  if (!authSecret && environment === "production") {
    logger.error("NEXTAUTH_SECRET is not set in production environment")
    throw new Error("NEXTAUTH_SECRET must be set in production")
  }
  
  // Feature flags
  const features: Record<string, boolean> = {
    reports: true,
    inventory: true,
    prescriptions: true,
    pos: true,
    compliance: process.env.FEATURE_COMPLIANCE === "true",
    advanced: process.env.FEATURE_ADVANCED === "true",
  }
  
  return {
    app: {
      name: "Pharmacy Management System",
      url: process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      environment,
      debug,
    },
    database: {
      url: databaseUrl,
      provider: databaseProvider,
    },
    auth: {
      secret: authSecret,
      maxAge: parseInt(process.env.SESSION_MAX_AGE || "86400", 10), // 24 hours in seconds
      providers: ["credentials"],
    },
    features,
  }
}

// Create and validate config
let config: Config

try {
  config = loadConfig()
  
  if (config.app.debug) {
    logger.debug("Configuration loaded", {
      module: "config",
      metadata: {
        environment: config.app.environment,
        database: config.database.provider,
        features: Object.entries(config.features)
          .filter(([, enabled]) => enabled)
          .map(([name]) => name),
      },
    })
  }
} catch (error) {
  logger.error("Failed to load configuration", {
    module: "config",
    metadata: { error },
  })
  
  // Provide fallback config for non-critical errors
  config = {
    app: {
      name: "Pharmacy Management System",
      url: "http://localhost:3000",
      environment: "development",
      debug: true,
    },
    database: {
      url: "file:./dev.db",
      provider: "sqlite",
    },
    auth: {
      secret: "development-fallback-secret",
      maxAge: 86400,
      providers: ["credentials"],
    },
    features: {
      reports: true,
      inventory: true,
      prescriptions: true,
      pos: true,
      compliance: false,
      advanced: false,
    },
  }
}

export default config
