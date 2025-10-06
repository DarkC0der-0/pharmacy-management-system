"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"
import { Loader2, TrendingUp, TrendingDown } from "lucide-react"
import { logger } from "@/lib/logger"
import { formatCurrency, formatPercent } from "@/lib/formatters"

interface Metric {
  label: string
  value: number
  previousValue: number
  change: number
  changePercent: number
  isPositive: boolean
}

interface RevenueMetricsProps {
  settings: {
    metrics: string[]
  }
}

export default function RevenueMetrics({ settings }: RevenueMetricsProps) {
  const { t } = useLanguage()
  const [metrics, setMetrics] = useState<Record<string, Metric>>({})
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const mockMetrics: Record<string, Metric> = {
          daily: {
            label: t("metrics.daily_revenue"),
            value: Math.floor(Math.random() * 5000) + 1000,
            previousValue: Math.floor(Math.random() * 5000) + 1000,
            change: 0,
            changePercent: 0,
            isPositive: false
          },
          weekly: {
            label: t("metrics.weekly_revenue"),
            value: Math.floor(Math.random() * 30000) + 10000,
            previousValue: Math.floor(Math.random() * 30000) + 10000,
            change: 0,
            changePercent: 0,
            isPositive: false
          },
          monthly: {
            label: t("metrics.monthly_revenue"),
            value: Math.floor(Math.random() * 100000) + 50000,
            previousValue: Math.floor(Math.random() * 100000) + 50000,
            change: 0,
            changePercent: 0,
            isPositive: false
          },
          yearly: {
            label: t("metrics.yearly_revenue"),
            value: Math.floor(Math.random() * 1000000) + 500000,
            previousValue: Math.floor(Math.random() * 1000000) + 500000,
            change: 0,
            changePercent: 0,
            isPositive: false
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
      } catch (error) {
        logger.error("Failed to fetch revenue metrics", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [t])
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    )
  }
  
  // Get metrics from settings or use default
  const metricKeys = settings.metrics || ['daily', 'weekly', 'monthly', 'yearly']
  
  return (
    <div className="grid grid-cols-2 gap-4">
      {metricKeys.map((key) => {
        const metric = metrics[key]
        if (!metric) return null
        
        return (
          <Card key={key} className="bg-card">
            <CardContent className="p-4">
              <div className="text-sm font-medium text-muted-foreground">
                {metric.label}
              </div>
              <div className="text-2xl font-bold mt-1">
                {formatCurrency(metric.value)}
              </div>
              <div className="flex items-center mt-1">
                {metric.isPositive ? (
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                )}
                <span className={metric.isPositive ? "text-green-500" : "text-red-500"}>
                  {metric.isPositive ? "+" : ""}{formatPercent(metric.changePercent / 100)}
                </span>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
