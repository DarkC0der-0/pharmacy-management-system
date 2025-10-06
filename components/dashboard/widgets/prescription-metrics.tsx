"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"

interface PrescriptionMetricsProps {
  widgetId: string
  settings: {
    timeRange?: 'day' | 'week' | 'month'
  }
  onSettingsChange?: (settings: any) => void
  isEditing?: boolean
}

export default function PrescriptionMetrics({
  widgetId,
  settings,
  onSettingsChange,
  isEditing = false,
}: PrescriptionMetricsProps) {
  const { t } = useLanguage()
  const timeRange = settings?.timeRange || 'week'
  
  // Mock data for prescription metrics
  const metrics = {
    day: {
      total: 42,
      filled: 35,
      pending: 7,
      rejected: 0,
      averageProcessingTime: "15 min",
    },
    week: {
      total: 287,
      filled: 245,
      pending: 32,
      rejected: 10,
      averageProcessingTime: "18 min",
    },
    month: {
      total: 1250,
      filled: 1180,
      pending: 45,
      rejected: 25,
      averageProcessingTime: "20 min",
    }
  }

  const currentMetrics = metrics[timeRange]

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle>{t("dashboard.widgets.prescriptionMetrics")}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{t("dashboard.widgets.totalPrescriptions")}</p>
            <p className="text-2xl font-bold">{currentMetrics.total}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{t("dashboard.widgets.filledPrescriptions")}</p>
            <p className="text-2xl font-bold text-green-600">{currentMetrics.filled}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{t("dashboard.widgets.pendingPrescriptions")}</p>
            <p className="text-2xl font-bold text-amber-500">{currentMetrics.pending}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{t("dashboard.widgets.rejectedPrescriptions")}</p>
            <p className="text-2xl font-bold text-red-500">{currentMetrics.rejected}</p>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{t("dashboard.widgets.averageProcessingTime")}</p>
            <p className="text-xl font-semibold">{currentMetrics.averageProcessingTime}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
