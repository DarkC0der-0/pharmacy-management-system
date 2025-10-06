"use client"

import React, { useState } from "react"
import { useLanguage } from "@/context/language-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  MoreHorizontal, 
  Maximize2, 
  Minimize2, 
  X, 
  Settings, 
  MoveVertical,
  RefreshCw
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

// Import widget components
import QuickAccess from "./widgets/quick-access"
import SystemStatus from "./widgets/system-status"
import Notifications from "./widgets/notifications"
import HelpResources from "./widgets/help-resources"
import RevenueStats from "./widgets/revenue-stats"
import UserStats from "./widgets/user-stats"
import InventoryOverview from "./widgets/inventory-overview"
import PrescriptionStats from "./widgets/prescription-stats"
import CustomerActivity from "./widgets/customer-activity"
import TaskManagement from "./widgets/task-management"
import ComplianceMonitoring from "./widgets/compliance-monitoring"
import SupplierManagement from "./widgets/supplier-management"
import FinancialSummary from "./widgets/financial-summary"
import MedicationAdherence from "./widgets/medication-adherence"

export type WidgetType = 
  | "quick-access" 
  | "system-status" 
  | "notifications" 
  | "help-resources"
  | "revenue-stats"
  | "user-stats"
  | "inventory-overview"
  | "prescription-stats"
  | "customer-activity"
  | "task-management"
  | "compliance-monitoring"
  | "supplier-management"
  | "financial-summary"
  | "medication-adherence"

export type WidgetSize = "small" | "medium" | "large" | "full"

// Widget-specific settings interfaces
export interface QuickAccessSettings {
  items: string[]
  columns: number
  showLabels: boolean
  showDescriptions: boolean
}

export interface SystemStatusSettings {
  showDetails: boolean
  showMetrics: boolean
  refreshInterval: number
}

export interface NotificationsSettings {
  showUnread: boolean
  limit: number
  categories?: string[]
}

export interface HelpResourcesSettings {
  showSearch: boolean
  categories: string[]
  contactInfo: boolean
}

export interface RevenueStatsSettings {
  showChart: boolean
  showTransactions: boolean
  period: "daily" | "weekly" | "monthly" | "quarterly" | "yearly"
}

export interface UserStatsSettings {
  showChart: boolean
  showActiveUsers: boolean
  showRoleDistribution: boolean
}

export interface InventoryOverviewSettings {
  showChart: boolean
  showCategories: boolean
  showLowStock: boolean
}

export interface PrescriptionStatsSettings {
  showChart: boolean
  showStatuses: boolean
  period: "daily" | "weekly" | "monthly"
}

export interface CustomerActivitySettings {
  showChart: boolean
  showRecentCustomers: boolean
  period: "daily" | "weekly" | "monthly"
}

export interface TaskManagementSettings {
  showCompleted: boolean
  showAssigned: boolean
  limit: number
}

export interface ComplianceMonitoringSettings {
  showDetails: boolean
  showUpcoming: boolean
  period: "weekly" | "monthly" | "quarterly"
}

export interface SupplierManagementSettings {
  showPerformance: boolean
  showContacts: boolean
  showOrders: boolean
}

export interface FinancialSummarySettings {
  showChart: boolean
  showTransactions: boolean
  period: "daily" | "weekly" | "monthly" | "quarterly" | "yearly"
}

export interface MedicationAdherenceSettings {
  showPatientDetails: boolean
  showTrends: boolean
  showInterventions: boolean
  period: "weekly" | "monthly" | "quarterly"
  limit?: number
}

// Generic widget settings type
export type WidgetSettings =
  | QuickAccessSettings
  | SystemStatusSettings
  | NotificationsSettings
  | HelpResourcesSettings
  | RevenueStatsSettings
  | UserStatsSettings
  | InventoryOverviewSettings
  | PrescriptionStatsSettings
  | CustomerActivitySettings
  | TaskManagementSettings
  | ComplianceMonitoringSettings
  | SupplierManagementSettings
  | FinancialSummarySettings
  | MedicationAdherenceSettings
  | Record<string, any> // Fallback for unknown widget types

export interface WidgetConfig {
  id: string
  type: WidgetType
  title: string
  size: WidgetSize
  settings: WidgetSettings
  position: number
  isCollapsed?: boolean
  isExpanded?: boolean
}

interface WidgetContainerProps {
  widget: WidgetConfig
  onRemove: (id: string) => void
  onResize: (id: string, size: WidgetSize) => void
  onMove: (id: string, direction: "up" | "down") => void
  onRefresh: (id: string) => void
  onToggleCollapse: (id: string) => void
  onToggleExpand: (id: string) => void
  onUpdateSettings: (id: string, settings: WidgetSettings) => void
  isEditing: boolean
  className?: string
}

