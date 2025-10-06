import React from 'react'
import { motion } from 'framer-motion'
import { safeNumber, safeNumberFormat, safeCurrency, safePercent, calculateChange, getChangeColor } from '@/lib/report-utils'

interface ComparisonMetricProps {
  title: string
  current: number | undefined | null
  previous: number | undefined | null
  format: 'currency' | 'number' | 'percent' | 'decimal'
  invertColors?: boolean // For metrics where lower is better (e.g., low stock items)
}

export function ComparisonMetric({ 
  title, 
  current, 
  previous, 
  format, 
  invertColors = false 
}: ComparisonMetricProps) {
  // Ensure we have valid numbers
  const safeCurrentValue = safeNumber(current)
  const safePreviousValue = safeNumber(previous)
  
  // Check if we have valid data for comparison
  const hasValidData = current !== undefined && current !== null && 
                      previous !== undefined && previous !== null && 
                      !isNaN(Number(current)) && !isNaN(Number(previous))
  
  // Calculate percentage change
  const percentChange = calculateChange(safeCurrentValue, safePreviousValue)
  
  // Format the current value based on the format type
  const formattedValue = () => {
    if (current === undefined || current === null || isNaN(Number(current))) {
      return 'N/A'
    }
    
    switch (format) {
      case 'currency':
        return safeCurrency(safeCurrentValue)
      case 'number':
        return safeNumberFormat(safeCurrentValue)
      case 'percent':
        return safePercent(safeCurrentValue)
      case 'decimal':
        return safeCurrentValue.toFixed(2)
      default:
        return String(safeCurrentValue)
    }
  }

  // Determine if the change is positive or negative (accounting for inverted colors)
  const isPositiveChange = invertColors 
    ? percentChange <= 0 
    : percentChange >= 0
  
  // Determine the color based on whether the change is positive or negative
  const changeColor = isPositiveChange ? 'text-green-500' : 'text-red-500'
  
  // Format the percentage change with a + or - sign
  const formattedChange = hasValidData 
    ? `${percentChange > 0 ? '+' : ''}${percentChange.toFixed(1)}%` 
    : 'N/A'

  return (
    <motion.div 
      className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{title}</h4>
      <div className="text-lg font-bold">{formattedValue()}</div>
      {hasValidData ? (
        <div className={`text-xs flex items-center gap-1 ${changeColor}`}>
          {percentChange > 0 ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
              <polyline points="17 6 23 6 23 12"></polyline>
            </svg>
          ) : percentChange < 0 ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
              <polyline points="17 18 23 18 23 12"></polyline>
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          )}
          <span>{formattedChange}</span>
        </div>
      ) : (
        <div className="text-xs text-gray-400">No comparison data</div>
      )}
    </motion.div>
  )
}
