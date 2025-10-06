"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"

interface DailySalesProps {
  widgetId: string
  settings: {
    showComparison?: boolean
    showBreakdown?: boolean
  }
  onSettingsChange?: (settings: any) => void
  isEditing?: boolean
}

export default function DailySales({
  widgetId,
  settings,
  onSettingsChange,
  isEditing = false,
}: DailySalesProps) {
  const { t } = useLanguage()
  const showComparison = settings?.showComparison !== false
  const showBreakdown = settings?.showBreakdown !== false
  
  // Mock data for daily sales
  const salesData = {
    today: {
      total: 2845.75,
      transactions: 42,
      averageOrder: 67.76,
      previousDay: 2650.50,
      percentChange: 7.4,
    },
    breakdown: {
      prescription: 1850.25,
      otc: 625.50,
      other: 370.00,
    }
  }

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle>{t("dashboard.widgets.dailySales")}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div>
            <div className="text-3xl font-bold">${salesData.today.total.toFixed(2)}</div>
            <div className="text-sm text-muted-foreground">
              {salesData.today.transactions} {t("dashboard.widgets.transactions")}
            </div>
          </div>
          
          {showComparison && (
            <div className="pt-2 border-t">
              <div className="flex justify-between items-center">
                <div className="text-sm text-muted-foreground">{t("dashboard.widgets.yesterday")}</div>
                <div className="text-sm">${salesData.today.previousDay.toFixed(2)}</div>
              </div>
              <div className="flex justify-between items-center mt-1">
                <div className="text-sm text-muted-foreground">{t("dashboard.widgets.change")}</div>
                <div className={`text-sm font-medium ${salesData.today.percentChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {salesData.today.percentChange >= 0 ? '+' : ''}{salesData.today.percentChange}%
                </div>
              </div>
              <div className="flex justify-between items-center mt-1">
                <div className="text-sm text-muted-foreground">{t("dashboard.widgets.averageOrder")}</div>
                <div className="text-sm">${salesData.today.averageOrder.toFixed(2)}</div>
              </div>
            </div>
          )}
          
          {showBreakdown && (
            <div className="pt-2 border-t">
              <div className="text-sm font-medium mb-2">{t("dashboard.widgets.salesBreakdown")}</div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">{t("dashboard.widgets.prescription")}</div>
                  <div className="text-sm">${salesData.breakdown.prescription.toFixed(2)}</div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">{t("dashboard.widgets.otc")}</div>
                  <div className="text-sm">${salesData.breakdown.otc.toFixed(2)}</div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">{t("dashboard.widgets.other")}</div>
                  <div className="text-sm">${salesData.breakdown.other.toFixed(2)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
