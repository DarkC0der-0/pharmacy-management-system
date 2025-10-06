"use client"

import React, { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/language-context"
import { Clock, AlertCircle, Trash2 } from "lucide-react"
import { logger } from "@/lib/logger"
import { formatDate, formatRelativeTime } from "@/lib/formatters"

interface ExpiringItem {
  id: string
  name: string
  batchNumber: string
  expiryDate: string
  daysRemaining: number
  quantity: number
  location: string
}

interface UpcomingExpirationsProps {
  settings: {
    daysThreshold: number
    showLocation: boolean
  }
}

export default function UpcomingExpirations({ settings }: UpcomingExpirationsProps) {
  const { t } = useLanguage()
  const [items, setItems] = useState<ExpiringItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const mockLocations = ["Shelf A", "Shelf B", "Refrigerator", "Secure Cabinet", "Storage Room"]
        
        const mockData: ExpiringItem[] = Array.from({ length: 15 }, (_, i) => {
          // Generate expiry dates within the next 90 days
          const daysRemaining = Math.floor(Math.random() * 90) + 1
          const expiryDate = new Date()
          expiryDate.setDate(expiryDate.getDate() + daysRemaining)
          
          return {
            id: `exp-${i + 200}`,
            name: `Product ${i + 200}`,
            batchNumber: `B${Math.floor(Math.random() * 10000)}`,
            expiryDate: expiryDate.toISOString(),
            daysRemaining,
            quantity: Math.floor(Math.random() * 50) + 1,
            location: mockLocations[Math.floor(Math.random() * mockLocations.length)]
          }
        })
        
        // Sort by days remaining (ascending)
        mockData.sort((a, b) => a.daysRemaining - b.daysRemaining)
        
        setItems(mockData)
      } catch (error) {
        logger.error("Failed to fetch upcoming expirations", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const getExpirationSeverity = (daysRemaining: number) => {
    if (daysRemaining <= 7) {
      return { label: t("inventory.critical"), variant: "destructive" as const }
    } else if (daysRemaining <= 30) {
      return { label: t("inventory.warning"), variant: "warning" as const }
    } else {
      return { label: t("inventory.upcoming"), variant: "outline" as const }
    }
  }
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-24">
        <Clock className="h-5 w-5 animate-pulse text-amber-500" />
      </div>
    )
  }
  
  // Filter based on days threshold setting
  const filteredItems = items.filter(item => item.daysRemaining <= (settings.daysThreshold || 30))
  
  return (
    <div className="space-y-4">
      {filteredItems.length > 0 ? (
        filteredItems.map((item) => {
          const severity = getExpirationSeverity(item.daysRemaining)
          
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
                    {t("inventory.batch")}: {item.batchNumber} | {t("inventory.quantity")}: {item.quantity}
                  </div>
                  
                  <div className="flex items-center mt-1 text-sm">
                    <AlertCircle className="h-3 w-3 mr-1 text-amber-500" />
                    {t("inventory.expires_in", { days: item.daysRemaining })} ({formatDate(item.expiryDate)})
                  </div>
                  
                  {settings.showLocation && (
                    <div className="text-xs text-muted-foreground mt-1">
                      {t("inventory.location")}: {item.location}
                    </div>
                  )}
                </div>
                
                <div>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          )
        })
      ) : (
        <div className="text-center py-4 text-muted-foreground">
          {t("inventory.no_upcoming_expirations")}
        </div>
      )}
    </div>
  )
}
