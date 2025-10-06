import React from 'react';
import { safeNumber, safeNumberFormat, safeCurrency, safePercent } from '@/lib/report-utils';

interface SafeDataDisplayProps {
  value: any;
  format?: 'number' | 'currency' | 'percent' | 'decimal' | 'text';
  decimals?: number;
  fallback?: string;
  className?: string;
}

/**
 * A component that safely displays data with proper formatting
 * and handles null/undefined values gracefully
 */
export function SafeDataDisplay({
  value,
  format = 'text',
  decimals = 1,
  fallback = '0',
  className = '',
}: SafeDataDisplayProps) {
  // Handle null/undefined values
  if (value === null || value === undefined) {
    return <span className={className}>{fallback}</span>;
  }

  // Format the value based on the specified format
  let formattedValue: string;
  
  switch (format) {
    case 'number':
      formattedValue = safeNumberFormat(value);
      break;
    case 'currency':
      formattedValue = safeCurrency(value);
      break;
    case 'percent':
      formattedValue = safePercent(value, decimals);
      break;
    case 'decimal':
      formattedValue = safeNumber(value).toFixed(decimals);
      break;
    case 'text':
    default:
      formattedValue = String(value);
  }

  return <span className={className}>{formattedValue}</span>;
}

interface SafeDataProps {
  data: any;
  path?: string;
  format?: 'number' | 'currency' | 'percent' | 'decimal' | 'text';
  decimals?: number;
  fallback?: string;
  className?: string;
}

/**
 * A component that safely accesses nested data properties
 * and displays them with proper formatting
 */
export function SafeData({
  data,
  path = '',
  format = 'text',
  decimals = 1,
  fallback = '0',
  className = '',
}: SafeDataProps) {
  // Get the value from the data object using the path
  let value: any = data;
  
  if (path) {
    try {
      const parts = path.split('.');
      for (const part of parts) {
        if (value === null || value === undefined) {
          value = undefined;
          break;
        }
        value = value[part];
      }
    } catch (e) {
      value = undefined;
    }
  }

  return (
    <SafeDataDisplay
      value={value}
      format={format}
      decimals={decimals}
      fallback={fallback}
      className={className}
    />
  );
}
