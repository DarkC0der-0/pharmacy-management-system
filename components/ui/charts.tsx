"use client"

import React from 'react'
import {
  BarChart as RechartsBarChart,
  Bar,
  LineChart as RechartsLineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  TooltipProps
} from 'recharts'

interface ChartProps {
  className?: string
  data?: any[]
  options?: {
    xAxisKey?: string
    yAxisKey?: string
    dataKeys?: string[]
    colors?: string[]
    labels?: Record<string, string>
    showLegend?: boolean
    yAxisFormatter?: (value: number) => string
    tooltipFormatter?: (value: any, name?: any, props?: any) => [string, string]
    nameKey?: string
    valueKey?: string
    innerRadius?: number | string
    outerRadius?: number | string
    labelLine?: boolean
    label?: boolean
    renderLabel?: (entry: any) => string
    paddingAngle?: number
    cellStroke?: string
    cellStrokeWidth?: number
    legendLayout?: 'horizontal' | 'vertical'
    legendVerticalAlign?: 'top' | 'middle' | 'bottom'
    legendAlign?: 'left' | 'center' | 'right'
  }
}

export function BarChart({ className, data, options }: ChartProps) {
  // If no data is provided, show a placeholder
  if (!data || !data.length) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mx-auto h-12 w-12 text-muted-foreground"
          >
            <rect x="3" y="12" width="6" height="8" rx="1" />
            <rect x="9" y="8" width="6" height="12" rx="1" />
            <rect x="15" y="4" width="6" height="16" rx="1" />
            <path d="M3 3v18" />
          </svg>
          <p className="mt-2 text-sm text-muted-foreground">
            No data available
          </p>
        </div>
      </div>
    )
  }

  // Default colors
  const colors = options?.colors || ['#3b82f6', '#10b981', '#6366f1', '#f59e0b', '#ef4444']
  
  // Extract keys for bars (excluding the x-axis category)
  const dataKeys = options?.dataKeys || 
    Object.keys(data[0]).filter(key => key !== (options?.xAxisKey || 'name'))
  
  return (
    <div className={`w-full h-full ${className}`}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart
          data={data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
          <XAxis 
            dataKey={options?.xAxisKey || 'name'} 
            tick={{ fontSize: 12 }}
            tickLine={{ stroke: '#888' }}
            axisLine={{ stroke: '#888' }}
          />
          <YAxis 
            tick={{ fontSize: 12 }}
            tickLine={{ stroke: '#888' }}
            axisLine={{ stroke: '#888' }}
            tickFormatter={options?.yAxisFormatter || ((value) => `${value}`)} 
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.95)', 
              borderRadius: '6px',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              border: '1px solid #e2e8f0'
            }}
            formatter={options?.tooltipFormatter}
          />
          {options?.showLegend && <Legend />}
          
          {dataKeys.map((key, index) => (
            <Bar 
              key={key} 
              dataKey={key as string} 
              fill={colors[index % colors.length]}
              radius={[4, 4, 0, 0]}
              name={options?.labels?.[key] || key}
            />
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function LineChart({ className, data, options }: ChartProps) {
  // If no data is provided, show a placeholder
  if (!data || !data.length) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mx-auto h-12 w-12 text-muted-foreground"
          >
            <path d="M3 3v18h18" />
            <path d="m19 9-5 5-4-4-3 3" />
          </svg>
          <p className="mt-2 text-sm text-muted-foreground">
            No data available
          </p>
        </div>
      </div>
    )
  }

  // Default colors
  const colors = options?.colors || ['#3b82f6', '#10b981', '#6366f1', '#f59e0b', '#ef4444']
  
  // Extract keys for lines (excluding the x-axis category)
  const dataKeys = options?.dataKeys || 
    Object.keys(data[0]).filter(key => key !== (options?.xAxisKey || 'name'))
  
  return (
    <div className={`w-full h-full ${className}`}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart
          data={data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
          <XAxis 
            dataKey={options?.xAxisKey || 'name'} 
            tick={{ fontSize: 12 }}
            tickLine={{ stroke: '#888' }}
            axisLine={{ stroke: '#888' }}
          />
          <YAxis 
            tick={{ fontSize: 12 }}
            tickLine={{ stroke: '#888' }}
            axisLine={{ stroke: '#888' }}
            tickFormatter={options?.yAxisFormatter || ((value) => `${value}`)}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.95)', 
              borderRadius: '6px',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              border: '1px solid #e2e8f0'
            }}
            formatter={options?.tooltipFormatter}
          />
          {options?.showLegend && <Legend />}
          
          {dataKeys.map((key, index) => (
            <Line 
              key={key} 
              type="monotone"
              dataKey={key as string} 
              stroke={colors[index % colors.length]}
              strokeWidth={2}
              dot={{ r: 4, strokeWidth: 1 }}
              activeDot={{ r: 6 }}
              name={options?.labels?.[key] || key}
            />
          ))}
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function PieChart({ className, data, options }: ChartProps) {
  // If no data is provided, show a placeholder
  if (!data || !data.length) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mx-auto h-12 w-12 text-muted-foreground"
          >
            <path d="M12 12v9.5a9.5 9.5 0 0 0 9.5-9.5H12z" />
            <path d="M12 2.5A9.5 9.5 0 0 0 2.5 12H12V2.5z" />
            <path d="M12 12V2.5A9.5 9.5 0 0 1 21.5 12H12z" />
          </svg>
          <p className="mt-2 text-sm text-muted-foreground">
            No data available
          </p>
        </div>
      </div>
    )
  }

  // Default colors
  const colors = options?.colors || [
    '#3b82f6', '#10b981', '#6366f1', '#f59e0b', '#ef4444',
    '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#06b6d4'
  ]
  
  // Configure pie chart
  const valueKey = options?.valueKey || 'value'
  const nameKey = options?.nameKey || 'name'
  const innerRadius = options?.innerRadius || 0
  const outerRadius = options?.outerRadius || '80%'
  
  return (
    <div className={`w-full h-full ${className}`}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={options?.labelLine !== false}
            label={options?.label !== false ? options?.renderLabel || ((entry) => entry[nameKey]) : false}
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            dataKey={valueKey}
            nameKey={nameKey}
            paddingAngle={options?.paddingAngle || 2}
          >
            {data.map((entry: any, index: number) => (
              <Cell 
                key={`cell-${index}`} 
                fill={colors[index % colors.length]} 
                stroke={options?.cellStroke || '#fff'}
                strokeWidth={options?.cellStrokeWidth || 1}
              />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.95)', 
              borderRadius: '6px',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              border: '1px solid #e2e8f0'
            }}
            formatter={options?.tooltipFormatter || ((value: any, name: any) => [`${value}`, name as string])}
          />
          {options?.showLegend && (
            <Legend 
              layout={options?.legendLayout || 'horizontal'}
              verticalAlign={options?.legendVerticalAlign || 'bottom'}
              align={options?.legendAlign || 'center'}
            />
          )}
        </RechartsPieChart>
      </ResponsiveContainer>
    </div>
  )
}
