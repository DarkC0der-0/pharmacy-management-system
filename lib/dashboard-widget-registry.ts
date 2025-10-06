import { WidgetType, WidgetSize, WidgetSettings } from "@/components/dashboard/widget-container"

export interface WidgetDefinition {
  type: WidgetType
  title: string
  description: string
  icon: string
  availableSizes: WidgetSize[]
  defaultSize: WidgetSize
  defaultSettings: WidgetSettings
  roles: string[]
  category: "analytics" | "operations" | "inventory" | "finance" | "customers" | "prescriptions" | "system" | "other"
  priority: number
}

/**
 * Dashboard Widget Registry
 * 
 * Central registry for all available dashboard widgets in the system.
 * Used for widget selection, configuration, and role-based filtering.
 */
class DashboardWidgetRegistry {
  private static instance: DashboardWidgetRegistry
  private widgets: Map<WidgetType, WidgetDefinition>
  
  private constructor() {
    this.widgets = new Map()
    this.registerDefaultWidgets()
  }
  
  /**
   * Get singleton instance
   */
  public static getInstance(): DashboardWidgetRegistry {
    if (!DashboardWidgetRegistry.instance) {
      DashboardWidgetRegistry.instance = new DashboardWidgetRegistry()
    }
    return DashboardWidgetRegistry.instance
  }
  
  /**
   * Register a new widget definition
   */
  public registerWidget(definition: WidgetDefinition): void {
    this.widgets.set(definition.type, definition)
  }
  
  /**
   * Get widget definition by type
   */
  public getWidget(type: WidgetType): WidgetDefinition | undefined {
    return this.widgets.get(type)
  }
  
  /**
   * Get all registered widgets
   */
  public getAllWidgets(): WidgetDefinition[] {
    return Array.from(this.widgets.values())
  }
  
  /**
   * Get widgets available for a specific role
   */
  public getWidgetsForRole(role: string): WidgetDefinition[] {
    return Array.from(this.widgets.values())
      .filter(widget => widget.roles.includes(role) || widget.roles.includes("all"))
      .sort((a, b) => a.priority - b.priority)
  }
  
  /**
   * Get widgets by category
   */
  public getWidgetsByCategory(category: string): WidgetDefinition[] {
    return Array.from(this.widgets.values())
      .filter(widget => widget.category === category)
      .sort((a, b) => a.priority - b.priority)
  }
  
