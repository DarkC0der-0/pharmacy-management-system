/**
 * Utility functions for data formatting
 */

/**
 * Formats a currency value
 * @param value Number to format as currency
 * @param currency Currency code (default: USD)
 * @param locale Locale for formatting (default: en-US)
 * @returns Formatted currency string
 */
export function formatCurrency(
  value: number,
  currency: string = "USD",
  locale: string = "en-US"
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

/**
 * Formats a date
 * @param date Date to format
 * @param format Format style (default: medium)
 * @param locale Locale for formatting (default: en-US)
 * @returns Formatted date string
 */
export function formatDate(
  date: Date | string | number,
  format: "short" | "medium" | "long" | "full" = "medium",
  locale: string = "en-US"
): string {
  const dateObj = date instanceof Date ? date : new Date(date)
  
  return new Intl.DateTimeFormat(locale, {
    dateStyle: format,
  }).format(dateObj)
}

/**
 * Formats a date and time
 * @param date Date to format
 * @param format Format style (default: medium)
 * @param locale Locale for formatting (default: en-US)
 * @returns Formatted date and time string
 */
export function formatDateTime(
  date: Date | string | number,
  format: "short" | "medium" | "long" | "full" = "medium",
  locale: string = "en-US"
): string {
  const dateObj = date instanceof Date ? date : new Date(date)
  
  return new Intl.DateTimeFormat(locale, {
    dateStyle: format,
    timeStyle: format,
  }).format(dateObj)
}

/**
 * Formats a number
 * @param value Number to format
 * @param minimumFractionDigits Minimum fraction digits (default: 0)
 * @param maximumFractionDigits Maximum fraction digits (default: 2)
 * @param locale Locale for formatting (default: en-US)
 * @returns Formatted number string
 */
export function formatNumber(
  value: number,
  minimumFractionDigits: number = 0,
  maximumFractionDigits: number = 2,
  locale: string = "en-US"
): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(value)
}

/**
 * Formats a percentage
 * @param value Number to format as percentage (0-1)
 * @param minimumFractionDigits Minimum fraction digits (default: 0)
 * @param maximumFractionDigits Maximum fraction digits (default: 2)
 * @param locale Locale for formatting (default: en-US)
 * @returns Formatted percentage string
 */
export function formatPercent(
  value: number,
  minimumFractionDigits: number = 0,
  maximumFractionDigits: number = 2,
  locale: string = "en-US"
): string {
  return new Intl.NumberFormat(locale, {
    style: "percent",
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(value)
}

/**
 * Formats a phone number
 * @param phoneNumber Phone number to format
 * @param format Format pattern (default: (xxx) xxx-xxxx)
 * @returns Formatted phone number
 */
export function formatPhoneNumber(
  phoneNumber: string,
  format: string = "(xxx) xxx-xxxx"
): string {
  // Remove all non-digit characters
  const digits = phoneNumber.replace(/\D/g, "")
  
  // Return empty string if no digits
  if (!digits.length) return ""
  
  // Replace x with corresponding digit
  let formatted = format
  let digitIndex = 0
  
  for (let i = 0; i < formatted.length && digitIndex < digits.length; i++) {
    if (formatted[i] === "x") {
      formatted = formatted.substring(0, i) + digits[digitIndex++] + formatted.substring(i + 1)
    }
  }
  
  // Replace any remaining x with empty string
  formatted = formatted.replace(/x/g, "")
  
  return formatted
}

/**
 * Truncates text to a specified length
 * @param text Text to truncate
 * @param maxLength Maximum length (default: 100)
 * @param suffix Suffix to add when truncated (default: ...)
 * @returns Truncated text
 */
export function truncateText(
  text: string,
  maxLength: number = 100,
  suffix: string = "..."
): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength - suffix.length) + suffix
}

/**
 * Formats a date as a relative time string (e.g., "5 minutes ago")
 * @param dateString ISO date string or Date object
 * @param locale Locale for formatting (default: en-US)
 * @returns Formatted relative time string
 */
export function formatRelativeTime(
  dateString: string | Date,
  locale: string = "en-US"
): string {
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  
  // Convert to seconds
  const diffSecs = Math.round(diffMs / 1000)
  
  // Less than a minute
  if (diffSecs < 60) {
    return `${diffSecs} seconds ago`
  }
  
  // Less than an hour
  const diffMins = Math.round(diffSecs / 60)
  if (diffMins < 60) {
    return diffMins === 1 ? `1 minute ago` : `${diffMins} minutes ago`
  }
  
  // Less than a day
  const diffHours = Math.round(diffMins / 60)
  if (diffHours < 24) {
    return diffHours === 1 ? `1 hour ago` : `${diffHours} hours ago`
  }
  
  // Less than a week
  const diffDays = Math.round(diffHours / 24)
  if (diffDays < 7) {
    return diffDays === 1 ? `1 day ago` : `${diffDays} days ago`
  }
  
  // Format as date
  return formatDate(date, "short", locale)
}
