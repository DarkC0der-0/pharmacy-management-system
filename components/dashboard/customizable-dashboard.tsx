"use client"

import React, { useState, useEffect } from "react"
import { 
  WidgetConfig, 
  WidgetSize, 
  WidgetType,
  MedicationAdherenceSettings,
  SupplierManagementSettings,
  ComplianceMonitoringSettings,
  FinancialSummarySettings
} from "./widget-container"
import { Responsive, WidthProvider } from "react-grid-layout"
import "react-grid-layout/css/styles.css"
import "react-resizable/css/styles.css"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"
import { DashboardLayout, DashboardWidget, DashboardManager } from "@/lib/dashboard-customization"
import { useLanguage } from "@/context/language-context"
import { useSession } from "next-auth/react"
import { Plus, Save, Edit, Trash2, Loader2 } from "lucide-react"
import { logger } from "@/lib/logger"

// Import widget components
import SalesChart from "./widgets/sales-chart"
import InventoryStatus from "./widgets/inventory-status"
import RecentPrescriptions from "./widgets/recent-prescriptions"
import TopProducts from "./widgets/top-products"
import QuickActions from "./widgets/quick-actions"
import SystemNotifications from "./widgets/system-notifications"
import RevenueMetrics from "./widgets/revenue-metrics"
import PendingPrescriptions from "./widgets/pending-prescriptions"
import ExpiringMedications from "./widgets/expiring-medications"
import RecentCustomers from "./widgets/recent-customers"
import LowStockAlerts from "./widgets/low-stock-alerts"
import DailySchedule from "./widgets/daily-schedule"
import PrescriptionMetrics from "./widgets/prescription-metrics"
import PosShortcuts from "./widgets/pos-shortcuts"
import RecentTransactions from "./widgets/recent-transactions"
import PopularProducts from "./widgets/popular-products"
import DailySales from "./widgets/daily-sales"
import CashierMetrics from "./widgets/cashier-metrics"
import MedicationAdherence from "./widgets/medication-adherence"
import SupplierManagement from "./widgets/supplier-management"
import ComplianceMonitoring from "./widgets/compliance-monitoring"
import FinancialSummary from "./widgets/financial-summary"

// Create responsive grid layout
const ResponsiveGridLayout = WidthProvider(Responsive)

interface CustomizableDashboardProps {
  role: string
}

