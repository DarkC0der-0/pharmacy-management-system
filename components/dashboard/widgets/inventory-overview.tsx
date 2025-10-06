"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"
import { 
  Package, 
  AlertTriangle, 
  TrendingDown, 
  ShoppingBag,
  ArrowUpRight,
  Search,
  BarChart4
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { logger } from "@/lib/logger"
import { formatNumber, formatCurrency, formatPercent } from "@/lib/formatters"
import { useRouter } from "next/navigation"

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

interface InventoryOverviewProps {
  settings: {
    showChart: boolean
    showCategories: boolean
    showLowStock: boolean
  }
}

interface InventoryStats {
  totalItems: number
  totalValue: number
  lowStockItems: number
  lowStockPercent: number
  expiringItems: number
  categories: {
    name: string
    count: number
    value: number
  }[]
  topCategories: {
    name: string
    count: number
    percent: number
  }[]
}

export default function InventoryOverview({ settings }: InventoryOverviewProps) {
  const { t } = useLanguage()
  const router = useRouter()
  const [stats, setStats] = useState<InventoryStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const totalItems = Math.floor(Math.random() * 5000) + 2000
        const totalValue = Math.floor(Math.random() * 500000) + 100000
        const lowStockItems = Math.floor(Math.random() * 100) + 20
        const lowStockPercent = (lowStockItems / totalItems) * 100
        const expiringItems = Math.floor(Math.random() * 50) + 10
        
        const categoryNames = [
          'antibiotics',
          'painkillers',
          'vitamins',
          'skincare',
          'firstaid',
          'diabetes',
          'cardiovascular',
          'respiratory',
          'gastrointestinal',
          'supplements'
        ]
        
        // Generate category data
        const categories = categoryNames.map(name => {
          const count = Math.floor(Math.random() * (totalItems / 5)) + 100
          const value = Math.floor(Math.random() * (totalValue / 5)) + 10000
          
          return {
            name,
            count,
            value
          }
        })
        
        // Ensure the sum of category counts equals total items
        const currentSum = categories.reduce((sum, cat) => sum + cat.count, 0)
        const diff = totalItems - currentSum
        
        if (diff !== 0) {
          // Distribute the difference proportionally
          let remaining = Math.abs(diff)
          const direction = diff > 0 ? 1 : -1
          
          for (let i = 0; i < categories.length && remaining > 0; i++) {
            const adjust = Math.min(remaining, Math.max(1, Math.floor(categories[i].count * 0.2)))
            categories[i].count += adjust * direction
            remaining -= adjust
          }
          
          // If there's still a difference, add/subtract from the largest category
          if (remaining > 0) {
            const largestCatIndex = categories.reduce((maxIndex, cat, index, arr) => 
              cat.count > arr[maxIndex].count ? index : maxIndex, 0)
            categories[largestCatIndex].count += remaining * direction
          }
        }
        
        // Sort categories by count (descending) and get top 5
        const topCategories = [...categories]
          .sort((a, b) => b.count - a.count)
          .slice(0, 5)
          .map(cat => ({
            name: cat.name,
            count: cat.count,
            percent: (cat.count / totalItems) * 100
          }))
        
        const mockData: InventoryStats = {
          totalItems,
          totalValue,
          lowStockItems,
          lowStockPercent,
          expiringItems,
          categories,
          topCategories
        }
        
        setStats(mockData)
      } catch (error) {
        logger.error("Failed to fetch inventory stats", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border p-2 rounded-md shadow-md">
          <p className="font-medium">{t(`inventory.categories.${label}`)}</p>
          <p className="text-sm">
            {formatNumber(payload[0].value)} {t("inventory.items")}
          </p>
          <p className="text-sm">
            {formatCurrency(payload[1].value)}
          </p>
        </div>
      )
    }
    
    return null
  }
  
  const navigateToInventory = () => {
    router.push('/inventory')
  }
  
  const navigateToLowStock = () => {
    router.push('/inventory/low-stock')
  }
  
  const navigateToExpiring = () => {
    router.push('/inventory/expirations')
  }
  
  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center h-24">
        <Package className="h-5 w-5 animate-pulse text-primary" />
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Package className="h-5 w-5 mr-2 text-primary" />
          <h3 className="font-medium">
            {t("inventory.overview")}
          </h3>
        </div>
        
        <Button 
          variant="ghost" 
          size="sm" 
          className="h-8 gap-1"
          onClick={navigateToInventory}
        >
          <Search className="h-3.5 w-3.5" />
          {t("inventory.view_all")}
        </Button>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Package className="h-4 w-4 text-primary mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("inventory.total_items")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {formatNumber(stats.totalItems)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {formatCurrency(stats.totalValue)} {t("inventory.total_value")}
            </div>
          </CardContent>
        </Card>
        
        {settings.showLowStock && (
          <Card className="border-amber-200 bg-amber-50">
            <CardContent className="p-4">
              <div className="flex items-center">
                <AlertTriangle className="h-4 w-4 text-amber-500 mr-2" />
                <div className="text-sm text-muted-foreground">
                  {t("inventory.attention_needed")}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-auto py-2 justify-start"
                  onClick={navigateToLowStock}
                >
                  <div>
                    <div className="flex items-center">
                      <TrendingDown className="h-3.5 w-3.5 text-red-500 mr-1" />
                      <span className="font-medium">{stats.lowStockItems}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {t("inventory.low_stock")}
                    </div>
                  </div>
                </Button>
                
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-auto py-2 justify-start"
                  onClick={navigateToExpiring}
                >
                  <div>
                    <div className="flex items-center">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-500 mr-1" />
                      <span className="font-medium">{stats.expiringItems}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {t("inventory.expiring")}
                    </div>
                  </div>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      
      {settings.showCategories && stats.topCategories.length > 0 && (
        <div>
          <div className="flex items-center mb-2">
            <ShoppingBag className="h-4 w-4 mr-1 text-primary" />
            <h4 className="text-sm font-medium">
              {t("inventory.top_categories")}
            </h4>
          </div>
          
          <div className="space-y-2">
            {stats.topCategories.map((category) => (
              <div key={category.name} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span>{t(`inventory.categories.${category.name}`)}</span>
                  <div className="flex items-center">
                    <span className="font-medium mr-1">
                      {formatNumber(category.count)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatPercent(category.percent / 100)}
                    </span>
                  </div>
                </div>
                <Progress value={category.percent} className="h-1.5" />
              </div>
            ))}
          </div>
        </div>
      )}
      
      {settings.showChart && stats.categories.length > 0 && (
        <div className="h-[250px] mt-4">
          <div className="flex items-center mb-2">
            <BarChart4 className="h-4 w-4 mr-1 text-primary" />
            <h4 className="text-sm font-medium">
              {t("inventory.category_distribution")}
            </h4>
          </div>
          
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={stats.categories}
              margin={{
                top: 5,
                right: 10,
                left: 10,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis 
                dataKey="name" 
                stroke="var(--muted-foreground)"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => t(`inventory.categories.${value}`).substring(0, 3)}
              />
              <YAxis 
                stroke="var(--muted-foreground)"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => formatNumber(value, { compact: true })}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="count" 
                name={t("inventory.items")} 
                fill="var(--primary)" 
              />
              <Bar 
                dataKey="value" 
                name={t("inventory.value")} 
                fill="var(--amber-500)" 
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
