"use client"

import React, { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/language-context"
import { Receipt, Clock, User, CreditCard, Banknote, Eye } from "lucide-react"
import { logger } from "@/lib/logger"
import { formatCurrency, formatDate, formatRelativeTime } from "@/lib/formatters"

interface Sale {
  id: string
  receiptNumber: string
  customerName: string
  amount: number
  items: number
  date: string
  paymentMethod: 'cash' | 'credit' | 'insurance' | 'other'
  status: 'completed' | 'refunded' | 'partial'
}

interface RecentSalesProps {
  settings: {
    limit: number
    showCustomer: boolean
  }
}

export default function RecentSales({ settings }: RecentSalesProps) {
  const { t } = useLanguage()
  const [sales, setSales] = useState<Sale[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const paymentMethods: Sale['paymentMethod'][] = ['cash', 'credit', 'insurance', 'other']
        const statuses: Sale['status'][] = ['completed', 'refunded', 'partial']
        
        const mockData: Sale[] = Array.from({ length: 20 }, (_, i) => {
          const hoursAgo = Math.floor(Math.random() * 24)
          const date = new Date()
          date.setHours(date.getHours() - hoursAgo)
          
          return {
            id: `sale-${i + 1000}`,
            receiptNumber: `R${Math.floor(Math.random() * 10000) + 10000}`,
            customerName: `Customer ${i + 1}`,
            amount: Math.floor(Math.random() * 20000) / 100 + 10,
            items: Math.floor(Math.random() * 10) + 1,
            date: date.toISOString(),
            paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
            status: statuses[Math.floor(Math.random() * statuses.length)]
          }
        })
        
        // Sort by date (newest first)
        mockData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        
        setSales(mockData)
      } catch (error) {
        logger.error("Failed to fetch recent sales", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const getPaymentMethodIcon = (method: Sale['paymentMethod']) => {
    switch (method) {
      case 'cash':
        return <Banknote className="h-4 w-4 text-green-500" />
      case 'credit':
        return <CreditCard className="h-4 w-4 text-blue-500" />
      case 'insurance':
        return <User className="h-4 w-4 text-purple-500" />
      default:
        return <CreditCard className="h-4 w-4 text-gray-500" />
    }
  }
  
  const getStatusBadge = (status: Sale['status']) => {
    switch (status) {
      case 'completed':
        return { label: t("sales.status.completed"), variant: "success" as const }
      case 'refunded':
        return { label: t("sales.status.refunded"), variant: "destructive" as const }
      case 'partial':
        return { label: t("sales.status.partial"), variant: "warning" as const }
    }
  }
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-24">
        <Receipt className="h-5 w-5 animate-pulse text-primary" />
      </div>
    )
  }
  
  const displaySales = sales.slice(0, settings.limit || 5)
  
  return (
    <div className="space-y-4">
      {displaySales.length > 0 ? (
        displaySales.map((sale) => {
          const status = getStatusBadge(sale.status)
          
          return (
            <div 
              key={sale.id} 
              className="p-3 border rounded-md bg-card hover:bg-accent/10 transition-colors"
            >
              <div className="flex justify-between">
                <div className="flex-1">
                  <div className="flex items-center">
                    <span className="font-medium">{sale.receiptNumber}</span>
                    <Badge variant={status.variant} className="ml-2">
                      {status.label}
                    </Badge>
                  </div>
                  
                  {settings.showCustomer && (
                    <div className="text-sm text-muted-foreground mt-1">
                      <User className="h-3 w-3 inline mr-1" />
                      {sale.customerName}
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between mt-1">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatRelativeTime(sale.date)}
                    </div>
                    
                    <div className="flex items-center">
                      {getPaymentMethodIcon(sale.paymentMethod)}
                      <span className="text-sm ml-1 font-medium">
                        {formatCurrency(sale.amount)}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="ml-4">
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )
        })
      ) : (
        <div className="text-center py-4 text-muted-foreground">
          {t("sales.no_recent")}
        </div>
      )}
      
      {sales.length > settings.limit && (
        <div className="text-xs text-muted-foreground text-right">
          {t("common.showing_x_of_y", { 
            x: settings.limit.toString(), 
            y: sales.length.toString() 
          })}
        </div>
      )}
    </div>
  )
}
