"use client"

import React, { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/context/language-context"
import { useToast } from "@/components/ui/use-toast"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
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
import { 
  Plus, 
  Save, 
  Edit, 
  Trash2, 
  Loader2, 
  LayoutGrid, 
  Settings,
  Check,
  X
} from "lucide-react"
import { logger } from "@/lib/logger"
import { LoadingState } from "@/components/ui/loading-state"
import { ErrorState } from "@/components/ui/error-state"
import { EmptyState } from "@/components/ui/empty-state"
import WidgetContainer, { WidgetConfig } from "@/components/dashboard/widget-container"
import WidgetSelector from "@/components/dashboard/widget-selector"
import layoutManager, { DashboardLayout } from "@/lib/dashboard-layout-manager"
import widgetRegistry from "@/lib/dashboard-widget-registry"

export default function CustomizableDashboardPage() {
  const { data: session, status } = useSession()
  const { t } = useLanguage()
  const { toast } = useToast()
  const router = useRouter()
  
  const [layouts, setLayouts] = useState<DashboardLayout[]>([])
  const [currentLayout, setCurrentLayout] = useState<DashboardLayout | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isError, setIsError] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [newLayoutName, setNewLayoutName] = useState("")
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  
  // Get user role from session
  const userRole = session?.user?.role || "user"
  const userId = session?.user?.id || "unknown"
  
  // Load user layouts
  useEffect(() => {
    const loadLayouts = async () => {
      try {
        setIsLoading(true)
        setIsError(false)
        
        if (status === "loading") return
        
        if (status === "unauthenticated") {
          router.push("/auth/signin")
          return
        }
        
        // Get user layouts
        const userLayouts = await layoutManager.getUserLayouts(userId)
        
        // If no layouts, create default
        if (userLayouts.length === 0) {
          const defaultLayout = layoutManager.getDefaultLayout(userId, userRole)
          userLayouts.push(defaultLayout)
          await layoutManager.saveLayout(defaultLayout)
        }
        
        setLayouts(userLayouts)
        setCurrentLayout(userLayouts[0])
      } catch (error) {
        logger.error("Failed to load dashboard layouts", { 
          module: "dashboard", 
          metadata: { error, userId, userRole } 
        })
        setIsError(true)
        toast({
          title: t("dashboard.error.loading"),
          description: t("dashboard.error.loading_description"),
          variant: "destructive"
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    loadLayouts()
  }, [userId, userRole, status, router, t, toast])
  
  // Handle layout change
  const handleLayoutChange = (layoutId: string) => {
    const layout = layouts.find(l => l.id === layoutId)
    if (layout) {
      setCurrentLayout(layout)
      setIsEditing(false)
    }
  }
  
  // Save current layout
  const saveCurrentLayout = async () => {
    if (!currentLayout) return
    
    try {
      setIsSaving(true)
      
      await layoutManager.saveLayout(currentLayout)
      
      toast({
        title: t("dashboard.success.saved"),
        description: t("dashboard.success.saved_description")
      })
      
      // Refresh layouts
      const userLayouts = await layoutManager.getUserLayouts(userId)
      setLayouts(userLayouts)
      setIsEditing(false)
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
      const defaultLayout = layoutManager.getDefaultLayout(userId, userRole)
      const newLayout = await layoutManager.createLayout(userId, newLayoutName, defaultLayout.widgets)
      
      toast({
        title: t("dashboard.success.created"),
        description: t("dashboard.success.created_description")
      })
      
      // Refresh layouts and set current to new layout
      const userLayouts = await layoutManager.getUserLayouts(userId)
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
      
      await layoutManager.deleteLayout(currentLayout.id)
      
      toast({
        title: t("dashboard.success.deleted"),
        description: t("dashboard.success.deleted_description")
      })
      
      // Refresh layouts and set current to first available
      const userLayouts = await layoutManager.getUserLayouts(userId)
      setLayouts(userLayouts)
      setCurrentLayout(userLayouts[0])
      setIsDeleteDialogOpen(false)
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
      const widgetTypeDef = widgetRegistry.getWidget(widgetType)
      if (!widgetTypeDef) return
      
      // Create new widget
      const newWidget: WidgetConfig = {
        id: `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: widgetType,
        title: t(`dashboard.widgets.${widgetType}`),
        size: widgetTypeDef.defaultSize,
        position: layouts.length, // Add to end
        settings: { ...widgetTypeDef.defaultSettings }
      }
      
      // Add widget to layout
      const updatedLayout = await layoutManager.addWidget(currentLayout.id, newWidget)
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
      const updatedLayout = await layoutManager.removeWidget(currentLayout.id, widgetId)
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
  
  // Resize widget
  const resizeWidget = async (widgetId: string, size: any) => {
    if (!currentLayout) return
    
    try {
      const updatedLayout = await layoutManager.updateWidgetSize(currentLayout.id, widgetId, size)
      setCurrentLayout(updatedLayout)
    } catch (error) {
      logger.error("Failed to resize widget", { 
        module: "dashboard", 
        metadata: { error, layoutId: currentLayout.id, widgetId } 
      })
      toast({
        title: t("dashboard.error.updating_widget"),
        description: t("dashboard.error.updating_widget_description"),
        variant: "destructive"
      })
    }
  }
  
  // Move widget
  const moveWidget = async (widgetId: string, direction: "up" | "down") => {
    if (!currentLayout || !currentLayout.widgets) return
    
    const widgetIndex = currentLayout.widgets.findIndex(w => w.id === widgetId)
    if (widgetIndex === -1) return
    
    const newWidgets = [...currentLayout.widgets]
    
    if (direction === "up" && widgetIndex > 0) {
      // Swap with previous widget
      const temp = newWidgets[widgetIndex - 1]
      newWidgets[widgetIndex - 1] = newWidgets[widgetIndex]
      newWidgets[widgetIndex] = temp
      
      // Update positions
      newWidgets[widgetIndex - 1].position = widgetIndex - 1
      newWidgets[widgetIndex].position = widgetIndex
    } else if (direction === "down" && widgetIndex < newWidgets.length - 1) {
      // Swap with next widget
      const temp = newWidgets[widgetIndex + 1]
      newWidgets[widgetIndex + 1] = newWidgets[widgetIndex]
      newWidgets[widgetIndex] = temp
      
      // Update positions
      newWidgets[widgetIndex + 1].position = widgetIndex + 1
      newWidgets[widgetIndex].position = widgetIndex
    } else {
      return
    }
    
    setCurrentLayout({
      ...currentLayout,
      widgets: newWidgets
    })
  }
  
  // Refresh widget
  const refreshWidget = (widgetId: string) => {
    // In a real implementation, this would refresh the widget data
    toast({
      title: t("dashboard.success.widget_refreshed"),
      description: t("dashboard.success.widget_refreshed_description")
    })
  }
  
  // Toggle widget collapse
  const toggleWidgetCollapse = (widgetId: string) => {
    if (!currentLayout) return
    
    const updatedWidgets = currentLayout.widgets.map(widget => {
      if (widget.id === widgetId) {
        return {
          ...widget,
          isCollapsed: !widget.isCollapsed
        }
      }
      return widget
    })
    
    setCurrentLayout({
      ...currentLayout,
      widgets: updatedWidgets
    })
  }
  
  // Toggle widget expand
  const toggleWidgetExpand = (widgetId: string) => {
    if (!currentLayout) return
    
    const updatedWidgets = currentLayout.widgets.map(widget => {
      if (widget.id === widgetId) {
        return {
          ...widget,
          isExpanded: !widget.isExpanded
        }
      }
      return widget
    })
    
    setCurrentLayout({
      ...currentLayout,
      widgets: updatedWidgets
    })
  }
  
  // Update widget settings
  const updateWidgetSettings = async (widgetId: string, settings: any) => {
    if (!currentLayout) return
    
    try {
      const updatedLayout = await layoutManager.updateWidgetSettings(currentLayout.id, widgetId, settings)
      setCurrentLayout(updatedLayout)
    } catch (error) {
      logger.error("Failed to update widget settings", { 
        module: "dashboard", 
        metadata: { error, layoutId: currentLayout.id, widgetId } 
      })
      toast({
        title: t("dashboard.error.updating_widget"),
        description: t("dashboard.error.updating_widget_description"),
        variant: "destructive"
      })
    }
  }
  
  // Render loading state
  if (isLoading) {
    return (
      <LoadingState 
        title={t("dashboard.loading")}
        description={t("dashboard.loading_description")}
      />
    )
  }
  
  // Render error state
  if (isError) {
    return (
      <ErrorState 
        title={t("dashboard.error.title")}
        description={t("dashboard.error.description")}
        actionText={t("common.retry")}
        onAction={() => window.location.reload()}
      />
    )
  }
  
  // Render empty state
  if (!currentLayout) {
    return (
      <EmptyState 
        title={t("dashboard.empty.title")}
        description={t("dashboard.empty.description")}
        actionText={t("dashboard.create_dashboard")}
        onAction={() => setNewLayoutName("Default Dashboard")}
      />
    )
  }
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {t("dashboard.customizable")}
          </h1>
          <p className="text-muted-foreground">
            {t("dashboard.customizable_description")}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setIsEditing(false)}
                disabled={isSaving}
              >
                <X className="h-4 w-4 mr-1" />
                {t("common.cancel")}
              </Button>
              
              <Button 
                size="sm" 
                onClick={saveCurrentLayout}
                disabled={isSaving}
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Check className="h-4 w-4 mr-1" />
                )}
                {t("common.save")}
              </Button>
            </>
          ) : (
            <Button 
              size="sm" 
              onClick={() => setIsEditing(true)}
            >
              <Edit className="h-4 w-4 mr-1" />
              {t("dashboard.customize")}
            </Button>
          )}
        </div>
      </div>
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b">
        <div className="flex items-center gap-2">
          <LayoutGrid className="h-5 w-5 text-muted-foreground" />
          
          <Select
            value={currentLayout.id}
            onValueChange={handleLayoutChange}
            disabled={isEditing}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder={t("dashboard.select_layout")} />
            </SelectTrigger>
            <SelectContent>
              {layouts.map((layout) => (
                <SelectItem key={layout.id} value={layout.id}>
                  {layout.name}
                  {layout.isDefault && ` (${t("dashboard.default")})`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex items-center gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Plus className="h-4 w-4 mr-1" />
                {t("dashboard.new_layout")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("dashboard.create_new_layout")}</DialogTitle>
              </DialogHeader>
              
              <div className="py-4">
                <Label htmlFor="name">{t("dashboard.layout_name")}</Label>
                <Input
                  id="name"
                  value={newLayoutName}
                  onChange={(e) => setNewLayoutName(e.target.value)}
                  placeholder={t("dashboard.layout_name_placeholder")}
                  className="mt-2"
                />
              </div>
              
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">{t("common.cancel")}</Button>
                </DialogClose>
                <Button onClick={createNewLayout} disabled={isSaving}>
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4 mr-1" />
                  )}
                  {t("dashboard.create")}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                variant="outline" 
                size="sm"
                className="text-red-500 hover:text-red-600"
                disabled={currentLayout.isDefault}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                {t("dashboard.delete_layout")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("dashboard.confirm_delete")}</DialogTitle>
              </DialogHeader>
              
              <div className="py-4">
                <p>{t("dashboard.delete_confirmation", { name: currentLayout.name })}</p>
                <p className="text-sm text-muted-foreground mt-2">
                  {t("dashboard.delete_warning")}
                </p>
              </div>
              
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">{t("common.cancel")}</Button>
                </DialogClose>
                <Button 
                  variant="destructive" 
                  onClick={deleteCurrentLayout}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4 mr-1" />
                  )}
                  {t("dashboard.delete")}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      {isEditing && (
        <div className="flex justify-between items-center bg-muted/50 p-3 rounded-md">
          <div className="flex items-center">
            <Settings className="h-4 w-4 mr-2 text-muted-foreground" />
            <span className="text-sm font-medium">
              {t("dashboard.edit_mode")}
            </span>
          </div>
          
          <WidgetSelector 
            role={userRole}
            onAddWidget={addWidget}
          />
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {currentLayout.widgets.map((widget) => (
          <WidgetContainer
            key={widget.id}
            widget={widget}
            onRemove={removeWidget}
            onResize={resizeWidget}
            onMove={moveWidget}
            onRefresh={refreshWidget}
            onToggleCollapse={toggleWidgetCollapse}
            onToggleExpand={toggleWidgetExpand}
            onUpdateSettings={updateWidgetSettings}
            isEditing={isEditing}
          />
        ))}
        
        {currentLayout.widgets.length === 0 && (
          <div className="col-span-4">
            <EmptyState 
              title={t("dashboard.empty_widgets.title")}
              description={t("dashboard.empty_widgets.description")}
              actionText={t("dashboard.add_widget")}
              onAction={() => {}}
              icon={<LayoutGrid className="h-10 w-10" />}
            />
          </div>
        )}
      </div>
    </div>
  )
}
