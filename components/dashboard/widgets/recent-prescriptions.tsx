"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/language-context"
import { Loader2, Eye, FileText, Clock } from "lucide-react"
import { logger } from "@/lib/logger"
import { formatDate } from "@/lib/formatters"

interface Prescription {
  id: string
  patientName: string
  doctorName: string
  date: string
  status: 'pending' | 'filled' | 'ready' | 'delivered' | 'cancelled'
  medications: {
    name: string
    dosage: string
    quantity: number
  }[]
}

interface RecentPrescriptionsProps {
  settings: {
    limit: number
    showStatus: boolean
  }
}

export default function RecentPrescriptions({ settings }: RecentPrescriptionsProps) {
  const { t } = useLanguage()
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const statuses: Prescription['status'][] = ['pending', 'filled', 'ready', 'delivered', 'cancelled']
        const medications = [
          { name: "Amoxicillin", dosage: "500mg", quantity: 30 },
          { name: "Lisinopril", dosage: "10mg", quantity: 60 },
          { name: "Metformin", dosage: "850mg", quantity: 90 },
          { name: "Atorvastatin", dosage: "20mg", quantity: 30 },
          { name: "Albuterol", dosage: "90mcg", quantity: 1 }
        ]
        
        const mockData: Prescription[] = Array.from({ length: 10 }, (_, i) => {
          const daysAgo = Math.floor(Math.random() * 7)
          const date = new Date()
          date.setDate(date.getDate() - daysAgo)
          
          return {
            id: `rx-${i + 1000}`,
            patientName: `Patient ${i + 1}`,
            doctorName: `Dr. ${['Smith', 'Johnson', 'Williams', 'Brown', 'Jones'][Math.floor(Math.random() * 5)]}`,
            date: date.toISOString(),
            status: statuses[Math.floor(Math.random() * statuses.length)],
            medications: [
              medications[Math.floor(Math.random() * medications.length)],
              medications[Math.floor(Math.random() * medications.length)]
            ]
          }
        })
        
        // Sort by date (newest first)
        mockData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        
        setPrescriptions(mockData)
      } catch (error) {
        logger.error("Failed to fetch recent prescriptions", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const getStatusBadge = (status: Prescription['status']) => {
    switch (status) {
      case 'pending':
        return { label: t("prescriptions.status.pending"), variant: "outline" as const }
      case 'filled':
        return { label: t("prescriptions.status.filled"), variant: "secondary" as const }
      case 'ready':
        return { label: t("prescriptions.status.ready"), variant: "primary" as const }
      case 'delivered':
        return { label: t("prescriptions.status.delivered"), variant: "success" as const }
      case 'cancelled':
        return { label: t("prescriptions.status.cancelled"), variant: "destructive" as const }
    }
  }
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    )
  }
  
  const displayPrescriptions = prescriptions.slice(0, settings.limit || 5)
  
  return (
    <div className="space-y-4">
      {displayPrescriptions.length > 0 ? (
        displayPrescriptions.map((prescription) => {
          const status = getStatusBadge(prescription.status)
          
          return (
            <div 
              key={prescription.id} 
              className="flex items-center justify-between p-3 border rounded-md bg-card hover:bg-accent/10 transition-colors"
            >
              <div className="flex items-start space-x-3">
                <div className="bg-primary/10 p-2 rounded-md">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="font-medium">{prescription.patientName}</div>
                  <div className="text-sm text-muted-foreground">{prescription.doctorName}</div>
                  <div className="flex items-center mt-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 mr-1" />
                    {formatDate(prescription.date)}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                {settings.showStatus && (
                  <Badge variant={status.variant}>{status.label}</Badge>
                )}
                <Button variant="ghost" size="icon">
                  <Eye className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )
        })
      ) : (
        <div className="text-center py-4 text-muted-foreground">
          {t("prescriptions.no_recent")}
        </div>
      )}
      
      {prescriptions.length > settings.limit && (
        <div className="text-xs text-muted-foreground text-right">
          {t("common.showing_x_of_y", { 
            x: settings.limit.toString(), 
            y: prescriptions.length.toString() 
          })}
        </div>
      )}
    </div>
  )
}
