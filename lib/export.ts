/**
 * Utility functions for exporting data in various formats
 */

import { logger } from "./logger"

/**
 * Export options interface
 */
export interface ExportOptions {
  fileName?: string
  includeHeaders?: boolean
  dateFormat?: string
}

/**
 * Export data to CSV format
 * @param data Array of objects to export
 * @param options Export options
 * @returns CSV string
 */
export function exportToCsv<T extends Record<string, any>>(
  data: T[],
  options: ExportOptions = {}
): string {
  if (!data || !data.length) {
    logger.warn("Attempted to export empty data to CSV", { module: "export" })
    return ""
  }
  
  const {
    includeHeaders = true,
    dateFormat = "YYYY-MM-DD HH:mm:ss",
  } = options
  
  try {
    // Get headers from first object
    const headers = Object.keys(data[0])
    
    // Create CSV rows
    const rows = data.map(item => {
      return headers.map(header => {
        const value = item[header]
        
        // Format based on value type
        if (value === null || value === undefined) {
          return ""
        } else if (value instanceof Date) {
          return formatDate(value, dateFormat)
        } else if (typeof value === "object") {
          return JSON.stringify(value).replace(/"/g, '""')
        } else {
          return String(value).replace(/"/g, '""')
        }
      }).map(cell => `"${cell}"`).join(",")
    })
    
    // Add headers if requested
    const csvContent = includeHeaders
      ? [headers.map(h => `"${h}"`).join(","), ...rows].join("\n")
      : rows.join("\n")
    
    return csvContent
  } catch (error) {
    logger.error("Failed to export data to CSV", {
      module: "export",
      metadata: { error }
    })
    throw new Error("Failed to export data to CSV")
  }
}

/**
 * Export data to JSON format
 * @param data Data to export
 * @param options Export options
 * @returns JSON string
 */
export function exportToJson<T>(
  data: T,
  options: ExportOptions = {}
): string {
  try {
    return JSON.stringify(data, null, 2)
  } catch (error) {
    logger.error("Failed to export data to JSON", {
      module: "export",
      metadata: { error }
    })
    throw new Error("Failed to export data to JSON")
  }
}

/**
 * Export data to Excel format (XLSX)
 * @param data Array of objects to export
 * @param options Export options
 * @returns Base64 encoded XLSX string
 */
export function exportToExcel<T extends Record<string, any>>(
  data: T[],
  options: ExportOptions = {}
): string {
  // This is a placeholder for actual Excel export functionality
  // In a real implementation, you would use a library like exceljs or xlsx
  // For now, we'll just return a JSON string
  logger.warn("Excel export not fully implemented, returning JSON instead", { module: "export" })
  return exportToJson(data, options)
}

/**
 * Export data to PDF format
 * @param data Array of objects to export
 * @param options Export options
 * @returns Base64 encoded PDF string
 */
export function exportToPdf<T extends Record<string, any>>(
  data: T[],
  options: ExportOptions = {}
): string {
  // This is a placeholder for actual PDF export functionality
  // In a real implementation, you would use a library like pdfmake or jspdf
  // For now, we'll just return a JSON string
  logger.warn("PDF export not fully implemented, returning JSON instead", { module: "export" })
  return exportToJson(data, options)
}

/**
 * Download exported data as a file in the browser
 * @param data Data string to download
 * @param fileName File name
 * @param mimeType MIME type of the file
 */
export function downloadFile(data: string, fileName: string, mimeType: string): void {
  if (typeof window === "undefined") {
    logger.error("Cannot download file outside of browser context", { module: "export" })
    throw new Error("Cannot download file outside of browser context")
  }
  
  try {
    const blob = new Blob([data], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    
    // Clean up
    setTimeout(() => {
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }, 100)
  } catch (error) {
    logger.error("Failed to download file", {
      module: "export",
      metadata: { error, fileName, mimeType }
    })
    throw new Error("Failed to download file")
  }
}

/**
 * Format a date according to the specified format
 * @param date Date to format
 * @param format Format string (YYYY-MM-DD HH:mm:ss)
 * @returns Formatted date string
 */
function formatDate(date: Date, format: string): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  const hours = String(date.getHours()).padStart(2, "0")
  const minutes = String(date.getMinutes()).padStart(2, "0")
  const seconds = String(date.getSeconds()).padStart(2, "0")
  
  return format
    .replace("YYYY", String(year))
    .replace("MM", month)
    .replace("DD", day)
    .replace("HH", hours)
    .replace("mm", minutes)
    .replace("ss", seconds)
}
