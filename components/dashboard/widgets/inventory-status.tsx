"use client"

import React, { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { useLanguage } from "@/context/language-context"
import { Loader2 } from "lucide-react"
import { logger } from "@/lib/logger"
import { formatCurrency } from "@/lib/formatters"

interface InventoryItem {
  id: string
  name: string
  stock: number
  threshold: number
  price: number
  category: string
  expiryDate: string
}

interface InventoryStatusProps {
  settings: {
    showLowStock: boolean
    limit: number
  }
}

export default function InventoryStatus({ settings }: InventoryStatusProps) {
  const { t } = useLanguage()
  const [data, setData] = useState<InventoryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showLowStock, setShowLowStock] = useState(settings.showLowStock || false)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const mockCategories = ["Antibiotics", "Painkillers", "Vitamins", "Supplements", "First Aid"]
        
        const mockData: InventoryItem[] = Array.from({ length: 20 }, (_, i) => {
          const stock = Math.floor(Math.random() * 100)
          const threshold = Math.floor(Math.random() * 20) + 5
          
          return {
            id: `prod-${i + 1}`,
            name: `Product ${i + 1}`,
            stock,
            threshold,
            price: Math.floor(Math.random() * 10000) / 100 + 5,
            category: mockCategories[Math.floor(Math.random() * mockCategories.length)],
            expiryDate: new Date(Date.now() + Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0]
          }
        })
        
        setData(mockData)
      } catch (error) {
        logger.error("Failed to fetch inventory status data", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const getStockStatus = (item: InventoryItem) => {
    if (item.stock === 0) {
      return { label: t("inventory.out_of_stock"), variant: "destructive" as const }
    } else if (item.stock < item.threshold) {
      return { label: t("inventory.low_stock"), variant: "warning" as const }
    } else {
      return { label: t("inventory.in_stock"), variant: "success" as const }
    }
  }
  
  const filteredData = showLowStock 
    ? data.filter(item => item.stock < item.threshold)
    : data
  
  const displayData = filteredData.slice(0, settings.limit || 5)
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    )
  }
  
  return (
    <div className="h-full">
      <div className="flex items-center space-x-2 mb-4">
        <Checkbox 
          id="show-low-stock" 
          checked={showLowStock} 
          onCheckedChange={(checked) => setShowLowStock(!!checked)} 
        />
        <label 
          htmlFor="show-low-stock" 
          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        >
          {t("inventory.show_low_stock_only")}
        </label>
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("inventory.product")}</TableHead>
              <TableHead className="text-right">{t("inventory.stock")}</TableHead>
              <TableHead className="text-right">{t("inventory.price")}</TableHead>
              <TableHead>{t("inventory.status")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayData.length > 0 ? (
              displayData.map((item) => {
                const status = getStockStatus(item)
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="text-right">{item.stock}</TableCell>
                    <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  {showLowStock 
                    ? t("inventory.no_low_stock_items") 
                    : t("inventory.no_items")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      
      {filteredData.length > settings.limit && (
        <div className="text-xs text-muted-foreground mt-2 text-right">
          {t("common.showing_x_of_y", { 
            x: settings.limit.toString(), 
            y: filteredData.length.toString() 
          })}
        </div>
      )}
    </div>
  )
}
