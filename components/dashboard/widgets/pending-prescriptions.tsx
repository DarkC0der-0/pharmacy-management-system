"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/context/language-context"

interface PendingPrescriptionsProps {
  widgetId: string
  settings: {
    limit?: number
    showPatient?: boolean
    showDoctor?: boolean
    status?: string
  }
  onSettingsChange?: (settings: any) => void
  isEditing?: boolean
}

export default function PendingPrescriptions({
  widgetId,
  settings,
  onSettingsChange,
  isEditing = false,
}: PendingPrescriptionsProps) {
  const { t } = useLanguage()
  const limit = settings?.limit || 5
  const showPatient = settings?.showPatient !== false
  const showDoctor = settings?.showDoctor !== false
  
  // Mock data for pending prescriptions
  const pendingPrescriptions = [
    {
      id: "RX12345",
      patientName: "John Smith",
      doctorName: "Dr. Sarah Johnson",
      medication: "Amoxicillin 500mg",
      status: "pending",
      date: "2025-08-20",
    },
    {
      id: "RX12346",
      patientName: "Emma Davis",
      doctorName: "Dr. Michael Chen",
      medication: "Lisinopril 10mg",
      status: "pending",
      date: "2025-08-20",
    },
    {
      id: "RX12347",
      patientName: "Robert Wilson",
      doctorName: "Dr. Lisa Wong",
      medication: "Metformin 850mg",
      status: "pending",
      date: "2025-08-19",
    },
    {
      id: "RX12348",
      patientName: "Maria Garcia",
      doctorName: "Dr. James Taylor",
      medication: "Atorvastatin 20mg",
      status: "pending",
      date: "2025-08-19",
    },
    {
      id: "RX12349",
      patientName: "David Brown",
      doctorName: "Dr. Emily White",
      medication: "Albuterol Inhaler",
      status: "pending",
      date: "2025-08-18",
    },
  ]

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle>{t("dashboard.widgets.pendingPrescriptions")}</CardTitle>
      </CardHeader>
      <CardContent className="overflow-auto">
        <div className="space-y-4">
          {pendingPrescriptions.slice(0, limit).map((prescription) => (
            <div key={prescription.id} className="flex items-center justify-between border-b pb-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{prescription.id}</span>
                  <Badge variant="outline">{prescription.status}</Badge>
                </div>
                <div className="text-sm text-muted-foreground">{prescription.medication}</div>
                {showPatient && (
                  <div className="text-xs text-muted-foreground">
                    {t("dashboard.widgets.patient")}: {prescription.patientName}
                  </div>
                )}
                {showDoctor && (
                  <div className="text-xs text-muted-foreground">
                    {t("dashboard.widgets.doctor")}: {prescription.doctorName}
                  </div>
                )}
              </div>
              <div className="text-xs text-muted-foreground">{prescription.date}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
