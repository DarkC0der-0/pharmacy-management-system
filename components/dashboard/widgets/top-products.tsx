"use client"

import React, { useState, useEffect } from "react"
import { useLanguage } from "@/context/language-context"
import { Loader2 } from "lucide-react"
import { logger } from "@/lib/logger"
import { formatCurrency } from "@/lib/formatters"

// Import chart library
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

interface TopProductsProps {
  settings: {
    chartType: string
    limit: number
  }
}

export default function TopProducts({ settings }: TopProductsProps) {
  const { t } = useLanguage()
  const [data, setData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const productNames = [
          "Amoxicillin 500mg",
          "Lisinopril 10mg",
          "Metformin 850mg",
          "Atorvastatin 20mg",
          "Albuterol Inhaler",
          "Omeprazole 20mg",
          "Levothyroxine 50mcg",
          "Ibuprofen 400mg",
          "Amlodipine 5mg",
          "Sertraline 50mg"
        ]
        
        // Generate random data for top products
        const mockData = productNames
          .slice(0, settings.limit || 5)
          .map((name, index) => ({
            name: name,
            sales: Math.floor(Math.random() * 10000) + 1000,
            units: Math.floor(Math.random() * 500) + 50
          }))
          .sort((a, b) => b.sales - a.sales)
        
        setData(mockData)
      } catch (error) {
        logger.error("Failed to fetch top products data", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [settings.limit])
  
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
          <p className="text-sm text-muted-foreground">{`${t("dashboard.units")}: ${payload[1].value}`}</p>
        </div>
      )
    }
    
    return null
  }
  
  return (
    <div className="h-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{
            top: 5,
            right: 30,
            left: 100,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis 
            type="number" 
            stroke="var(--muted-foreground)" 
            tickFormatter={(value) => formatCurrency(value, { compact: true })}
          />
          <YAxis 
            type="category" 
            dataKey="name" 
            stroke="var(--muted-foreground)"
            width={100}
            tick={{ fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar 
            dataKey="sales" 
            fill="var(--primary)" 
            name={t("dashboard.sales")}
            radius={[0, 4, 4, 0]}
          />
          <Bar 
            dataKey="units" 
            fill="var(--secondary)" 
            name={t("dashboard.units")}
            radius={[0, 4, 4, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
