"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useLanguage } from "@/context/language-context"

interface RecentCustomersProps {
  widgetId: string
  settings: {
    limit?: number
    showDetails?: boolean
  }
  onSettingsChange?: (settings: any) => void
  isEditing?: boolean
}

export default function RecentCustomers({
  widgetId,
  settings,
  onSettingsChange,
  isEditing = false,
}: RecentCustomersProps) {
  const { t } = useLanguage()
  const limit = settings?.limit || 5
  const showDetails = settings?.showDetails !== false
  
  // Mock data for recent customers
  const recentCustomers = [
    {
      id: "C001",
      name: "John Smith",
      email: "john.smith@example.com",
      lastVisit: "2025-08-20",
      avatar: "/placeholder-user.jpg",
      prescriptions: 3,
    },
    {
      id: "C002",
      name: "Emma Davis",
      email: "emma.davis@example.com",
      lastVisit: "2025-08-19",
      avatar: "/placeholder-user.jpg",
      prescriptions: 1,
    },
    {
      id: "C003",
      name: "Robert Wilson",
      email: "robert.wilson@example.com",
      lastVisit: "2025-08-19",
      avatar: "/placeholder-user.jpg",
      prescriptions: 2,
    },
    {
      id: "C004",
      name: "Maria Garcia",
      email: "maria.garcia@example.com",
      lastVisit: "2025-08-18",
      avatar: "/placeholder-user.jpg",
      prescriptions: 4,
    },
    {
      id: "C005",
      name: "David Brown",
      email: "david.brown@example.com",
      lastVisit: "2025-08-17",
      avatar: "/placeholder-user.jpg",
      prescriptions: 2,
    },
  ]

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle>{t("dashboard.widgets.recentCustomers")}</CardTitle>
      </CardHeader>
      <CardContent className="overflow-auto">
        <div className="space-y-4">
          {recentCustomers.slice(0, limit).map((customer) => (
            <div key={customer.id} className="flex items-center space-x-4 border-b pb-2">
              <Avatar>
                <AvatarImage src={customer.avatar} alt={customer.name} />
                <AvatarFallback>{customer.name.substring(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-1">
                <p className="font-medium leading-none">{customer.name}</p>
                {showDetails && (
                  <>
                    <p className="text-sm text-muted-foreground">{customer.email}</p>
                    <div className="flex text-xs text-muted-foreground">
                      <span className="mr-2">{t("dashboard.widgets.prescriptions")}: {customer.prescriptions}</span>
                      <span>{t("dashboard.widgets.lastVisit")}: {customer.lastVisit}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
