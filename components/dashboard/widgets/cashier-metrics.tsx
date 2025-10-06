"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"

interface CashierMetricsProps {
  widgetId: string
  settings: {
    timeRange?: 'day' | 'week' | 'month'
    showDetails?: boolean
  }
  onSettingsChange?: (settings: any) => void
  isEditing?: boolean
}

export default function CashierMetrics({
  widgetId,
  settings,
  onSettingsChange,
  isEditing = false,
}: CashierMetricsProps) {
  const { t } = useLanguage()
  const timeRange = settings?.timeRange || 'day'
  const showDetails = settings?.showDetails !== false
  
  // Mock data for cashier metrics
  const metricsData = {
    day: {
      totalSales: 2845.75,
      transactions: 42,
      averageTransactionTime: "3:45",
      cashPayments: 15,
      cardPayments: 22,
      otherPayments: 5,
      returns: 2,
      voidTransactions: 1,
    },
    week: {
      totalSales: 18750.50,
      transactions: 287,
      averageTransactionTime: "4:12",
      cashPayments: 95,
      cardPayments: 172,
      otherPayments: 20,
      returns: 8,
      voidTransactions: 4,
    },
    month: {
      totalSales: 76450.25,
      transactions: 1250,
      averageTransactionTime: "4:05",
      cashPayments: 420,
      cardPayments: 750,
      otherPayments: 80,
      returns: 35,
      voidTransactions: 15,
    }
  }

  const currentMetrics = metricsData[timeRange]

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle>{t("dashboard.widgets.cashierMetrics")}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{t("dashboard.widgets.totalSales")}</p>
            <p className="text-2xl font-bold">${currentMetrics.totalSales.toFixed(2)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{t("dashboard.widgets.transactions")}</p>
            <p className="text-2xl font-bold">{currentMetrics.transactions}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{t("dashboard.widgets.avgTransactionTime")}</p>
            <p className="text-xl font-semibold">{currentMetrics.averageTransactionTime}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{t("dashboard.widgets.returns")}</p>
            <p className="text-xl font-semibold">{currentMetrics.returns}</p>
          </div>
        </div>
        
        {showDetails && (
          <div className="mt-4 pt-4 border-t">
            <p className="text-sm font-medium mb-2">{t("dashboard.widgets.paymentBreakdown")}</p>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">{t("dashboard.widgets.cash")}</p>
                <p className="text-lg font-medium">{currentMetrics.cashPayments}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">{t("dashboard.widgets.card")}</p>
                <p className="text-lg font-medium">{currentMetrics.cardPayments}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">{t("dashboard.widgets.other")}</p>
                <p className="text-lg font-medium">{currentMetrics.otherPayments}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
