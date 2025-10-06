import { WidgetType, WidgetSize, WidgetSettings } from "@/components/dashboard/widget-container"
import { logger } from "@/lib/logger"
import widgetRegistry from "@/lib/dashboard-widget-registry"

export interface DashboardWidget {
  id: string
  type: WidgetType
  title: string
  size: WidgetSize
  position: {
    x: number
    y: number
    w: number
    h: number
  }
  settings: WidgetSettings
  isCollapsed?: boolean
  isExpanded?: boolean
}

export interface DashboardLayout {
  id: string
  userId: string
  name: string
  isDefault: boolean
  createdAt: string
  updatedAt: string
  widgets: DashboardWidget[]
}

/**
 * Dashboard Layout Manager
 * 
 * Manages dashboard layouts, including creation, updating, and persistence.
 * Handles widget positioning, sizing, and settings.
 */
class DashboardLayoutManager {
  private static instance: DashboardLayoutManager
  private layouts: Map<string, DashboardLayout>
  private userLayouts: Map<string, string[]>
  
  private constructor() {
    this.layouts = new Map()
    this.userLayouts = new Map()
  }
  
  /**
   * Get singleton instance
   */
  public static getInstance(): DashboardLayoutManager {
    if (!DashboardLayoutManager.instance) {
      DashboardLayoutManager.instance = new DashboardLayoutManager()
    }
    return DashboardLayoutManager.instance
  }
  
  /**
   * Get default layout for a user based on their role
   */
  public getDefaultLayout(userId: string, role: string): DashboardLayout {
    const id = `default-${userId}-${Date.now()}`
    const widgets = this.getDefaultWidgetsForRole(role)
    
    return {
      id,
      userId,
      name: "Default Dashboard",
      isDefault: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      widgets
    }
  }
  
  /**
   * Get default widgets for a role
   */
  private getDefaultWidgetsForRole(role: string): DashboardWidget[] {
    const widgets: DashboardWidget[] = []
    const availableWidgets = widgetRegistry.getWidgetsForRole(role)
    
    // Create default widget layout based on role
    switch (role) {
      case "admin":
        // Admin gets analytics-focused dashboard
        this.addWidgetIfAvailable(widgets, availableWidgets, "revenue-stats", 0, 0, 2, 2)
        this.addWidgetIfAvailable(widgets, availableWidgets, "inventory-overview", 2, 0, 2, 2)
        this.addWidgetIfAvailable(widgets, availableWidgets, "user-stats", 0, 2, 1, 1)
        this.addWidgetIfAvailable(widgets, availableWidgets, "system-status", 1, 2, 1, 1)
        this.addWidgetIfAvailable(widgets, availableWidgets, "financial-summary", 2, 2, 2, 2)
        this.addWidgetIfAvailable(widgets, availableWidgets, "notifications", 0, 3, 2, 1)
        this.addWidgetIfAvailable(widgets, availableWidgets, "task-management", 2, 4, 2, 2)
        break
        
      case "pharmacist":
        // Pharmacist gets inventory and prescription focused dashboard
        this.addWidgetIfAvailable(widgets, availableWidgets, "inventory-overview", 0, 0, 2, 2)
        this.addWidgetIfAvailable(widgets, availableWidgets, "prescription-stats", 2, 0, 2, 2)
        this.addWidgetIfAvailable(widgets, availableWidgets, "quick-access", 0, 2, 1, 1)
        this.addWidgetIfAvailable(widgets, availableWidgets, "notifications", 1, 2, 1, 1)
        this.addWidgetIfAvailable(widgets, availableWidgets, "supplier-management", 2, 2, 2, 2)
        this.addWidgetIfAvailable(widgets, availableWidgets, "compliance-monitoring", 0, 3, 2, 2)
        this.addWidgetIfAvailable(widgets, availableWidgets, "task-management", 2, 4, 2, 1)
        break
        
      case "cashier":
        // Cashier gets customer and sales focused dashboard
        this.addWidgetIfAvailable(widgets, availableWidgets, "quick-access", 0, 0, 1, 1)
        this.addWidgetIfAvailable(widgets, availableWidgets, "customer-activity", 1, 0, 2, 2)
        this.addWidgetIfAvailable(widgets, availableWidgets, "revenue-stats", 3, 0, 1, 1)
        this.addWidgetIfAvailable(widgets, availableWidgets, "notifications", 0, 1, 1, 1)
        this.addWidgetIfAvailable(widgets, availableWidgets, "help-resources", 3, 1, 1, 1)
        this.addWidgetIfAvailable(widgets, availableWidgets, "task-management", 0, 2, 2, 1)
        break
        
      default:
        // Default layout for any other role
        this.addWidgetIfAvailable(widgets, availableWidgets, "quick-access", 0, 0, 1, 1)
        this.addWidgetIfAvailable(widgets, availableWidgets, "notifications", 1, 0, 1, 1)
        this.addWidgetIfAvailable(widgets, availableWidgets, "help-resources", 0, 1, 2, 1)
    }
    
    return widgets
  }
  
