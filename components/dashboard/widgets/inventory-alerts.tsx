"use client"

import React, { useState, useEffect } from "react"
import { useLanguage } from "@/context/language-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  AlertTriangle, 
  AlertCircle, 
  Clock, 
  Calendar, 
  ArrowRight,
  Loader2
} from "lucide-react"
import { LoadingState } from "@/components/ui/loading-state"
import { ErrorState } from "@/components/ui/error-state"
import { EmptyState } from "@/components/ui/empty-state"
import { formatDate } from "@/lib/formatters"
import { logger } from "@/lib/logger"

interface InventoryAlert {
  id: string
  type: "low_stock" | "expiring" | "expired"
  productId: string
  productName: string
  currentStock: number
  threshold?: number
  expiryDate?: string
  batchNumber?: string
  severity: "high" | "medium" | "low"
  createdAt: string
}

interface InventoryAlertsWidgetProps {
  settings?: {
    limit?: number
    showExpired?: boolean
    showExpiring?: boolean
    showLowStock?: boolean
    daysThreshold?: number
  }
}

export default function InventoryAlertsWidget({ 
  settings = {} 
}: InventoryAlertsWidgetProps) {
  const { t } = useLanguage()
  const [alerts, setAlerts] = useState<InventoryAlert[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isError, setIsError] = useState(false)
  const [activeTab, setActiveTab] = useState("all")
  
  // Default settings
  const {
    limit = 5,
    showExpired = true,
    showExpiring = true,
    showLowStock = true,
    daysThreshold = 30
  } = settings
  
  // Fetch inventory alerts
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setIsLoading(true)
        setIsError(false)
        
        // In a real implementation, this would be an API call
        // For now, we'll use mock data
        const mockAlerts: InventoryAlert[] = [
          {
            id: "alert-1",
            type: "low_stock",
            productId: "prod-1",
            productName: "Paracetamol 500mg",
            currentStock: 5,
            threshold: 10,
            severity: "high",
            createdAt: new Date().toISOString()
          },
          {
            id: "alert-2",
            type: "expiring",
            productId: "prod-2",
            productName: "Amoxicillin 250mg",
            currentStock: 25,
            expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
            batchNumber: "AMX-2023-05",
            severity: "medium",
            createdAt: new Date().toISOString()
          },
          {
            id: "alert-3",
            type: "expired",
            productId: "prod-3",
            productName: "Ibuprofen 200mg",
            currentStock: 12,
            expiryDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            batchNumber: "IBU-2023-02",
            severity: "high",
            createdAt: new Date().toISOString()
          },
          {
            id: "alert-4",
            type: "low_stock",
            productId: "prod-4",
            productName: "Cetirizine 10mg",
            currentStock: 3,
            threshold: 15,
            severity: "medium",
            createdAt: new Date().toISOString()
          },
          {
            id: "alert-5",
            type: "expiring",
            productId: "prod-5",
            productName: "Metformin 500mg",
            currentStock: 45,
            expiryDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
            batchNumber: "MET-2023-08",
            severity: "low",
            createdAt: new Date().toISOString()
          }
        ]
        
        // Filter alerts based on settings
        let filteredAlerts = mockAlerts
        
        if (!showExpired) {
          filteredAlerts = filteredAlerts.filter(alert => alert.type !== "expired")
        }
        
        if (!showExpiring) {
          filteredAlerts = filteredAlerts.filter(alert => alert.type !== "expiring")
        }
        
        if (!showLowStock) {
          filteredAlerts = filteredAlerts.filter(alert => alert.type !== "low_stock")
        }
        
        // Sort by severity (high to low) and then by date (newest first)
        filteredAlerts.sort((a, b) => {
          const severityOrder = { high: 0, medium: 1, low: 2 }
          if (severityOrder[a.severity] !== severityOrder[b.severity]) {
            return severityOrder[a.severity] - severityOrder[b.severity]
          }
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        })
        
        // Limit the number of alerts
        filteredAlerts = filteredAlerts.slice(0, limit)
        
        setAlerts(filteredAlerts)
      } catch (error) {
        logger.error("Failed to fetch inventory alerts", { 
          module: "dashboard", 
          metadata: { error } 
        })
        setIsError(true)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchAlerts()
    
    // Set up polling for real-time updates
    const intervalId = setInterval(fetchAlerts, 5 * 60 * 1000) // Every 5 minutes
    
    return () => clearInterval(intervalId)
  }, [limit, showExpired, showExpiring, showLowStock, daysThreshold])
  
  // Filter alerts based on active tab
  const filteredAlerts = activeTab === "all" 
    ? alerts 
    : alerts.filter(alert => alert.type === activeTab)
  
  // Get severity badge color
  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "high":
        return (
          <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200">
            {t("dashboard.severity.high")}
          </Badge>
        )
      case "medium":
        return (
          <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
            {t("dashboard.severity.medium")}
          </Badge>
        )
      case "low":
        return (
          <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">
            {t("dashboard.severity.low")}
          </Badge>
        )
      default:
        return null
    }
  }
  
  // Get alert type icon
  const getAlertTypeIcon = (type: string) => {
    switch (type) {
      case "low_stock":
        return <AlertTriangle className="h-4 w-4 text-amber-500" />
      case "expiring":
        return <Clock className="h-4 w-4 text-blue-500" />
      case "expired":
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return null
    }
  }
  
  // Get alert message
  const getAlertMessage = (alert: InventoryAlert) => {
    switch (alert.type) {
      case "low_stock":
        return t("dashboard.alerts.low_stock", { 
          product: alert.productName,
          current: alert.currentStock,
          threshold: alert.threshold
        })
      case "expiring":
        return t("dashboard.alerts.expiring", { 
          product: alert.productName,
          date: formatDate(alert.expiryDate || ""),
          batch: alert.batchNumber
        })
      case "expired":
        return t("dashboard.alerts.expired", { 
          product: alert.productName,
          date: formatDate(alert.expiryDate || ""),
          batch: alert.batchNumber
        })
      default:
        return ""
    }
  }
  
  // Render loading state
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("dashboard.inventory_alerts")}</CardTitle>
        </CardHeader>
        <CardContent>
          <LoadingState 
            size="small"
            title={t("dashboard.loading_alerts")}
          />
        </CardContent>
      </Card>
    )
  }
  
  // Render error state
  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("dashboard.inventory_alerts")}</CardTitle>
        </CardHeader>
        <CardContent>
          <ErrorState 
            size="small"
            title={t("dashboard.error.alerts_title")}
            description={t("dashboard.error.alerts_description")}
          />
        </CardContent>
      </Card>
    )
  }
  
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center">
          <AlertTriangle className="h-5 w-5 mr-2 text-amber-500" />
          {t("dashboard.inventory_alerts")}
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="all" className="flex-1">
              {t("dashboard.all_alerts")}
            </TabsTrigger>
            {showLowStock && (
              <TabsTrigger value="low_stock" className="flex-1">
                {t("dashboard.low_stock")}
              </TabsTrigger>
            )}
            {showExpiring && (
              <TabsTrigger value="expiring" className="flex-1">
                {t("dashboard.expiring")}
              </TabsTrigger>
            )}
            {showExpired && (
              <TabsTrigger value="expired" className="flex-1">
                {t("dashboard.expired")}
              </TabsTrigger>
            )}
          </TabsList>
          
          <TabsContent value={activeTab} className="mt-2">
            {filteredAlerts.length === 0 ? (
              <EmptyState 
                size="small"
                title={t("dashboard.no_alerts")}
                description={t("dashboard.no_alerts_description")}
                icon={<AlertCircle className="h-8 w-8" />}
              />
            ) : (
              <ScrollArea className="h-[250px]">
                <div className="space-y-3">
                  {filteredAlerts.map((alert) => (
                    <div 
                      key={alert.id} 
                      className="p-3 border rounded-md flex items-start justify-between"
                    >
                      <div className="flex items-start">
                        <div className="mr-3 mt-0.5">
                          {getAlertTypeIcon(alert.type)}
                        </div>
                        <div>
                          <div className="font-medium">{alert.productName}</div>
                          <div className="text-sm text-muted-foreground">
                            {getAlertMessage(alert)}
                          </div>
                          <div className="mt-1 flex items-center gap-2">
                            {getSeverityBadge(alert.severity)}
                            <span className="text-xs text-muted-foreground flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              {formatDate(alert.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </TabsContent>
        </Tabs>
        
        <div className="mt-4 flex justify-end">
          <Button variant="outline" size="sm" className="text-xs">
            {t("dashboard.view_all_alerts")}
            <ArrowRight className="h-3 w-3 ml-1" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