export function CustomizableDashboard({ role }: CustomizableDashboardProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const { data: session } = useSession()
  const userId = session?.user?.id || "unknown"
  
  const [layouts, setLayouts] = useState<DashboardLayout[]>([])
  const [currentLayout, setCurrentLayout] = useState<DashboardLayout | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [newLayoutName, setNewLayoutName] = useState("")
  const [availableWidgetTypes, setAvailableWidgetTypes] = useState<any[]>([])
  
  // Initialize dashboard manager
  const dashboardManager = DashboardManager.getInstance()
  
  // Load user layouts
  useEffect(() => {
    const loadLayouts = async () => {
      try {
        setIsLoading(true)
        
        // Get user layouts
        const userLayouts = await dashboardManager.getUserLayouts(userId)
        
        // If no layouts, create default
        if (userLayouts.length === 0) {
          const defaultLayout = dashboardManager.getDefaultLayout(userId, role)
          userLayouts.push(defaultLayout)
          await dashboardManager.saveLayout(defaultLayout)
        }
        
        setLayouts(userLayouts)
        setCurrentLayout(userLayouts[0])
        
        // Get available widget types
        const widgetTypes = dashboardManager.getAvailableWidgetTypes()
        setAvailableWidgetTypes(widgetTypes)
      } catch (error) {
        logger.error("Failed to load dashboard layouts", { 
          module: "dashboard", 
          metadata: { error, userId, role } 
        })
        toast({
          title: t("dashboard.error.loading"),
          description: t("dashboard.error.loading_description"),
          variant: "destructive"
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    if (userId !== "unknown") {
      loadLayouts()
    }
  }, [userId, role])
  
  // Handle layout change
  const handleLayoutChange = (layout: any) => {
    if (!currentLayout || !isEditing) return
    
    // Update widget positions
    const positions: Record<string, { x: number; y: number; w: number; h: number }> = {}
    
    layout.forEach((item: any) => {
      positions[item.i] = {
        x: item.x,
        y: item.y,
        w: item.w,
        h: item.h
      }
    })
    
    // Update current layout with new positions
    const updatedWidgets = currentLayout.widgets.map(widget => {
      if (positions[widget.id]) {
        return {
          ...widget,
          position: positions[widget.id]
        }
      }
      return widget
    })
    
    setCurrentLayout({
      ...currentLayout,
      widgets: updatedWidgets
    })
  }
  
  // Save current layout
  const saveCurrentLayout = async () => {
    if (!currentLayout) return
    
    try {
      setIsSaving(true)
      
      await dashboardManager.saveLayout(currentLayout)
      
      toast({
        title: t("dashboard.success.saved"),
        description: t("dashboard.success.saved_description")
      })
      
      // Refresh layouts
      const userLayouts = await dashboardManager.getUserLayouts(userId)
      setLayouts(userLayouts)
    } catch (error) {
      logger.error("Failed to save dashboard layout", { 
        module: "dashboard", 
        metadata: { error, layoutId: currentLayout.id } 
      })
      toast({
        title: t("dashboard.error.saving"),
        description: t("dashboard.error.saving_description"),
        variant: "destructive"
      })
    } finally {
      setIsSaving(false)
    }
  }
  
  // Create new layout
  const createNewLayout = async () => {
    if (!newLayoutName.trim()) {
      toast({
        title: t("dashboard.error.name_required"),
        description: t("dashboard.error.name_required_description"),
        variant: "destructive"
      })
      return
    }
    
    try {
      setIsSaving(true)
      
      // Create new layout with default widgets for role
      const defaultLayout = dashboardManager.getDefaultLayout(userId, role)
      const newLayout = await dashboardManager.createLayout(userId, newLayoutName, defaultLayout.widgets)
      
      toast({
        title: t("dashboard.success.created"),
        description: t("dashboard.success.created_description")
      })
      
      // Refresh layouts and set current to new layout
      const userLayouts = await dashboardManager.getUserLayouts(userId)
      setLayouts(userLayouts)
      setCurrentLayout(newLayout)
      setNewLayoutName("")
    } catch (error) {
      logger.error("Failed to create dashboard layout", { 
        module: "dashboard", 
        metadata: { error, userId, name: newLayoutName } 
      })
      toast({
        title: t("dashboard.error.creating"),
        description: t("dashboard.error.creating_description"),
        variant: "destructive"
      })
    } finally {
      setIsSaving(false)
    }
  }
  
  // Delete current layout
  const deleteCurrentLayout = async () => {
    if (!currentLayout) return
    
    // Don't allow deleting default layout
    if (currentLayout.isDefault) {
      toast({
        title: t("dashboard.error.delete_default"),
        description: t("dashboard.error.delete_default_description"),
        variant: "destructive"
      })
      return
    }
    
    try {
      setIsSaving(true)
      
      await dashboardManager.deleteLayout(currentLayout.id)
      
      toast({
        title: t("dashboard.success.deleted"),
        description: t("dashboard.success.deleted_description")
      })
      
      // Refresh layouts and set current to first available
      const userLayouts = await dashboardManager.getUserLayouts(userId)
      setLayouts(userLayouts)
      setCurrentLayout(userLayouts[0])
    } catch (error) {
      logger.error("Failed to delete dashboard layout", { 
        module: "dashboard", 
        metadata: { error, layoutId: currentLayout.id } 
      })
      toast({
        title: t("dashboard.error.deleting"),
        description: t("dashboard.error.deleting_description"),
        variant: "destructive"
      })
    } finally {
      setIsSaving(false)
    }
  }
  
  // Add widget to layout
  const addWidget = async (widgetType: string) => {
    if (!currentLayout) return
    
    try {
      // Find widget type definition
      const widgetTypeDef = availableWidgetTypes.find(type => type.type === widgetType)
      if (!widgetTypeDef) return
      
      // Create new widget
      const newWidget: DashboardWidget = {
        id: `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: widgetType,
        title: t(`dashboard.widget.${widgetType}.title`),
        size: widgetTypeDef.availableSizes[0],
        position: {
          x: 0,
          y: Infinity, // Place at bottom
          w: 6,
          h: 3
        },
        settings: { ...widgetTypeDef.defaultSettings }
      }
      
      // Add widget to layout
      const updatedLayout = await dashboardManager.addWidget(currentLayout.id, newWidget)
      setCurrentLayout(updatedLayout)
      
      toast({
        title: t("dashboard.success.widget_added"),
        description: t("dashboard.success.widget_added_description")
      })
    } catch (error) {
      logger.error("Failed to add widget", { 
        module: "dashboard", 
        metadata: { error, layoutId: currentLayout.id, widgetType } 
      })
      toast({
        title: t("dashboard.error.adding_widget"),
        description: t("dashboard.error.adding_widget_description"),
        variant: "destructive"
      })
    }
  }
  
  // Remove widget from layout
  const removeWidget = async (widgetId: string) => {
    if (!currentLayout) return
    
    try {
      const updatedLayout = await dashboardManager.removeWidget(currentLayout.id, widgetId)
      setCurrentLayout(updatedLayout)
      
      toast({
        title: t("dashboard.success.widget_removed"),
        description: t("dashboard.success.widget_removed_description")
      })
    } catch (error) {
      logger.error("Failed to remove widget", { 
        module: "dashboard", 
        metadata: { error, layoutId: currentLayout.id, widgetId } 
      })
      toast({
        title: t("dashboard.error.removing_widget"),
        description: t("dashboard.error.removing_widget_description"),
        variant: "destructive"
      })
    }
  }
  
  // Render widget based on type
  const renderWidget = (widget: DashboardWidget) => {
    switch (widget.type) {
      case "chart":
        if (widget.title.includes("Sales")) {
          return <SalesChart settings={widget.settings} />
        } else if (widget.title.includes("Products")) {
          return <TopProducts settings={widget.settings} />
        } else if (widget.title.includes("Daily Sales")) {
          return <DailySales settings={widget.settings} />
        }
        return <div>{t("dashboard.widget.not_implemented")}</div>
        
      case "table":
        if (widget.title.includes("Inventory")) {
          return <InventoryStatus settings={widget.settings} />
        } else if (widget.title.includes("Expiring")) {
          return <ExpiringMedications settings={widget.settings} />
        } else if (widget.title.includes("Popular")) {
          return <PopularProducts settings={widget.settings} />
        }
        return <div>{t("dashboard.widget.not_implemented")}</div>
        
      case "list":
        if (widget.title.includes("Prescriptions")) {
          return widget.title.includes("Pending") ? 
            <PendingPrescriptions settings={widget.settings} /> : 
            <RecentPrescriptions settings={widget.settings} />
        } else if (widget.title.includes("Customers")) {
          return <RecentCustomers settings={widget.settings} />
        } else if (widget.title.includes("Transactions")) {
          return <RecentTransactions settings={widget.settings} />
        }
        return <div>{t("dashboard.widget.not_implemented")}</div>
        
      case "actions":
        if (widget.title.includes("POS")) {
          return <PosShortcuts settings={widget.settings} />
        }
        return <QuickActions settings={widget.settings} />
        
      case "notifications":
        return <SystemNotifications settings={widget.settings} />
        
      case "metrics":
        if (widget.title.includes("Revenue")) {
          return <RevenueMetrics settings={widget.settings} />
        } else if (widget.title.includes("Prescription")) {
          return <PrescriptionMetrics settings={widget.settings} />
        } else if (widget.title.includes("Cashier")) {
          return <CashierMetrics settings={widget.settings} />
        }
        return <div>{t("dashboard.widget.not_implemented")}</div>
        
      case "alerts":
        if (widget.title.includes("Stock")) {
          return <LowStockAlerts settings={widget.settings} />
        }
        return <div>{t("dashboard.widget.not_implemented")}</div>
        
      case "schedule":
        return <DailySchedule settings={widget.settings} />
        
      case "medication-adherence":
        return <MedicationAdherence settings={widget.settings as MedicationAdherenceSettings} />
        
      case "supplier-management":
        return <SupplierManagement settings={widget.settings as SupplierManagementSettings} />
        
      case "compliance-monitoring":
        return <ComplianceMonitoring settings={widget.settings as ComplianceMonitoringSettings} />
        
      case "financial-summary":
        return <FinancialSummary settings={widget.settings as FinancialSummarySettings} />
        
      default:
        return <div>{t("dashboard.widget.unknown")}</div>
    }
  }
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">{t("dashboard.loading")}</span>
      </div>
    )
  }
  
  if (!currentLayout) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <p className="text-lg mb-4">{t("dashboard.no_layouts")}</p>
        <Button onClick={() => {
          const defaultLayout = dashboardManager.getDefaultLayout(userId, role)
          setCurrentLayout(defaultLayout)
        }}>
          {t("dashboard.create_default")}
        </Button>
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Select
            value={currentLayout.id}
            onValueChange={(value) => {
              const layout = layouts.find(l => l.id === value)
              if (layout) {
                setCurrentLayout(layout)
                setIsEditing(false)
              }
            }}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder={t("dashboard.select_layout")} />
            </SelectTrigger>
            <SelectContent>
              {layouts.map((layout) => (
                <SelectItem key={layout.id} value={layout.id}>
                  {layout.name} {layout.isDefault && `(${t("dashboard.default")})`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Plus className="h-4 w-4 mr-2" />
                {t("dashboard.new_layout")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("dashboard.create_layout")}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">{t("dashboard.layout_name")}</Label>
                  <Input
                    id="name"
                    value={newLayoutName}
                    onChange={(e) => setNewLayoutName(e.target.value)}
                    placeholder={t("dashboard.layout_name_placeholder")}
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">{t("common.cancel")}</Button>
                </DialogClose>
                <Button onClick={createNewLayout} disabled={isSaving}>
                  {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {t("common.create")}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        
        <div className="flex items-center space-x-2">
          {isEditing ? (
            <>
              <Button onClick={saveCurrentLayout} disabled={isSaving}>
                {isSaving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                {t("common.save")}
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                {t("common.cancel")}
              </Button>
            </>
          ) : (
            <Button onClick={() => setIsEditing(true)}>
              <Edit className="h-4 w-4 mr-2" />
              {t("dashboard.edit_layout")}
            </Button>
          )}
          
          {!currentLayout.isDefault && (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="destructive" size="icon">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t("dashboard.confirm_delete")}</DialogTitle>
                </DialogHeader>
                <p>{t("dashboard.delete_confirmation", { name: currentLayout.name })}</p>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">{t("common.cancel")}</Button>
                  </DialogClose>
                  <Button variant="destructive" onClick={deleteCurrentLayout}>
                    {t("common.delete")}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>
      
      {isEditing && (
        <div className="bg-muted p-4 rounded-md mb-4">
          <h3 className="text-lg font-medium mb-2">{t("dashboard.add_widget")}</h3>
          <div className="flex flex-wrap gap-2">
            {availableWidgetTypes.map((widgetType) => (
              <Button
                key={widgetType.type}
                variant="outline"
                size="sm"
                onClick={() => addWidget(widgetType.type)}
              >
                {t(`dashboard.widget.${widgetType.type}.title`)}
              </Button>
            ))}
          </div>
        </div>
      )}
      
      <ResponsiveGridLayout
        className="layout"
        layouts={{
          lg: currentLayout.widgets.map(widget => ({
            i: widget.id,
            x: widget.position.x,
            y: widget.position.y,
            w: widget.position.w,
            h: widget.position.h,
            minW: 3,
            minH: 2
          }))
        }}
        breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
        cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
        rowHeight={100}
        isDraggable={isEditing}
        isResizable={isEditing}
        onLayoutChange={handleLayoutChange}
      >
        {currentLayout.widgets.map((widget) => (
          <div key={widget.id}>
            <Card className="h-full">
              <CardHeader className="p-4 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-md font-medium">{widget.title}</CardTitle>
                {isEditing && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => removeWidget(widget.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </CardHeader>
              <CardContent className="p-4 pt-0">
                {renderWidget(widget)}
              </CardContent>
            </Card>
          </div>
        ))}
      </ResponsiveGridLayout>
    </div>
  )
}
