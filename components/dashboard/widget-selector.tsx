"use client"

import React, { useState, useEffect } from "react"
import { useLanguage } from "@/context/language-context"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Plus, 
  Search, 
  LayoutGrid, 
  Activity, 
  Package, 
  DollarSign, 
  Users, 
  ClipboardList, 
  Settings,
  Info
} from "lucide-react"
import { cn } from "@/lib/utils"
import widgetRegistry, { WidgetDefinition } from "@/lib/dashboard-widget-registry"

// Import icon components
import * as LucideIcons from "lucide-react"

interface WidgetSelectorProps {
  role: string
  onAddWidget: (widgetType: string) => void
  trigger?: React.ReactNode
}

export default function WidgetSelector({ role, onAddWidget, trigger }: WidgetSelectorProps) {
  const { t } = useLanguage()
  const [searchQuery, setSearchQuery] = useState("")
  const [widgets, setWidgets] = useState<WidgetDefinition[]>([])
  const [filteredWidgets, setFilteredWidgets] = useState<WidgetDefinition[]>([])
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [isOpen, setIsOpen] = useState(false)
  
  // Get available widgets for user role
  useEffect(() => {
    const availableWidgets = widgetRegistry.getWidgetsForRole(role)
    setWidgets(availableWidgets)
    setFilteredWidgets(availableWidgets)
  }, [role])
  
  // Filter widgets based on search query and category
  useEffect(() => {
    let filtered = widgets
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(widget => 
        widget.title.toLowerCase().includes(query) || 
        widget.description.toLowerCase().includes(query) ||
        t(`dashboard.widgets.${widget.type}`).toLowerCase().includes(query)
      )
    }
    
    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter(widget => widget.category === selectedCategory)
    }
    
    setFilteredWidgets(filtered)
  }, [searchQuery, selectedCategory, widgets, t])
  
  // Handle widget selection
  const handleSelectWidget = (widgetType: string) => {
    onAddWidget(widgetType)
    setIsOpen(false)
  }
  
  // Get icon component by name
  const getIconComponent = (iconName: string) => {
    const Icon = (LucideIcons as any)[iconName] || LucideIcons.HelpCircle
    return <Icon className="h-5 w-5" />
  }
  
  // Get category icon
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "analytics":
        return <Activity className="h-4 w-4 mr-2" />
      case "operations":
        return <LayoutGrid className="h-4 w-4 mr-2" />
      case "inventory":
        return <Package className="h-4 w-4 mr-2" />
      case "finance":
        return <DollarSign className="h-4 w-4 mr-2" />
      case "customers":
        return <Users className="h-4 w-4 mr-2" />
      case "prescriptions":
        return <ClipboardList className="h-4 w-4 mr-2" />
      case "system":
        return <Settings className="h-4 w-4 mr-2" />
      default:
        return <Info className="h-4 w-4 mr-2" />
    }
  }
  
  // Get size badge color
  const getSizeBadgeColor = (size: string) => {
    switch (size) {
      case "small":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "medium":
        return "bg-green-100 text-green-800 border-green-200"
      case "large":
        return "bg-amber-100 text-amber-800 border-amber-200"
      case "full":
        return "bg-purple-100 text-purple-800 border-purple-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }
  
  // Define categories
  const categories = [
    { id: "all", label: "All Categories" },
    { id: "analytics", label: "Analytics" },
    { id: "operations", label: "Operations" },
    { id: "inventory", label: "Inventory" },
    { id: "finance", label: "Finance" },
    { id: "customers", label: "Customers" },
    { id: "prescriptions", label: "Prescriptions" },
    { id: "system", label: "System" },
    { id: "other", label: "Other" }
  ]
  
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button size="sm" className="gap-1">
            <Plus className="h-4 w-4" />
            {t("dashboard.add_widget")}
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{t("dashboard.select_widget")}</DialogTitle>
        </DialogHeader>
        
        <div className="relative mb-4">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("dashboard.search_widgets")}
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <Tabs defaultValue="all" value={selectedCategory} onValueChange={setSelectedCategory}>
          <ScrollArea className="w-full" orientation="horizontal">
            <TabsList className="w-full justify-start">
              {categories.map((category) => (
                <TabsTrigger 
                  key={category.id} 
                  value={category.id}
                  className="flex items-center"
                >
                  {category.id !== "all" && getCategoryIcon(category.id)}
                  {t(`dashboard.categories.${category.id}`)}
                </TabsTrigger>
              ))}
            </TabsList>
          </ScrollArea>
          
          {categories.map((category) => (
            <TabsContent key={category.id} value={category.id} className="mt-4">
              <ScrollArea className="h-[400px] pr-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredWidgets.length === 0 ? (
                    <div className="col-span-2 flex flex-col items-center justify-center py-8 text-center">
                      <Search className="h-10 w-10 text-muted-foreground mb-2" />
                      <h3 className="font-medium">{t("dashboard.no_widgets_found")}</h3>
                      <p className="text-sm text-muted-foreground">
                        {t("dashboard.try_different_search")}
                      </p>
                    </div>
                  ) : (
                    filteredWidgets.map((widget) => (
                      <div
                        key={widget.type}
                        className="border rounded-lg p-4 hover:border-primary cursor-pointer transition-colors"
                        onClick={() => handleSelectWidget(widget.type)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center">
                            <div className="mr-3 p-2 bg-primary/10 rounded-md text-primary">
                              {getIconComponent(widget.icon)}
                            </div>
                            <div>
                              <h3 className="font-medium">
                                {t(`dashboard.widgets.${widget.type}`)}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {widget.description}
                              </p>
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <div className="mt-3 flex flex-wrap gap-2">
                          {widget.availableSizes.map((size) => (
                            <Badge 
                              key={size} 
                              variant="outline"
                              className={cn("text-xs", getSizeBadgeColor(size))}
                            >
                              {t(`dashboard.sizes.${size}`)}
                            </Badge>
                          ))}
                          
                          <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-200 text-xs">
                            {t(`dashboard.categories.${widget.category}`)}
                          </Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          ))}
        </Tabs>
        
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{t("common.cancel")}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
