"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/language-context"
import { useRouter } from "next/navigation"
import { 
  ShoppingCart, 
  FileText, 
  Package, 
  Users, 
  CreditCard, 
  BarChart, 
  Settings, 
  Pill,
  Calendar,
  Search,
  Plus,
  Clipboard,
  UserPlus,
  Receipt,
  Truck,
  AlertTriangle
} from "lucide-react"

interface QuickAccessItem {
  id: string
  label: string
  icon: React.ReactNode
  path: string
  color: string
  description: string
}

interface QuickAccessProps {
  settings: {
    items: string[]
    columns: number
    showLabels: boolean
    showDescriptions: boolean
  }
}

export default function QuickAccess({ settings }: QuickAccessProps) {
  const { t } = useLanguage()
  const router = useRouter()
  
  // Define all possible quick access items
  const allItems: Record<string, QuickAccessItem> = {
    pos: {
      id: 'pos',
      label: t("quickAccess.pos"),
      icon: <ShoppingCart className="h-5 w-5" />,
      path: '/pos',
      color: 'bg-blue-100 text-blue-600',
      description: t("quickAccess.pos_desc")
    },
    prescriptions: {
      id: 'prescriptions',
      label: t("quickAccess.prescriptions"),
      icon: <FileText className="h-5 w-5" />,
      path: '/prescriptions',
      color: 'bg-purple-100 text-purple-600',
      description: t("quickAccess.prescriptions_desc")
    },
    inventory: {
      id: 'inventory',
      label: t("quickAccess.inventory"),
      icon: <Package className="h-5 w-5" />,
      path: '/inventory',
      color: 'bg-amber-100 text-amber-600',
      description: t("quickAccess.inventory_desc")
    },
    customers: {
      id: 'customers',
      label: t("quickAccess.customers"),
      icon: <Users className="h-5 w-5" />,
      path: '/customers',
      color: 'bg-green-100 text-green-600',
      description: t("quickAccess.customers_desc")
    },
    payments: {
      id: 'payments',
      label: t("quickAccess.payments"),
      icon: <CreditCard className="h-5 w-5" />,
      path: '/payments',
      color: 'bg-indigo-100 text-indigo-600',
      description: t("quickAccess.payments_desc")
    },
    reports: {
      id: 'reports',
      label: t("quickAccess.reports"),
      icon: <BarChart className="h-5 w-5" />,
      path: '/reports',
      color: 'bg-cyan-100 text-cyan-600',
      description: t("quickAccess.reports_desc")
    },
    settings: {
      id: 'settings',
      label: t("quickAccess.settings"),
      icon: <Settings className="h-5 w-5" />,
      path: '/settings',
      color: 'bg-gray-100 text-gray-600',
      description: t("quickAccess.settings_desc")
    },
    products: {
      id: 'products',
      label: t("quickAccess.products"),
      icon: <Pill className="h-5 w-5" />,
      path: '/inventory/products',
      color: 'bg-rose-100 text-rose-600',
      description: t("quickAccess.products_desc")
    },
    calendar: {
      id: 'calendar',
      label: t("quickAccess.calendar"),
      icon: <Calendar className="h-5 w-5" />,
      path: '/calendar',
      color: 'bg-orange-100 text-orange-600',
      description: t("quickAccess.calendar_desc")
    },
    search: {
      id: 'search',
      label: t("quickAccess.search"),
      icon: <Search className="h-5 w-5" />,
      path: '/search',
      color: 'bg-slate-100 text-slate-600',
      description: t("quickAccess.search_desc")
    },
    newPrescription: {
      id: 'newPrescription',
      label: t("quickAccess.new_prescription"),
      icon: <Plus className="h-5 w-5" />,
      path: '/prescriptions/new',
      color: 'bg-violet-100 text-violet-600',
      description: t("quickAccess.new_prescription_desc")
    },
    orders: {
      id: 'orders',
      label: t("quickAccess.orders"),
      icon: <Clipboard className="h-5 w-5" />,
      path: '/purchases/orders',
      color: 'bg-teal-100 text-teal-600',
      description: t("quickAccess.orders_desc")
    },
    newCustomer: {
      id: 'newCustomer',
      label: t("quickAccess.new_customer"),
      icon: <UserPlus className="h-5 w-5" />,
      path: '/customers/new',
      color: 'bg-emerald-100 text-emerald-600',
      description: t("quickAccess.new_customer_desc")
    },
    invoices: {
      id: 'invoices',
      label: t("quickAccess.invoices"),
      icon: <Receipt className="h-5 w-5" />,
      path: '/invoices',
      color: 'bg-pink-100 text-pink-600',
      description: t("quickAccess.invoices_desc")
    },
    suppliers: {
      id: 'suppliers',
      label: t("quickAccess.suppliers"),
      icon: <Truck className="h-5 w-5" />,
      path: '/purchases/suppliers',
      color: 'bg-lime-100 text-lime-600',
      description: t("quickAccess.suppliers_desc")
    },
    expirations: {
      id: 'expirations',
      label: t("quickAccess.expirations"),
      icon: <AlertTriangle className="h-5 w-5" />,
      path: '/inventory/expirations',
      color: 'bg-red-100 text-red-600',
      description: t("quickAccess.expirations_desc")
    }
  }
  
  // Filter items based on settings
  const displayItems = settings.items && settings.items.length > 0
    ? settings.items.filter(id => allItems[id]).map(id => allItems[id])
    : Object.values(allItems).slice(0, 8) // Default to first 8 items if not specified
  
  // Determine grid columns based on settings
  const gridCols = settings.columns || 4
  const gridClass = `grid grid-cols-${gridCols} gap-3`
  
  const handleItemClick = (path: string) => {
    router.push(path)
  }
  
  return (
    <div className={gridClass}>
      {displayItems.map((item) => (
        <Button
          key={item.id}
          variant="ghost"
          className={`flex flex-col items-center justify-center p-3 h-auto ${item.color} hover:opacity-90 transition-opacity`}
          onClick={() => handleItemClick(item.path)}
        >
          <div className="flex flex-col items-center space-y-2">
            {item.icon}
            {settings.showLabels && (
              <span className="text-xs font-medium mt-1">{item.label}</span>
            )}
          </div>
          
          {settings.showDescriptions && (
            <p className="text-xs text-muted-foreground mt-1 text-center">
              {item.description}
            </p>
          )}
        </Button>
      ))}
    </div>
  )
}
