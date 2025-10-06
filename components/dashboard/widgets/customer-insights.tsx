"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"
import { Loader2, Users, UserPlus, UserCheck, TrendingUp } from "lucide-react"
import { logger } from "@/lib/logger"
import { formatNumber, formatPercent } from "@/lib/formatters"

// Import chart library
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip
} from "recharts"

interface CustomerInsight {
  label: string
  value: number
  change: number
  changePercent: number
  isPositive: boolean
}

interface CustomerSegment {
  name: string
  value: number
  color: string
}

interface CustomerInsightsProps {
  settings: {
    showChart: boolean
    metrics: string[]
  }
}

export default function CustomerInsights({ settings }: CustomerInsightsProps) {
  const { t } = useLanguage()
  const [insights, setInsights] = useState<Record<string, CustomerInsight>>({})
  const [segments, setSegments] = useState<CustomerSegment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const mockInsights: Record<string, CustomerInsight> = {
          total: {
            label: t("customers.total"),
            value: Math.floor(Math.random() * 1000) + 500,
            change: Math.floor(Math.random() * 50) - 10,
            changePercent: (Math.random() * 10) - 2,
            isPositive: Math.random() > 0.3
          },
          new: {
            label: t("customers.new"),
            value: Math.floor(Math.random() * 100) + 10,
            change: Math.floor(Math.random() * 20) - 5,
            changePercent: (Math.random() * 15) - 3,
            isPositive: Math.random() > 0.3
          },
          returning: {
            label: t("customers.returning"),
            value: Math.floor(Math.random() * 200) + 100,
            change: Math.floor(Math.random() * 30) - 5,
            changePercent: (Math.random() * 12) - 2,
            isPositive: Math.random() > 0.3
          },
          insured: {
            label: t("customers.insured"),
            value: Math.floor(Math.random() * 400) + 200,
            change: Math.floor(Math.random() * 40) - 10,
            changePercent: (Math.random() * 8) - 2,
            isPositive: Math.random() > 0.3
          }
        }
        
        // Generate customer segments for pie chart
        const mockSegments: CustomerSegment[] = [
          { name: t("customers.segments.regular"), value: 45, color: "#3b82f6" },
          { name: t("customers.segments.senior"), value: 25, color: "#10b981" },
          { name: t("customers.segments.insured"), value: 20, color: "#6366f1" },
          { name: t("customers.segments.new"), value: 10, color: "#f59e0b" }
        ]
        
        setInsights(mockInsights)
        setSegments(mockSegments)
      } catch (error) {
        logger.error("Failed to fetch customer insights", { 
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
  const metricKeys = settings.metrics || ['total', 'new', 'returning', 'insured']
  
  const getInsightIcon = (key: string) => {
    switch (key) {
      case 'total':
        return <Users className="h-4 w-4 text-primary" />
      case 'new':
        return <UserPlus className="h-4 w-4 text-green-500" />
      case 'returning':
        return <UserCheck className="h-4 w-4 text-blue-500" />
      case 'insured':
        return <TrendingUp className="h-4 w-4 text-purple-500" />
      default:
        return <Users className="h-4 w-4 text-primary" />
    }
  }
  
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border p-2 rounded-md shadow-md">
          <p className="font-medium">{payload[0].name}</p>
          <p className="text-sm">{`${payload[0].value}%`}</p>
        </div>
      )
    }
    
    return null
  }
  
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {metricKeys.map((key) => {
          const insight = insights[key]
          if (!insight) return null
          
          return (
            <Card key={key} className="bg-card">
              <CardContent className="p-3">
                <div className="flex items-center space-x-2">
                  <div className="bg-primary/10 p-1.5 rounded-md">
                    {getInsightIcon(key)}
                  </div>
                  <div className="text-sm font-medium text-muted-foreground">
                    {insight.label}
                  </div>
                </div>
                <div className="text-xl font-bold mt-1">
                  {formatNumber(insight.value)}
                </div>
                <div className="flex items-center mt-1">
                  <span className={insight.isPositive ? "text-green-500" : "text-red-500"}>
                    {insight.isPositive ? "+" : ""}{formatPercent(insight.changePercent / 100)}
                  </span>
                  <span className="text-xs text-muted-foreground ml-1">
                    {t("common.vs_previous")}
                  </span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
      
      {settings.showChart && (
        <div className="h-[200px] mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={segments}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {segments.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                layout="horizontal" 
                verticalAlign="bottom" 
                align="center"
                formatter={(value) => <span className="text-xs">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
