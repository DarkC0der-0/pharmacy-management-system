"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/context/language-context"

interface ExpiringMedicationsProps {
  widgetId: string
  settings: {
    limit?: number
    daysThreshold?: number
  }
  onSettingsChange?: (settings: any) => void
  isEditing?: boolean
}

export default function ExpiringMedications({
  widgetId,
  settings,
  onSettingsChange,
  isEditing = false,
}: ExpiringMedicationsProps) {
  const { t } = useLanguage()
  const limit = settings?.limit || 5
  const daysThreshold = settings?.daysThreshold || 30
  
  // Mock data for expiring medications
  const expiringMedications = [
    {
      id: "MED001",
      name: "Amoxicillin 500mg",
      batchNumber: "B12345",
      expiryDate: "2025-09-15",
      daysRemaining: 25,
      quantity: 120,
    },
    {
      id: "MED002",
      name: "Lisinopril 10mg",
      batchNumber: "B12346",
      expiryDate: "2025-09-10",
      daysRemaining: 20,
      quantity: 90,
    },
    {
      id: "MED003",
      name: "Metformin 850mg",
      batchNumber: "B12347",
      expiryDate: "2025-09-05",
      daysRemaining: 15,
      quantity: 60,
    },
    {
      id: "MED004",
      name: "Atorvastatin 20mg",
      batchNumber: "B12348",
      expiryDate: "2025-08-30",
      daysRemaining: 10,
      quantity: 45,
    },
    {
      id: "MED005",
      name: "Albuterol Inhaler",
      batchNumber: "B12349",
      expiryDate: "2025-08-25",
      daysRemaining: 5,
      quantity: 30,
    },
  ]

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle>{t("dashboard.widgets.expiringMedications")}</CardTitle>
      </CardHeader>
      <CardContent className="overflow-auto">
        <div className="space-y-4">
          {expiringMedications.slice(0, limit).map((medication) => (
            <div key={medication.id} className="flex items-center justify-between border-b pb-2">
              <div className="space-y-1">
                <div className="font-medium">{medication.name}</div>
                <div className="text-sm text-muted-foreground">
                  {t("dashboard.widgets.batch")}: {medication.batchNumber}
                </div>
                <div className="text-xs text-muted-foreground">
                  {t("dashboard.widgets.quantity")}: {medication.quantity}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm">{medication.expiryDate}</div>
                <Badge 
                  variant={medication.daysRemaining <= 10 ? "destructive" : "outline"}
                  className="mt-1"
                >
                  {medication.daysRemaining} {t("dashboard.widgets.days")}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
