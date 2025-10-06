"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/language-context"
import { 
  ShoppingCart, 
  UserPlus, 
  Receipt, 
  Search, 
  CreditCard, 
  Package, 
  FileText,
  BarChart
} from "lucide-react"

interface PosShortcutsProps {
  widgetId: string
  settings: {
    columns?: number
  }
  onSettingsChange?: (settings: any) => void
  isEditing?: boolean
}

export default function PosShortcuts({
  widgetId,
  settings,
  onSettingsChange,
  isEditing = false,
}: PosShortcutsProps) {
  const { t } = useLanguage()
  const columns = settings?.columns || 2
  
  const shortcuts = [
    {
      id: "new-sale",
      label: t("dashboard.widgets.newSale"),
      icon: <ShoppingCart className="h-4 w-4 mr-2" />,
      action: () => console.log("New sale"),
    },
    {
      id: "new-customer",
      label: t("dashboard.widgets.newCustomer"),
      icon: <UserPlus className="h-4 w-4 mr-2" />,
      action: () => console.log("New customer"),
    },
    {
      id: "view-receipts",
      label: t("dashboard.widgets.viewReceipts"),
      icon: <Receipt className="h-4 w-4 mr-2" />,
      action: () => console.log("View receipts"),
    },
    {
      id: "product-lookup",
      label: t("dashboard.widgets.productLookup"),
      icon: <Search className="h-4 w-4 mr-2" />,
      action: () => console.log("Product lookup"),
    },
    {
      id: "process-payment",
      label: t("dashboard.widgets.processPayment"),
      icon: <CreditCard className="h-4 w-4 mr-2" />,
      action: () => console.log("Process payment"),
    },
    {
      id: "inventory-check",
      label: t("dashboard.widgets.inventoryCheck"),
      icon: <Package className="h-4 w-4 mr-2" />,
      action: () => console.log("Inventory check"),
    },
    {
      id: "daily-report",
      label: t("dashboard.widgets.dailyReport"),
      icon: <FileText className="h-4 w-4 mr-2" />,
      action: () => console.log("Daily report"),
    },
    {
      id: "sales-summary",
      label: t("dashboard.widgets.salesSummary"),
      icon: <BarChart className="h-4 w-4 mr-2" />,
      action: () => console.log("Sales summary"),
    },
  ]

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle>{t("dashboard.widgets.posShortcuts")}</CardTitle>
      </CardHeader>
      <CardContent>
        <div 
          className="grid gap-2" 
          style={{ 
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` 
          }}
        >
          {shortcuts.map((shortcut) => (
            <Button 
              key={shortcut.id} 
              variant="outline" 
              className="justify-start"
              onClick={shortcut.action}
            >
              {shortcut.icon}
              {shortcut.label}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
