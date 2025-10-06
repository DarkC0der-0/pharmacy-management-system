"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/context/language-context"

interface DailyScheduleProps {
  widgetId: string
  settings: {
    limit?: number
    showCompleted?: boolean
  }
  onSettingsChange?: (settings: any) => void
  isEditing?: boolean
}

export default function DailySchedule({
  widgetId,
  settings,
  onSettingsChange,
  isEditing = false,
}: DailyScheduleProps) {
  const { t } = useLanguage()
  const limit = settings?.limit || 5
  const showCompleted = settings?.showCompleted || false
  
  // Mock data for daily schedule
  const scheduleItems = [
    {
      id: "S001",
      title: "Staff Meeting",
      time: "09:00 AM",
      status: "completed",
      location: "Conference Room",
    },
    {
      id: "S002",
      title: "Inventory Check",
      time: "10:30 AM",
      status: "completed",
      location: "Storage Room",
    },
    {
      id: "S003",
      title: "Supplier Call",
      time: "01:00 PM",
      status: "upcoming",
      location: "Office",
    },
    {
      id: "S004",
      title: "Patient Consultation",
      time: "02:30 PM",
      status: "upcoming",
      location: "Consultation Room",
    },
    {
      id: "S005",
      title: "End of Day Reports",
      time: "04:30 PM",
      status: "upcoming",
      location: "Office",
    },
  ]

  const filteredItems = showCompleted 
    ? scheduleItems 
    : scheduleItems.filter(item => item.status === "upcoming")

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle>{t("dashboard.widgets.dailySchedule")}</CardTitle>
      </CardHeader>
      <CardContent className="overflow-auto">
        <div className="space-y-4">
          {filteredItems.slice(0, limit).map((item) => (
            <div key={item.id} className="flex items-center justify-between border-b pb-2">
              <div className="space-y-1">
                <div className="font-medium">{item.title}</div>
                <div className="text-sm text-muted-foreground">{item.location}</div>
              </div>
              <div className="text-right">
                <div className="text-sm">{item.time}</div>
                <Badge 
                  variant={item.status === "completed" ? "secondary" : "default"}
                  className="mt-1"
                >
                  {item.status === "completed" ? t("dashboard.widgets.completed") : t("dashboard.widgets.upcoming")}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