export default function WidgetContainer({
  widget,
  onRemove,
  onResize,
  onMove,
  onRefresh,
  onToggleCollapse,
  onToggleExpand,
  onUpdateSettings,
  isEditing,
  className
}: WidgetContainerProps) {
  const { t } = useLanguage()
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  
  // Map widget type to component
  const renderWidget = () => {
    switch (widget.type) {
      case "quick-access":
        return <QuickAccess settings={widget.settings as QuickAccessSettings} />
      case "system-status":
        return <SystemStatus settings={widget.settings as SystemStatusSettings} />
      case "notifications":
        return <Notifications settings={widget.settings as NotificationsSettings} />
      case "help-resources":
        return <HelpResources settings={widget.settings as HelpResourcesSettings} />
      case "revenue-stats":
        return <RevenueStats settings={widget.settings as RevenueStatsSettings} />
      case "user-stats":
        return <UserStats settings={widget.settings as UserStatsSettings} />
      case "inventory-overview":
        return <InventoryOverview settings={widget.settings as InventoryOverviewSettings} />
      case "prescription-stats":
        return <PrescriptionStats settings={widget.settings as PrescriptionStatsSettings} />
      case "customer-activity":
        return <CustomerActivity settings={widget.settings as CustomerActivitySettings} />
      case "task-management":
        return <TaskManagement settings={widget.settings as TaskManagementSettings} />
      case "compliance-monitoring":
        return <ComplianceMonitoring settings={widget.settings as ComplianceMonitoringSettings} />
      case "supplier-management":
        return <SupplierManagement settings={widget.settings as SupplierManagementSettings} />
      case "financial-summary":
        return <FinancialSummary settings={widget.settings as FinancialSummarySettings} />
      case "medication-adherence":
        return <MedicationAdherence settings={widget.settings as MedicationAdherenceSettings} />
      default:
        return <div className="p-4 text-muted-foreground">{t("dashboard.unknown_widget")}</div>
    }
  }
  
  // Get size class based on widget size
  const getSizeClass = () => {
    switch (widget.size) {
      case "small":
        return "col-span-1"
      case "medium":
        return "col-span-2"
      case "large":
        return "col-span-3"
      case "full":
        return "col-span-4"
      default:
        return "col-span-2"
    }
  }
  
  // Handle widget settings update
  const handleSettingsUpdate = (newSettings: WidgetSettings) => {
    onUpdateSettings(widget.id, {
      ...widget.settings,
      ...newSettings
    })
  }
  
  // Render settings panel based on widget type
  const renderSettingsPanel = () => {
    // This would be expanded with specific settings for each widget type
    // For now, we'll just show a placeholder
    return (
      <div className="p-4 space-y-4">
        <h4 className="font-medium">{t("dashboard.widget_settings")}</h4>
        <p className="text-sm text-muted-foreground">
          {t("dashboard.settings_coming_soon")}
        </p>
        <div className="flex justify-end">
          <Button 
            size="sm" 
            onClick={() => setIsSettingsOpen(false)}
          >
            {t("common.close")}
          </Button>
        </div>
      </div>
    )
  }
  
  return (
    <Card className={cn(
      getSizeClass(),
      "transition-all duration-200",
      widget.isExpanded ? "col-span-4 row-span-2" : "",
      className
    )}>
      <CardHeader className="p-3 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base font-medium">
          {t(`dashboard.widgets.${widget.type}`)}
        </CardTitle>
        
        <div className="flex items-center gap-1">
          {isEditing && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => onMove(widget.id, "up")}
                title={t("dashboard.move_up")}
              >
                <MoveVertical className="h-4 w-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => onRefresh(widget.id)}
                title={t("dashboard.refresh")}
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </>
          )}
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onToggleCollapse(widget.id)}>
                {widget.isCollapsed ? t("dashboard.expand") : t("dashboard.collapse")}
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={() => onToggleExpand(widget.id)}>
                {widget.isExpanded ? t("dashboard.minimize") : t("dashboard.maximize")}
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={() => setIsSettingsOpen(true)}>
                {t("dashboard.settings")}
              </DropdownMenuItem>
              
              {isEditing && (
                <>
                  <DropdownMenuSeparator />
                  
                  <DropdownMenuItem 
                    disabled={widget.size === "small"}
                    onClick={() => onResize(widget.id, "small")}
                  >
                    {t("dashboard.size_small")}
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem 
                    disabled={widget.size === "medium"}
                    onClick={() => onResize(widget.id, "medium")}
                  >
                    {t("dashboard.size_medium")}
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem 
                    disabled={widget.size === "large"}
                    onClick={() => onResize(widget.id, "large")}
                  >
                    {t("dashboard.size_large")}
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem 
                    disabled={widget.size === "full"}
                    onClick={() => onResize(widget.id, "full")}
                  >
                    {t("dashboard.size_full")}
                  </DropdownMenuItem>
                  
                  <DropdownMenuSeparator />
                  
                  <DropdownMenuItem 
                    className="text-red-500 focus:text-red-500"
                    onClick={() => onRemove(widget.id)}
                  >
                    {t("dashboard.remove")}
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          
          {widget.isExpanded ? (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onToggleExpand(widget.id)}
            >
              <Minimize2 className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onToggleExpand(widget.id)}
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          )}
          
          {isEditing && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-red-500 hover:text-red-600"
              onClick={() => onRemove(widget.id)}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className={cn(
        "p-4 pt-0",
        widget.isCollapsed ? "hidden" : "",
        isSettingsOpen ? "hidden" : ""
      )}>
        {renderWidget()}
      </CardContent>
      
      {isSettingsOpen && (
        <CardContent className="p-4 pt-0">
          {renderSettingsPanel()}
        </CardContent>
      )}
    </Card>
  )
}
