/**
 * Logging utility for consistent logging across the application
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogOptions {
  module?: string;
  userId?: string;
  metadata?: Record<string, any>;
}

class Logger {
  private static instance: Logger;
  private logLevel: LogLevel = 'info';
  private isProduction = process.env.NODE_ENV === 'production';

  private constructor() {}

  /**
   * Get the singleton instance of Logger
   */
  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  /**
   * Set the minimum log level
   */
  public setLogLevel(level: LogLevel): void {
    this.logLevel = level;
  }

  /**
   * Log a debug message
   */
  public debug(message: string, options?: LogOptions): void {
    if (this.shouldLog('debug')) {
      this.log('debug', message, options);
    }
  }

  /**
   * Log an info message
   */
  public info(message: string, options?: LogOptions): void {
    if (this.shouldLog('info')) {
      this.log('info', message, options);
    }
  }

  /**
   * Log a warning message
   */
  public warn(message: string, options?: LogOptions): void {
    if (this.shouldLog('warn')) {
      this.log('warn', message, options);
    }
  }

  /**
   * Log an error message
   */
  public error(message: string | Error, options?: LogOptions): void {
    if (this.shouldLog('error')) {
      const errorMessage = message instanceof Error ? message.message : message;
      const stack = message instanceof Error ? message.stack : undefined;
      
      this.log('error', errorMessage, {
        ...options,
        metadata: {
          ...options?.metadata,
          stack,
        },
      });
    }
  }

  /**
   * Determine if a message should be logged based on the current log level
   */
  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    const currentLevelIndex = levels.indexOf(this.logLevel);
    const messageLevelIndex = levels.indexOf(level);
    
    return messageLevelIndex >= currentLevelIndex;
  }

  /**
   * Format and output a log message
   */
  private log(level: LogLevel, message: string, options?: LogOptions): void {
    const timestamp = new Date().toISOString();
    const module = options?.module || 'app';
    const userId = options?.userId || 'system';
    
    const logData = {
      timestamp,
      level,
      message,
      module,
      userId,
      ...options?.metadata,
    };
    
    if (this.isProduction) {
      // In production, output structured logs for log aggregation
      console[level](JSON.stringify(logData));
    } else {
      // In development, format logs for readability
      const color = this.getConsoleColor(level);
      const reset = '\x1b[0m';
      
      console[level](
        `${color}[${timestamp}] [${level.toUpperCase()}] [${module}]${reset} ${message}`,
        options?.metadata ? options.metadata : ''
      );
    }
  }

  /**
   * Get console color code for log level
   */
  private getConsoleColor(level: LogLevel): string {
    switch (level) {
      case 'debug': return '\x1b[34m'; // Blue
      case 'info': return '\x1b[32m';  // Green
      case 'warn': return '\x1b[33m';  // Yellow
      case 'error': return '\x1b[31m'; // Red
      default: return '\x1b[0m';       // Reset
    }
  }
}

// Export singleton instance
export const logger = Logger.getInstance();

// Export convenience functions
export const debug = (message: string, options?: LogOptions) => logger.debug(message, options);
export const info = (message: string, options?: LogOptions) => logger.info(message, options);
export const warn = (message: string, options?: LogOptions) => logger.warn(message, options);
export const error = (message: string | Error, options?: LogOptions) => logger.error(message, options);