  /**
   * Helper to add a widget if it's available for the role
   */
  private addWidgetIfAvailable(
    widgets: DashboardWidget[],
    availableWidgets: any[],
    type: WidgetType,
    x: number,
    y: number,
    w: number,
    h: number
  ): void {
    const widgetDef = availableWidgets.find(widget => widget.type === type)
    
    if (widgetDef) {
      widgets.push({
        id: `widget-${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type,
        title: widgetDef.title,
        size: widgetDef.defaultSize,
        position: { x, y, w, h },
        settings: { ...widgetDef.defaultSettings },
        isCollapsed: false,
        isExpanded: false
      })
    }
  }
  
  /**
   * Get all layouts for a user
   */
  public async getUserLayouts(userId: string): Promise<DashboardLayout[]> {
    try {
      // In a real implementation, this would fetch from an API or database
      // For now, we'll return from memory or create a default
      
      const layoutIds = this.userLayouts.get(userId) || []
      const layouts = layoutIds
        .map(id => this.layouts.get(id))
        .filter(layout => layout !== undefined) as DashboardLayout[]
      
      return layouts
    } catch (error) {
      logger.error("Failed to get user layouts", { 
        module: "dashboard", 
        metadata: { error, userId } 
      })
      return []
    }
  }
  
  /**
   * Create a new layout
   */
  public async createLayout(userId: string, name: string, widgets: DashboardWidget[] = []): Promise<DashboardLayout> {
    try {
      const id = `layout-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      
      const layout: DashboardLayout = {
        id,
        userId,
        name,
        isDefault: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        widgets
      }
      
      // Save layout
      this.layouts.set(id, layout)
      
      // Add to user layouts
      const userLayoutIds = this.userLayouts.get(userId) || []
      userLayoutIds.push(id)
      this.userLayouts.set(userId, userLayoutIds)
      
      return layout
    } catch (error) {
      logger.error("Failed to create layout", { 
        module: "dashboard", 
        metadata: { error, userId, name } 
      })
      throw new Error("Failed to create layout")
    }
  }
  
  /**
   * Save an existing layout
   */
  public async saveLayout(layout: DashboardLayout): Promise<DashboardLayout> {
    try {
      // Update timestamp
      layout.updatedAt = new Date().toISOString()
      
      // Save layout
      this.layouts.set(layout.id, layout)
      
      return layout
    } catch (error) {
      logger.error("Failed to save layout", { 
        module: "dashboard", 
        metadata: { error, layoutId: layout.id } 
      })
      throw new Error("Failed to save layout")
    }
  }
  
  /**
   * Delete a layout
   */
  public async deleteLayout(layoutId: string): Promise<void> {
    try {
      const layout = this.layouts.get(layoutId)
      
      if (!layout) {
        throw new Error("Layout not found")
      }
      
      // Don't allow deleting default layouts
      if (layout.isDefault) {
        throw new Error("Cannot delete default layout")
      }
      
      // Remove from layouts
      this.layouts.delete(layoutId)
      
      // Remove from user layouts
      const userLayoutIds = this.userLayouts.get(layout.userId) || []
      const updatedUserLayoutIds = userLayoutIds.filter(id => id !== layoutId)
      this.userLayouts.set(layout.userId, updatedUserLayoutIds)
    } catch (error) {
      logger.error("Failed to delete layout", { 
        module: "dashboard", 
        metadata: { error, layoutId } 
      })
      throw new Error("Failed to delete layout")
    }
  }
  
  /**
   * Add a widget to a layout
   */
  public async addWidget(layoutId: string, widget: DashboardWidget): Promise<DashboardLayout> {
    try {
      const layout = this.layouts.get(layoutId)
      
      if (!layout) {
        throw new Error("Layout not found")
      }
      
      // Add widget to layout
      layout.widgets.push(widget)
      
      // Update timestamp
      layout.updatedAt = new Date().toISOString()
      
      // Save layout
      this.layouts.set(layoutId, layout)
      
      return layout
    } catch (error) {
      logger.error("Failed to add widget", { 
        module: "dashboard", 
        metadata: { error, layoutId, widgetType: widget.type } 
      })
      throw new Error("Failed to add widget")
    }
  }
  
  /**
   * Remove a widget from a layout
   */
  public async removeWidget(layoutId: string, widgetId: string): Promise<DashboardLayout> {
    try {
      const layout = this.layouts.get(layoutId)
      
      if (!layout) {
        throw new Error("Layout not found")
      }
      
      // Remove widget from layout
      layout.widgets = layout.widgets.filter(widget => widget.id !== widgetId)
      
      // Update timestamp
      layout.updatedAt = new Date().toISOString()
      
      // Save layout
      this.layouts.set(layoutId, layout)
      
      return layout
    } catch (error) {
      logger.error("Failed to remove widget", { 
        module: "dashboard", 
        metadata: { error, layoutId, widgetId } 
      })
      throw new Error("Failed to remove widget")
    }
  }
  
  /**
   * Update widget settings
   */
  public async updateWidgetSettings(
    layoutId: string, 
    widgetId: string, 
    settings: WidgetSettings
  ): Promise<DashboardLayout> {
    try {
      const layout = this.layouts.get(layoutId)
      
      if (!layout) {
        throw new Error("Layout not found")
      }
      
      // Update widget settings
      layout.widgets = layout.widgets.map(widget => {
        if (widget.id === widgetId) {
          return {
            ...widget,
            settings: {
              ...widget.settings,
              ...settings
            }
          }
        }
        return widget
      })
      
      // Update timestamp
      layout.updatedAt = new Date().toISOString()
      
      // Save layout
      this.layouts.set(layoutId, layout)
      
      return layout
    } catch (error) {
      logger.error("Failed to update widget settings", { 
        module: "dashboard", 
        metadata: { error, layoutId, widgetId } 
      })
      throw new Error("Failed to update widget settings")
    }
  }
  
  /**
   * Update widget position
   */
  public async updateWidgetPosition(
    layoutId: string, 
    widgetId: string, 
    position: { x: number; y: number; w: number; h: number }
  ): Promise<DashboardLayout> {
    try {
      const layout = this.layouts.get(layoutId)
      
      if (!layout) {
        throw new Error("Layout not found")
      }
      
      // Update widget position
      layout.widgets = layout.widgets.map(widget => {
        if (widget.id === widgetId) {
          return {
            ...widget,
            position
          }
        }
        return widget
      })
      
      // Update timestamp
      layout.updatedAt = new Date().toISOString()
      
      // Save layout
      this.layouts.set(layoutId, layout)
      
      return layout
    } catch (error) {
      logger.error("Failed to update widget position", { 
        module: "dashboard", 
        metadata: { error, layoutId, widgetId } 
      })
      throw new Error("Failed to update widget position")
    }
  }
  
  /**
   * Update widget size
   */
  public async updateWidgetSize(
    layoutId: string, 
    widgetId: string, 
    size: WidgetSize
  ): Promise<DashboardLayout> {
    try {
      const layout = this.layouts.get(layoutId)
      
      if (!layout) {
        throw new Error("Layout not found")
      }
      
      // Update widget size
      layout.widgets = layout.widgets.map(widget => {
        if (widget.id === widgetId) {
          return {
            ...widget,
            size
          }
        }
        return widget
      })
      
      // Update timestamp
      layout.updatedAt = new Date().toISOString()
      
      // Save layout
      this.layouts.set(layoutId, layout)
      
      return layout
    } catch (error) {
      logger.error("Failed to update widget size", { 
        module: "dashboard", 
        metadata: { error, layoutId, widgetId } 
      })
      throw new Error("Failed to update widget size")
    }
  }
  
  /**
   * Get available widget types
   */
  public getAvailableWidgetTypes(): any[] {
    return widgetRegistry.getAllWidgets()
  }
}

export const layoutManager = DashboardLayoutManager.getInstance()
export default layoutManager
