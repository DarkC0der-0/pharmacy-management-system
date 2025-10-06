"use client"

import React, { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/language-context"
import { AlertTriangle, ShoppingCart, Phone } from "lucide-react"
import { logger } from "@/lib/logger"
import { formatCurrency } from "@/lib/formatters"

interface StockItem {
  id: string
  name: string
  stock: number
  threshold: number
  price: number
  supplier: string
  supplierContact: string
  category: string
}

interface LowStockAlertsProps {
  settings: {
    threshold: number
    showSupplier: boolean
  }
}

export default function LowStockAlerts({ settings }: LowStockAlertsProps) {
  const { t } = useLanguage()
  const [items, setItems] = useState<StockItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const mockCategories = ["Antibiotics", "Painkillers", "Vitamins", "Supplements", "First Aid"]
        const mockSuppliers = [
          { name: "MedSupply Inc.", contact: "+1-555-123-4567" },
          { name: "PharmaDist Co.", contact: "+1-555-234-5678" },
          { name: "Global Meds Ltd.", contact: "+1-555-345-6789" },
          { name: "HealthSource", contact: "+1-555-456-7890" }
        ]
        
        const mockData: StockItem[] = Array.from({ length: 20 }, (_, i) => {
          const stock = Math.floor(Math.random() * 15) // Lower stock for alerts
          const threshold = Math.floor(Math.random() * 10) + 10
          const supplier = mockSuppliers[Math.floor(Math.random() * mockSuppliers.length)]
          
          return {
            id: `prod-${i + 100}`,
            name: `Product ${i + 100}`,
            stock,
            threshold,
            price: Math.floor(Math.random() * 10000) / 100 + 5,
            supplier: supplier.name,
            supplierContact: supplier.contact,
            category: mockCategories[Math.floor(Math.random() * mockCategories.length)]
          }
        })
        
        // Filter to only low stock items
        const lowStockItems = mockData.filter(item => item.stock < item.threshold)
        
        setItems(lowStockItems)
      } catch (error) {
        logger.error("Failed to fetch low stock alerts", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const getStockSeverity = (item: StockItem) => {
    if (item.stock === 0) {
      return { label: t("inventory.out_of_stock"), variant: "destructive" as const }
    } else if (item.stock < item.threshold / 2) {
      return { label: t("inventory.critical"), variant: "destructive" as const }
    } else {
      return { label: t("inventory.low_stock"), variant: "warning" as const }
    }
  }
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-24">
        <AlertTriangle className="h-5 w-5 animate-pulse text-amber-500" />
      </div>
    )
  }
  
  // Filter based on threshold setting
  const filteredItems = items.filter(item => item.stock <= settings.threshold)
  
  return (
    <div className="space-y-4">
      {filteredItems.length > 0 ? (
        filteredItems.map((item) => {
          const severity = getStockSeverity(item)
          
          return (
            <div 
              key={item.id} 
              className="p-3 border rounded-md bg-card hover:bg-accent/10 transition-colors"
            >
              <div className="flex justify-between">
                <div className="flex-1">
                  <div className="flex items-center">
                    <span className="font-medium">{item.name}</span>
                    <Badge variant={severity.variant} className="ml-2">
                      {severity.label}
                    </Badge>
                  </div>
                  
                  <div className="text-sm text-muted-foreground mt-1">
                    {t("inventory.stock")}: <span className="font-medium">{item.stock}</span> / {t("inventory.threshold")}: <span className="font-medium">{item.threshold}</span>
                  </div>
                  
                  {settings.showSupplier && (
                    <div className="text-sm text-muted-foreground mt-1">
                      {t("inventory.supplier")}: {item.supplier}
                    </div>
                  )}
                </div>
                
                <div className="flex flex-col space-y-2">
                  <Button variant="outline" size="sm" className="w-full">
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    {t("inventory.order")}
                  </Button>
                  
                  {settings.showSupplier && (
                    <Button variant="ghost" size="sm" className="w-full">
                      <Phone className="h-4 w-4 mr-2" />
                      {t("inventory.contact")}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )
        })
      ) : (
        <div className="text-center py-4 text-muted-foreground">
          {t("inventory.no_low_stock")}
        </div>
      )}
    </div>
  )
}
