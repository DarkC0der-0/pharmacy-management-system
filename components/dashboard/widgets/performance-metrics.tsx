"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"
import { Loader2, TrendingUp, TrendingDown, Clock } from "lucide-react"
import { logger } from "@/lib/logger"
import { formatNumber, formatPercent, formatCurrency } from "@/lib/formatters"

// Import chart library
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts"

interface PerformanceMetric {
  label: string
  value: number
  previousValue: number
  change: number
  changePercent: number
  isPositive: boolean
  target?: number
  data: { date: string; value: number }[]
}

interface PerformanceMetricsProps {
  settings: {
    metrics: string[]
    showChart: boolean
    period: 'daily' | 'weekly' | 'monthly' | 'yearly'
  }
}

export default function PerformanceMetrics({ settings }: PerformanceMetricsProps) {
  const { t } = useLanguage()
  const [metrics, setMetrics] = useState<Record<string, PerformanceMetric>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        // Generate dates for the chart data
        const getDates = () => {
          const dates = []
          const today = new Date()
          
          let numPoints = 7
          let dateIncrement = 1
          
          switch (settings.period) {
            case 'daily':
              numPoints = 24
              break
            case 'weekly':
              numPoints = 7
              break
            case 'monthly':
              numPoints = 30
              break
            case 'yearly':
              numPoints = 12
              dateIncrement = 30
              break
          }
          
          for (let i = numPoints - 1; i >= 0; i--) {
            const date = new Date()
            
            if (settings.period === 'daily') {
              date.setHours(today.getHours() - i)
            } else {
              date.setDate(today.getDate() - (i * dateIncrement))
            }
            
            let label = ''
            
            switch (settings.period) {
              case 'daily':
                label = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                break
              case 'weekly':
                label = date.toLocaleDateString([], { weekday: 'short' })
                break
              case 'monthly':
                label = date.toLocaleDateString([], { day: 'numeric', month: 'short' })
                break
              case 'yearly':
                label = date.toLocaleDateString([], { month: 'short' })
                break
            }
            
            dates.push({ date: label })
          }
          
          return dates
        }
        
        const dates = getDates()
        
        const generateChartData = () => {
          return dates.map(d => {
            const baseValue = Math.floor(Math.random() * 1000) + 500
            const variance = Math.floor(Math.random() * 200) - 100
            
            return {
              date: d.date,
              value: Math.max(0, baseValue + variance)
            }
          })
        }
        
        const mockMetrics: Record<string, PerformanceMetric> = {
          sales: {
            label: t("performance.sales"),
            value: Math.floor(Math.random() * 10000) + 5000,
            previousValue: Math.floor(Math.random() * 10000) + 5000,
            change: 0,
            changePercent: 0,
            isPositive: false,
            target: Math.floor(Math.random() * 15000) + 10000,
            data: generateChartData()
          },
          prescriptions: {
            label: t("performance.prescriptions"),
            value: Math.floor(Math.random() * 500) + 100,
            previousValue: Math.floor(Math.random() * 500) + 100,
            change: 0,
            changePercent: 0,
            isPositive: false,
            target: Math.floor(Math.random() * 700) + 300,
            data: generateChartData()
          },
          customers: {
            label: t("performance.customers"),
            value: Math.floor(Math.random() * 300) + 50,
            previousValue: Math.floor(Math.random() * 300) + 50,
            change: 0,
            changePercent: 0,
            isPositive: false,
            target: Math.floor(Math.random() * 400) + 200,
            data: generateChartData()
          },
          profit: {
            label: t("performance.profit"),
            value: Math.floor(Math.random() * 5000) + 1000,
            previousValue: Math.floor(Math.random() * 5000) + 1000,
            change: 0,
            changePercent: 0,
            isPositive: false,
            target: Math.floor(Math.random() * 7000) + 3000,
            data: generateChartData()
          }
        }
        
        // Calculate changes
        Object.keys(mockMetrics).forEach(key => {
          const metric = mockMetrics[key]
          metric.change = metric.value - metric.previousValue
          metric.changePercent = (metric.change / metric.previousValue) * 100
          metric.isPositive = metric.change >= 0
        })
        
        setMetrics(mockMetrics)
        
        // Set the first metric as selected by default
        if (settings.metrics && settings.metrics.length > 0) {
          setSelectedMetric(settings.metrics[0])
        }
      } catch (error) {
        logger.error("Failed to fetch performance metrics", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [t, settings.period])
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    )
  }
  
  // Get metrics from settings or use default
  const metricKeys = settings.metrics || ['sales', 'prescriptions', 'customers', 'profit']
  
  const formatMetricValue = (key: string, value: number) => {
    if (key === 'sales' || key === 'profit') {
      return formatCurrency(value)
    }
    return formatNumber(value)
  }
  
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border p-2 rounded-md shadow-md">
          <p className="font-medium">{label}</p>
          <p className="text-sm text-primary">
            {formatMetricValue(selectedMetric || 'sales', payload[0].value)}
          </p>
        </div>
      )
    }
    
    return null
  }
  
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {metricKeys.map((key) => {
          const metric = metrics[key]
          if (!metric) return null
          
          const isSelected = key === selectedMetric
          
          return (
            <Card 
              key={key} 
              className={`bg-card cursor-pointer transition-colors ${isSelected ? 'border-primary' : ''}`}
              onClick={() => setSelectedMetric(key)}
            >
              <CardContent className="p-3">
                <div className="text-sm font-medium text-muted-foreground">
                  {metric.label}
                </div>
                <div className="text-xl font-bold mt-1">
                  {formatMetricValue(key, metric.value)}
                </div>
                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center">
                    {metric.isPositive ? (
                      <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <span className={metric.isPositive ? "text-green-500" : "text-red-500"}>
                      {metric.isPositive ? "+" : ""}{formatPercent(metric.changePercent / 100)}
                    </span>
                  </div>
                  
                  {metric.target && (
                    <div className="text-xs text-muted-foreground">
                      {t("performance.target")}: {formatMetricValue(key, metric.target)}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
      
      {settings.showChart && selectedMetric && metrics[selectedMetric] && (
        <div className="h-[200px] mt-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium">
              {metrics[selectedMetric].label} {t("performance.trend")}
            </h4>
            <div className="flex items-center text-xs text-muted-foreground">
              <Clock className="h-3 w-3 mr-1" />
              {t(`performance.periods.${settings.period}`)}
            </div>
          </div>
          
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={metrics[selectedMetric].data}
              margin={{
                top: 5,
                right: 10,
                left: 10,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis 
                dataKey="date" 
                stroke="var(--muted-foreground)"
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                stroke="var(--muted-foreground)"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => {
                  if (selectedMetric === 'sales' || selectedMetric === 'profit') {
                    return formatCurrency(value, { compact: true })
                  }
                  return formatNumber(value, { compact: true })
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="value"
                stroke="var(--primary)"
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
