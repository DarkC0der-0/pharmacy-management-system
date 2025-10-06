"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  BarChart4,
  Calendar,
  ArrowRight,
  ArrowLeft
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { logger } from "@/lib/logger"
import { formatCurrency, formatPercent } from "@/lib/formatters"

// Import chart library
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts"

interface RevenueSummaryProps {
  settings: {
    showChart: boolean
    showComparison: boolean
    period: 'daily' | 'weekly' | 'monthly' | 'yearly'
  }
}

interface RevenueData {
  total: number
  previous: number
  change: number
  changePercent: number
  breakdown: {
    prescriptions: number
    otc: number
    services: number
    other: number
  }
  chartData: {
    label: string
    revenue: number
    profit: number
  }[]
}

export default function RevenueSummary({ settings }: RevenueSummaryProps) {
  const { t } = useLanguage()
  const [revenueData, setRevenueData] = useState<RevenueData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [currentPeriod, setCurrentPeriod] = useState<string>(settings.period || 'monthly')
  const [periodOffset, setPeriodOffset] = useState(0)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        // Generate chart data based on period
        const generateChartData = () => {
          let labels: string[] = []
          let dataPoints = 7
          
          switch (currentPeriod) {
            case 'daily':
              dataPoints = 24
              for (let i = 0; i < dataPoints; i++) {
                labels.push(`${i}:00`)
              }
              break
            case 'weekly':
              dataPoints = 7
              labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
              break
            case 'monthly':
              dataPoints = 30
              for (let i = 1; i <= dataPoints; i++) {
                labels.push(`${i}`)
              }
              break
            case 'yearly':
              dataPoints = 12
              labels = [
                'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
              ]
              break
          }
          
          return labels.map(label => {
            const revenue = Math.floor(Math.random() * 5000) + 1000
            const profit = Math.floor(revenue * (Math.random() * 0.3 + 0.2)) // 20-50% profit margin
            
            return {
              label,
              revenue,
              profit
            }
          })
        }
        
        const chartData = generateChartData()
        
        // Calculate total revenue from chart data
        const totalRevenue = chartData.reduce((sum, item) => sum + item.revenue, 0)
        
        // Generate previous period data (10-30% different)
        const changePercent = (Math.random() * 0.2) - 0.1 // -10% to +10%
        const previousRevenue = totalRevenue / (1 + changePercent)
        
        const mockData: RevenueData = {
          total: totalRevenue,
          previous: previousRevenue,
          change: totalRevenue - previousRevenue,
          changePercent: changePercent * 100,
          breakdown: {
            prescriptions: totalRevenue * (Math.random() * 0.2 + 0.4), // 40-60%
            otc: totalRevenue * (Math.random() * 0.15 + 0.2), // 20-35%
            services: totalRevenue * (Math.random() * 0.1 + 0.05), // 5-15%
            other: totalRevenue * (Math.random() * 0.1 + 0.05) // 5-15%
          },
          chartData
        }
        
        setRevenueData(mockData)
      } catch (error) {
        logger.error("Failed to fetch revenue data", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [currentPeriod, periodOffset])
  
  const handlePeriodChange = (value: string) => {
    setCurrentPeriod(value as 'daily' | 'weekly' | 'monthly' | 'yearly')
    setPeriodOffset(0)
  }
  
  const handlePreviousPeriod = () => {
    setPeriodOffset(periodOffset - 1)
  }
  
  const handleNextPeriod = () => {
    if (periodOffset < 0) {
      setPeriodOffset(periodOffset + 1)
    }
  }
  
  const getPeriodLabel = () => {
    const now = new Date()
    
    switch (currentPeriod) {
      case 'daily':
        const day = new Date()
        day.setDate(day.getDate() + periodOffset)
        return day.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      case 'weekly':
        const weekStart = new Date()
        weekStart.setDate(weekStart.getDate() - weekStart.getDay() + (periodOffset * 7))
        const weekEnd = new Date(weekStart)
        weekEnd.setDate(weekStart.getDate() + 6)
        return `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
      case 'monthly':
        const month = new Date()
        month.setMonth(month.getMonth() + periodOffset)
        return month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      case 'yearly':
        const year = new Date()
        year.setFullYear(year.getFullYear() + periodOffset)
        return year.getFullYear().toString()
      default:
        return ''
    }
  }
  
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border p-2 rounded-md shadow-md">
          <p className="font-medium">{label}</p>
          <p className="text-sm text-primary">
            {t("revenue.revenue")}: {formatCurrency(payload[0].value)}
          </p>
          <p className="text-sm text-green-500">
            {t("revenue.profit")}: {formatCurrency(payload[1].value)}
          </p>
        </div>
      )
    }
    
    return null
  }
  
  if (isLoading || !revenueData) {
    return (
      <div className="flex items-center justify-center h-24">
        <DollarSign className="h-5 w-5 animate-pulse text-primary" />
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <DollarSign className="h-5 w-5 mr-2 text-primary" />
          <h3 className="font-medium">
            {t("revenue.title")}
          </h3>
        </div>
        
        <div className="flex items-center space-x-2">
          <Select value={currentPeriod} onValueChange={handlePeriodChange}>
            <SelectTrigger className="w-[120px] h-8">
              <SelectValue placeholder={t("revenue.period")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">{t("revenue.periods.daily")}</SelectItem>
              <SelectItem value="weekly">{t("revenue.periods.weekly")}</SelectItem>
              <SelectItem value="monthly">{t("revenue.periods.monthly")}</SelectItem>
              <SelectItem value="yearly">{t("revenue.periods.yearly")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handlePreviousPeriod}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        
        <div className="font-medium">
          {getPeriodLabel()}
        </div>
        
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleNextPeriod}
          disabled={periodOffset >= 0}
        >
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">
              {t("revenue.total_revenue")}
            </div>
            <div className="text-2xl font-bold mt-1">
              {formatCurrency(revenueData.total)}
            </div>
            
            {settings.showComparison && (
              <div className="flex items-center mt-1">
                {revenueData.change >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                )}
                <span 
                  className={revenueData.change >= 0 ? "text-green-500" : "text-red-500"}
                >
                  {revenueData.change >= 0 ? "+" : ""}
                  {formatPercent(revenueData.changePercent / 100)}
                </span>
                <span className="text-xs text-muted-foreground ml-1">
                  {t("revenue.vs_previous")}
                </span>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">
              {t("revenue.breakdown")}
            </div>
            <div className="space-y-2 mt-2">
              <div className="flex items-center justify-between text-sm">
                <span>{t("revenue.prescriptions")}</span>
                <span className="font-medium">{formatCurrency(revenueData.breakdown.prescriptions)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>{t("revenue.otc")}</span>
                <span className="font-medium">{formatCurrency(revenueData.breakdown.otc)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>{t("revenue.services")}</span>
                <span className="font-medium">{formatCurrency(revenueData.breakdown.services)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>{t("revenue.other")}</span>
                <span className="font-medium">{formatCurrency(revenueData.breakdown.other)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {settings.showChart && (
        <div className="h-[250px] mt-4">
          <div className="flex items-center mb-2">
            <BarChart4 className="h-4 w-4 mr-1 text-primary" />
            <h4 className="text-sm font-medium">
              {t("revenue.chart_title")}
            </h4>
          </div>
          
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={revenueData.chartData}
              margin={{
                top: 5,
                right: 10,
                left: 10,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis 
                dataKey="label" 
                stroke="var(--muted-foreground)"
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                stroke="var(--muted-foreground)"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => formatCurrency(value, { compact: true })}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar 
                dataKey="revenue" 
                name={t("revenue.revenue")} 
                fill="var(--primary)" 
              />
              <Bar 
                dataKey="profit" 
                name={t("revenue.profit")} 
                fill="var(--green-500)" 
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
