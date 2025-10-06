"use client"

import React, { useState, useEffect } from "react"
import { useLanguage } from "@/context/language-context"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpIcon, ArrowDownIcon, DollarSign, TrendingUp } from "lucide-react"
import { RevenueStatsSettings } from "../widget-container"

interface RevenueData {
  total: number
  previous: number
  percentChange: number
  transactions: number
  averageTransaction: number
  breakdown: {
    prescription: number
    otc: number
    services: number
    other: number
  }
  history: {
    date: string
    amount: number
  }[]
}

interface RevenueStatsProps {
  settings: RevenueStatsSettings
}

export default function RevenueStats({ settings }: RevenueStatsProps) {
  const { t } = useLanguage()
  const [data, setData] = useState<RevenueData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // In a real app, this would fetch from an API
        // For now, we'll use mock data
        const mockData: RevenueData = {
          total: 24750.85,
          previous: 22340.50,
          percentChange: 10.8,
          transactions: 342,
          averageTransaction: 72.37,
          breakdown: {
            prescription: 16325.45,
            otc: 5230.20,
            services: 2450.00,
            other: 745.20
          },
          history: [
            { date: "2023-10-01", amount: 3245.75 },
            { date: "2023-10-02", amount: 2980.50 },
            { date: "2023-10-03", amount: 3120.25 },
            { date: "2023-10-04", amount: 3450.80 },
            { date: "2023-10-05", amount: 3680.45 },
            { date: "2023-10-06", amount: 4125.30 },
            { date: "2023-10-07", amount: 4147.80 }
          ]
        }
        
        setData(mockData)
        setLoading(false)
      } catch (error) {
        console.error("Failed to fetch revenue data:", error)
        setLoading(false)
      }
    }

    fetchData()
  }, [settings.period])

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount)
  }

  // Get period label based on settings
  const getPeriodLabel = () => {
    switch (settings.period) {
      case "daily":
        return t("time.today")
      case "weekly":
        return t("time.this_week")
      case "monthly":
        return t("time.this_month")
      case "quarterly":
        return t("time.this_quarter")
      case "yearly":
        return t("time.this_year")
      default:
        return t("time.this_period")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>{t("revenue.no_data")}</p>
      </div>
    )
  }

  // Calculate chart data
  const chartHeight = 60
  const maxValue = Math.max(...data.history.map(item => item.amount))
  const getBarHeight = (value: number) => (value / maxValue) * chartHeight

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col">
              <span className="text-sm text-muted-foreground">{t("revenue.total_revenue")}</span>
              <div className="flex items-baseline mt-1">
                <span className="text-2xl font-bold">{formatCurrency(data.total)}</span>
                <div className={`ml-2 flex items-center text-xs ${data.percentChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {data.percentChange >= 0 ? (
                    <ArrowUpIcon className="h-3 w-3 mr-1" />
                  ) : (
                    <ArrowDownIcon className="h-3 w-3 mr-1" />
                  )}
                  <span>{Math.abs(data.percentChange)}%</span>
                </div>
              </div>
              <span className="text-xs text-muted-foreground mt-1">
                {getPeriodLabel()}
              </span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col">
              <span className="text-sm text-muted-foreground">{t("revenue.transactions")}</span>
              <div className="flex items-baseline mt-1">
                <span className="text-2xl font-bold">{data.transactions}</span>
              </div>
              <span className="text-xs text-muted-foreground mt-1">
                {t("revenue.avg_transaction", { amount: formatCurrency(data.averageTransaction) })}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {settings.showChart && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium">{t("revenue.daily_trend")}</h4>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex items-end justify-between h-[60px] gap-1">
              {data.history.map((day, index) => (
                <div 
                  key={index} 
                  className="relative flex-1 group"
                >
                  <div 
                    className="absolute bottom-0 w-full bg-primary/80 rounded-sm hover:bg-primary transition-all"
                    style={{ height: `${getBarHeight(day.amount)}px` }}
                  ></div>
                  <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 transform -translate-x-1/2 bg-background border border-border rounded px-2 py-1 text-xs whitespace-nowrap">
                    {new Date(day.date).toLocaleDateString(undefined, { weekday: 'short' })}: {formatCurrency(day.amount)}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2">
              {data.history.map((day, index) => (
                <div key={index} className="text-xs text-muted-foreground">
                  {new Date(day.date).getDate()}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      
      {settings.showTransactions && (
        <Card>
          <CardContent className="p-4">
            <h4 className="text-sm font-medium mb-3">{t("revenue.breakdown")}</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">{t("revenue.prescriptions")}</span>
                <span className="text-sm font-medium">{formatCurrency(data.breakdown.prescription)}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1.5">
                <div 
                  className="bg-blue-500 h-1.5 rounded-full" 
                  style={{ width: `${(data.breakdown.prescription / data.total) * 100}%` }}
                ></div>
              </div>
              
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm">{t("revenue.otc_products")}</span>
                <span className="text-sm font-medium">{formatCurrency(data.breakdown.otc)}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1.5">
                <div 
                  className="bg-green-500 h-1.5 rounded-full" 
                  style={{ width: `${(data.breakdown.otc / data.total) * 100}%` }}
                ></div>
              </div>
              
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm">{t("revenue.services")}</span>
                <span className="text-sm font-medium">{formatCurrency(data.breakdown.services)}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1.5">
                <div 
                  className="bg-amber-500 h-1.5 rounded-full" 
                  style={{ width: `${(data.breakdown.services / data.total) * 100}%` }}
                ></div>
              </div>
              
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm">{t("revenue.other")}</span>
                <span className="text-sm font-medium">{formatCurrency(data.breakdown.other)}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1.5">
                <div 
                  className="bg-purple-500 h-1.5 rounded-full" 
                  style={{ width: `${(data.breakdown.other / data.total) * 100}%` }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      <div className="text-center">
        <Button variant="link" size="sm">
          {t("revenue.view_detailed_report")}
        </Button>
      </div>
    </div>
  )
}