  /**
   * Register all default widgets
   */
  private registerDefaultWidgets(): void {
    // Quick Access Widget
    this.registerWidget({
      type: "quick-access",
      title: "Quick Access",
      description: "Quick access to common actions and features",
      icon: "lightning-bolt",
      availableSizes: ["small", "medium"],
      defaultSize: "medium",
      defaultSettings: {
        showRecentItems: true,
        showFavorites: true,
        maxItems: 6
      },
      roles: ["all"],
      category: "system",
      priority: 10
    })
    
    // System Status Widget
    this.registerWidget({
      type: "system-status",
      title: "System Status",
      description: "Overview of system health and status",
      icon: "activity",
      availableSizes: ["small", "medium"],
      defaultSize: "small",
      defaultSettings: {
        showUptime: true,
        showErrors: true,
        showWarnings: true,
        refreshInterval: 60
      },
      roles: ["admin"],
      category: "system",
      priority: 20
    })
    
    // Notifications Widget
    this.registerWidget({
      type: "notifications",
      title: "Notifications",
      description: "Recent system notifications and alerts",
      icon: "bell",
      availableSizes: ["small", "medium", "large"],
      defaultSize: "medium",
      defaultSettings: {
        showUnreadOnly: false,
        maxItems: 5,
        categories: ["all"]
      },
      roles: ["all"],
      category: "system",
      priority: 15
    })
    
    // Help Resources Widget
    this.registerWidget({
      type: "help-resources",
      title: "Help Resources",
      description: "Quick access to help and documentation",
      icon: "help-circle",
      availableSizes: ["small", "medium"],
      defaultSize: "small",
      defaultSettings: {
        showTutorials: true,
        showFAQ: true,
        showSupport: true
      },
      roles: ["all"],
      category: "system",
      priority: 30
    })
    
    // Revenue Stats Widget
    this.registerWidget({
      type: "revenue-stats",
      title: "Revenue Statistics",
      description: "Overview of revenue metrics and trends",
      icon: "bar-chart",
      availableSizes: ["medium", "large"],
      defaultSize: "medium",
      defaultSettings: {
        period: "weekly",
        showChart: true,
        showComparison: true
      },
      roles: ["admin", "pharmacist"],
      category: "analytics",
      priority: 5
    })
    
    // User Stats Widget
    this.registerWidget({
      type: "user-stats",
      title: "User Statistics",
      description: "Overview of user activity and metrics",
      icon: "users",
      availableSizes: ["small", "medium"],
      defaultSize: "small",
      defaultSettings: {
        showActiveUsers: true,
        showNewUsers: true,
        period: "weekly"
      },
      roles: ["admin"],
      category: "analytics",
      priority: 25
    })
    
    // Inventory Overview Widget
    this.registerWidget({
      type: "inventory-overview",
      title: "Inventory Overview",
      description: "Summary of inventory status and alerts",
      icon: "package",
      availableSizes: ["medium", "large"],
      defaultSize: "medium",
      defaultSettings: {
        showLowStock: true,
        showExpiringItems: true,
        showTopCategories: true,
        maxItems: 5
      },
      roles: ["admin", "pharmacist"],
      category: "inventory",
      priority: 5
    })
    
    // Prescription Stats Widget
    this.registerWidget({
      type: "prescription-stats",
      title: "Prescription Statistics",
      description: "Overview of prescription metrics and trends",
      icon: "clipboard",
      availableSizes: ["medium", "large"],
      defaultSize: "medium",
      defaultSettings: {
        period: "weekly",
        showChart: true,
        showCategories: true
      },
      roles: ["admin", "pharmacist"],
      category: "prescriptions",
      priority: 10
    })
    
    // Customer Activity Widget
    this.registerWidget({
      type: "customer-activity",
      title: "Customer Activity",
      description: "Recent customer interactions and metrics",
      icon: "users",
      availableSizes: ["medium", "large"],
      defaultSize: "medium",
      defaultSettings: {
        showRecentCustomers: true,
        showTopCustomers: true,
        maxItems: 5
      },
      roles: ["admin", "pharmacist", "cashier"],
      category: "customers",
      priority: 15
    })
    
    // Task Management Widget
    this.registerWidget({
      type: "task-management",
      title: "Task Management",
      description: "Overview of tasks and to-dos",
      icon: "check-square",
      availableSizes: ["medium", "large"],
      defaultSize: "medium",
      defaultSettings: {
        showMyTasks: true,
        showTeamTasks: true,
        showCompleted: false,
        maxItems: 5
      },
      roles: ["all"],
      category: "operations",
      priority: 10
    })
    
    // Compliance Monitoring Widget
    this.registerWidget({
      type: "compliance-monitoring",
      title: "Compliance Monitoring",
      description: "Overview of regulatory compliance status",
      icon: "shield",
      availableSizes: ["medium", "large"],
      defaultSize: "medium",
      defaultSettings: {
        showExpirations: true,
        showAudits: true,
        showAlerts: true
      },
      roles: ["admin", "pharmacist"],
      category: "operations",
      priority: 20
    })
    
    // Supplier Management Widget
    this.registerWidget({
      type: "supplier-management",
      title: "Supplier Management",
      description: "Overview of suppliers and orders",
      icon: "truck",
      availableSizes: ["medium", "large"],
      defaultSize: "medium",
      defaultSettings: {
        showPerformance: true,
        showContacts: true,
        showOrders: true
      },
      roles: ["admin", "pharmacist"],
      category: "inventory",
      priority: 15
    })
    
    // Financial Summary Widget
    this.registerWidget({
      type: "financial-summary",
      title: "Financial Summary",
      description: "Overview of financial metrics and trends",
      icon: "dollar-sign",
      availableSizes: ["medium", "large", "full"],
      defaultSize: "large",
      defaultSettings: {
        showChart: true,
        showTransactions: true,
        period: "monthly"
      },
      roles: ["admin"],
      category: "finance",
      priority: 5
    })
  }
}

export const widgetRegistry = DashboardWidgetRegistry.getInstance()
export default widgetRegistry
