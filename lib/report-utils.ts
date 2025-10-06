import { 
  ReportData, 
  SalesReport, 
  InventoryReport, 
  PrescriptionReport, 
  CustomerReport,
  isSalesReport,
  isInventoryReport,
  isPrescriptionReport,
  isCustomerReport
} from "@/types/reports";

/**
 * Safely access a property with a default value if it's null/undefined
 */
export function safeValue<T>(value: T | null | undefined, defaultValue: T): T {
  return value !== null && value !== undefined ? value : defaultValue;
}

/**
 * Safely access a number property with a default value
 */
export function safeNumber(value: number | null | undefined): number {
  if (value === null || value === undefined || isNaN(Number(value))) {
    return 0;
  }
  return Number(value);
}

/**
 * Safely format a number as a string with locale
 */
export function safeNumberFormat(value: number | null | undefined): string {
  return safeNumber(value).toLocaleString();
}

/**
 * Safely format a number as currency
 */
export function safeCurrency(value: number | null | undefined): string {
  return `$${safeNumberFormat(value)}`;
}

/**
 * Safely format a number as percentage
 */
export function safePercent(value: number | null | undefined, decimals: number = 1): string {
  return `${safeNumber(value).toFixed(decimals)}%`;
}

/**
 * Safely calculate percentage
 */
export function calculatePercentage(numerator: number | null | undefined, denominator: number | null | undefined): number {
  const num = safeNumber(numerator);
  const den = safeNumber(denominator);
  
  if (den === 0) return 0;
  return (num / den) * 100;
}

/**
 * Safely calculate change between two values
 */
export function calculateChange(current: number | null | undefined, previous: number | null | undefined): number {
  const curr = safeNumber(current);
  const prev = safeNumber(previous);
  
  if (prev === 0) return curr > 0 ? 100 : 0;
  return ((curr - prev) / prev) * 100;
}

/**
 * Get the appropriate color for a change value
 */
export function getChangeColor(change: number, invertColors: boolean = false): string {
  if (change === 0) return "text-gray-500";
  
  if (invertColors) {
    return change > 0 ? "text-red-500" : "text-green-500";
  }
  
  return change > 0 ? "text-green-500" : "text-red-500";
}

/**
 * Get the appropriate icon name for a change value
 */
export function getChangeIcon(change: number, invertColors: boolean = false): string {
  if (change === 0) {
    return 'horizontal';
  }
  
  const isPositive = invertColors ? change < 0 : change > 0;
  return isPositive ? 'up' : 'down';
}

/**
 * Safely access array length
 */
export function safeArrayLength(arr: any[] | null | undefined): number {
  return arr && Array.isArray(arr) ? arr.length : 0;
}

/**
 * Safely access the first item of an array
 */
export function safeArrayFirst<T>(arr: T[] | null | undefined, defaultValue: T): T {
  return arr && Array.isArray(arr) && arr.length > 0 ? arr[0] : defaultValue;
}

/**
 * Safely access a nested property
 * @param obj The object to access
 * @param path The path to the property, either as a string with dot notation ('a.b.c') or as an array of keys ([0, 'name'])
 * @param defaultValue The default value to return if the property doesn't exist
 */
export function safeNestedValue<T>(obj: any, path: string | (string | number)[], defaultValue: T): T {
  try {
    let parts: (string | number)[];
    
    if (typeof path === 'string') {
      parts = path.split('.');
    } else if (Array.isArray(path)) {
      parts = path;
    } else {
      return defaultValue;
    }
    
    let current = obj;
    
    for (const part of parts) {
      if (current === null || current === undefined) {
        return defaultValue;
      }
      current = current[part];
    }
    
    return current !== null && current !== undefined ? current : defaultValue;
  } catch (e) {
    return defaultValue;
  }
}
