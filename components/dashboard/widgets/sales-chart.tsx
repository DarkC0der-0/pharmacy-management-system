"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLanguage } from "@/context/language-context"
import { Loader2 } from "lucide-react"
import { logger } from "@/lib/logger"
import { formatCurrency } from "@/lib/formatters"

// Import chart library
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

interface SalesChartProps {
  settings: {
    chartType: string
    timeRange: string
  }
}

export default function SalesChart({ settings }: SalesChartProps) {
  const { t } = useLanguage()
  const [data, setData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [timeRange, setTimeRange] = useState(settings.timeRange || "week")
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        let mockData: any[] = []
        
        switch (timeRange) {
          case "day":
            // Hourly data for today
            mockData = Array.from({ length: 24 }, (_, i) => {
              const hour = i.toString().padStart(2, "0")
              return {
                time: `${hour}:00`,
                sales: Math.floor(Math.random() * 5000) + 1000,
                transactions: Math.floor(Math.random() * 50) + 10,
              }
            })
            break
            
          case "week":
            // Daily data for the week
            const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
            mockData = days.map(day => ({
              time: day,
              sales: Math.floor(Math.random() * 20000) + 5000,
              transactions: Math.floor(Math.random() * 200) + 50,
            }))
            break
            
          case "month":
            // Weekly data for the month
            mockData = Array.from({ length: 4 }, (_, i) => ({
              time: `Week ${i + 1}`,
              sales: Math.floor(Math.random() * 80000) + 20000,
              transactions: Math.floor(Math.random() * 800) + 200,
            }))
            break
            
          case "year":
            // Monthly data for the year
            const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
            mockData = months.map(month => ({
              time: month,
              sales: Math.floor(Math.random() * 300000) + 100000,
              transactions: Math.floor(Math.random() * 3000) + 1000,
            }))
            break
            
          default:
            mockData = []
        }
        
        setData(mockData)
      } catch (error) {
        logger.error("Failed to fetch sales chart data", { 
          module: "dashboard", 
          metadata: { error, timeRange } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [timeRange])
  
  const handleTimeRangeChange = (value: string) => {
    setTimeRange(value)
  }
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    )
  }
  
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border p-2 rounded-md shadow-md">
          <p className="font-medium">{label}</p>
          <p className="text-sm text-primary">{`${t("dashboard.sales")}: ${formatCurrency(payload[0].value)}`}</p>
          <p className="text-sm text-muted-foreground">{`${t("dashboard.transactions")}: ${payload[1].value}`}</p>
        </div>
      )
    }
    
    return null
  }
  
  return (
    <div className="h-full">
      <div className="flex justify-end mb-4">
        <Select value={timeRange} onValueChange={handleTimeRangeChange}>
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder={t("dashboard.time_range")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="day">{t("dashboard.time_range_day")}</SelectItem>
            <SelectItem value="week">{t("dashboard.time_range_week")}</SelectItem>
            <SelectItem value="month">{t("dashboard.time_range_month")}</SelectItem>
            <SelectItem value="year">{t("dashboard.time_range_year")}</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div className="h-[calc(100%-40px)]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{
              top: 5,
              right: 10,
              left: 10,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="time" stroke="var(--muted-foreground)" />
            <YAxis 
              stroke="var(--muted-foreground)" 
              tickFormatter={(value) => formatCurrency(value, { compact: true })}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line
              type="monotone"
              dataKey="sales"
              stroke="var(--primary)"
              activeDot={{ r: 8 }}
              name={t("dashboard.sales")}
            />
            <Line
              type="monotone"
              dataKey="transactions"
              stroke="var(--secondary)"
              name={t("dashboard.transactions")}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
