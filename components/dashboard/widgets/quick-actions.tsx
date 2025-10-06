"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/language-context"
import { 
  Plus, 
  FileText, 
  UserPlus, 
  BarChart4, 
  Pill, 
  AlertTriangle, 
  UserCheck, 
  Phone, 
  ShoppingCart, 
  Search, 
  Receipt, 
  CreditCard 
} from "lucide-react"
import { useRouter } from "next/navigation"

interface QuickActionsProps {
  settings: {
    actions: string[]
  }
}

export default function QuickActions({ settings }: QuickActionsProps) {
  const { t } = useLanguage()
  const router = useRouter()
  
  // Define all possible actions
  const allActions = {
    'add-product': {
      label: t("actions.add_product"),
      icon: <Plus className="h-4 w-4 mr-2" />,
      onClick: () => router.push('/inventory/products/new')
    },
    'new-prescription': {
      label: t("actions.new_prescription"),
      icon: <FileText className="h-4 w-4 mr-2" />,
      onClick: () => router.push('/prescriptions/new')
    },
    'add-customer': {
      label: t("actions.add_customer"),
      icon: <UserPlus className="h-4 w-4 mr-2" />,
      onClick: () => router.push('/customers/new')
    },
    'create-report': {
      label: t("actions.create_report"),
      icon: <BarChart4 className="h-4 w-4 mr-2" />,
      onClick: () => router.push('/reports/new')
    },
    'fill-prescription': {
      label: t("actions.fill_prescription"),
      icon: <Pill className="h-4 w-4 mr-2" />,
      onClick: () => router.push('/prescriptions/fill')
    },
    'check-interactions': {
      label: t("actions.check_interactions"),
      icon: <AlertTriangle className="h-4 w-4 mr-2" />,
      onClick: () => router.push('/tools/interactions')
    },
    'verify-insurance': {
      label: t("actions.verify_insurance"),
      icon: <UserCheck className="h-4 w-4 mr-2" />,
      onClick: () => router.push('/tools/insurance')
    },
    'contact-doctor': {
      label: t("actions.contact_doctor"),
      icon: <Phone className="h-4 w-4 mr-2" />,
      onClick: () => router.push('/contacts/doctors')
    },
    'new-sale': {
      label: t("actions.new_sale"),
      icon: <ShoppingCart className="h-4 w-4 mr-2" />,
      onClick: () => router.push('/pos')
    },
    'search-product': {
      label: t("actions.search_product"),
      icon: <Search className="h-4 w-4 mr-2" />,
      onClick: () => router.push('/inventory/products')
    },
    'search-customer': {
      label: t("actions.search_customer"),
      icon: <Search className="h-4 w-4 mr-2" />,
      onClick: () => router.push('/customers')
    },
    'view-receipt': {
      label: t("actions.view_receipt"),
      icon: <Receipt className="h-4 w-4 mr-2" />,
      onClick: () => router.push('/pos/receipts')
    },
    'process-payment': {
      label: t("actions.process_payment"),
      icon: <CreditCard className="h-4 w-4 mr-2" />,
      onClick: () => router.push('/pos/payment')
    }
  }
  
  // Get actions from settings or use default
  const actionKeys = settings.actions || ['add-product', 'new-prescription', 'add-customer', 'create-report']
  
  return (
    <div className="grid grid-cols-2 gap-2">
      {actionKeys.map((actionKey) => {
        const action = allActions[actionKey as keyof typeof allActions]
        
        if (!action) return null
        
        return (
          <Button
            key={actionKey}
            variant="outline"
            className="justify-start"
            onClick={action.onClick}
          >
            {action.icon}
            {action.label}
          </Button>
        )
      })}
    </div>
  )
}
