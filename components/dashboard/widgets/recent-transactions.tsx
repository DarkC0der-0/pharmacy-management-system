"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/context/language-context"

interface RecentTransactionsProps {
  widgetId: string
  settings: {
    limit?: number
    showDetails?: boolean
  }
  onSettingsChange?: (settings: any) => void
  isEditing?: boolean
}

export default function RecentTransactions({
  widgetId,
  settings,
  onSettingsChange,
  isEditing = false,
}: RecentTransactionsProps) {
  const { t } = useLanguage()
  const limit = settings?.limit || 5
  const showDetails = settings?.showDetails !== false
  
  // Mock data for recent transactions
  const recentTransactions = [
    {
      id: "T001",
      customer: "John Smith",
      amount: 78.50,
      items: 3,
      date: "2025-08-20",
      time: "14:35",
      paymentMethod: "Credit Card",
      status: "completed",
    },
    {
      id: "T002",
      customer: "Emma Davis",
      amount: 45.75,
      items: 2,
      date: "2025-08-20",
      time: "13:22",
      paymentMethod: "Cash",
      status: "completed",
    },
    {
      id: "T003",
      customer: "Robert Wilson",
      amount: 124.99,
      items: 5,
      date: "2025-08-20",
      time: "11:45",
      paymentMethod: "Credit Card",
      status: "completed",
    },
    {
      id: "T004",
      customer: "Maria Garcia",
      amount: 32.50,
      items: 1,
      date: "2025-08-19",
      time: "16:30",
      paymentMethod: "Insurance",
      status: "pending",
    },
    {
      id: "T005",
      customer: "David Brown",
      amount: 67.25,
      items: 3,
      date: "2025-08-19",
      time: "15:15",
      paymentMethod: "Cash",
      status: "completed",
    },
  ]

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle>{t("dashboard.widgets.recentTransactions")}</CardTitle>
      </CardHeader>
      <CardContent className="overflow-auto">
        <div className="space-y-4">
          {recentTransactions.slice(0, limit).map((transaction) => (
            <div key={transaction.id} className="flex items-center justify-between border-b pb-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{transaction.id}</span>
                  <Badge variant={transaction.status === "completed" ? "outline" : "secondary"}>
                    {transaction.status}
                  </Badge>
                </div>
                <div className="text-sm">{transaction.customer}</div>
                {showDetails && (
                  <div className="text-xs text-muted-foreground">
                    {transaction.date} {transaction.time} • {transaction.paymentMethod}
                  </div>
                )}
              </div>
              <div className="text-right">
                <div className="font-medium">${transaction.amount.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground">
                  {transaction.items} {t("dashboard.widgets.items")}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
