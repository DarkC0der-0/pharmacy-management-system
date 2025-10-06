"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"
import { djangoClient } from "@/lib/django-client"
import { EmailComposer } from "@/components/notifications/email-composer"
import { SMSComposer } from "@/components/notifications/sms-composer"
import { 
  Search, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  CheckCircle, 
  Calendar,
  Pill,
  User,
  Phone,
  Mail,
  Send
} from "lucide-react"

interface AdherenceRecord {
  id: string
  patientName: string
  patientPhone: string
  patientEmail: string
  medication: string
  prescriptionDate: string
  adherenceRate: number
  missedDoses: number
  totalDoses: number
  lastRefill: string
  nextRefill: string
  status: "excellent" | "good" | "fair" | "poor"
  prescriptionNumber?: string
  dosageInstructions?: string
}

export default function AdherenceTrackingPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()
  const queryClient = useQueryClient()

  // Fetch adherence data from API
  const { data: adherenceData = [], isLoading } = useQuery<AdherenceRecord[]>({
    queryKey: ["adherence"],
    queryFn: async () => {
      const response = await fetch("/api/adherence")
      if (!response.ok) throw new Error("Failed to fetch adherence data")
      return response.json()
    },
    refetchInterval: 60000, // Refresh every minute
  })

  // Send reminder mutation
  const sendReminderMutation = useMutation({
    mutationFn: async ({ prescriptionId, reminderType }: { prescriptionId: string; reminderType: string }) => {
      const response = await fetch("/api/adherence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prescriptionId, reminderType }),
      })
      if (!response.ok) throw new Error("Failed to send reminder")
      return response.json()
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: data.message,
      })
      queryClient.invalidateQueries({ queryKey: ["adherence"] })
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send reminder",
        variant: "destructive",
      })
    },
  })

  const handleSendReminder = (prescriptionId: string, type: "email" | "sms") => {
    sendReminderMutation.mutate({ prescriptionId, reminderType: type })
  }

  const filteredData = adherenceData.filter(
    (record) =>
      record.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.medication.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "excellent":
        return { color: "bg-green-100 text-green-800", icon: CheckCircle, label: "Excellent" }
      case "good":
        return { color: "bg-blue-100 text-blue-800", icon: TrendingUp, label: "Good" }
      case "fair":
        return { color: "bg-yellow-100 text-yellow-800", icon: AlertCircle, label: "Fair" }
      case "poor":
        return { color: "bg-red-100 text-red-800", icon: TrendingDown, label: "Poor" }
      default:
        return { color: "bg-gray-100 text-gray-800", icon: AlertCircle, label: "Unknown" }
    }
  }

  const getAdherenceColor = (rate: number) => {
    if (rate >= 90) return "bg-green-500"
    if (rate >= 75) return "bg-blue-500"
    if (rate >= 60) return "bg-yellow-500"
    return "bg-red-500"
  }

  const stats = {
    totalPatients: adherenceData.length,
    excellentAdherence: adherenceData.filter((r) => r.status === "excellent").length,
    needsAttention: adherenceData.filter((r) => r.status === "poor" || r.status === "fair").length,
    averageAdherence: adherenceData.length > 0 
      ? Math.round(adherenceData.reduce((sum, r) => sum + r.adherenceRate, 0) / adherenceData.length)
      : 0,
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Medication Adherence Tracking</h1>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPatients}</div>
            <p className="text-xs text-muted-foreground">Being monitored</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Excellent Adherence</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.excellentAdherence}</div>
            <p className="text-xs text-muted-foreground">≥90% adherence rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Needs Attention</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.needsAttention}</div>
            <p className="text-xs text-muted-foreground">Below 75% adherence</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Adherence</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageAdherence}%</div>
            <p className="text-xs text-muted-foreground">Overall performance</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Patient Adherence Records</CardTitle>
          <CardDescription>Monitor and track medication adherence for all patients</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search by patient name or medication..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="space-y-4">
            {filteredData.map((record, index) => {
              const statusConfig = getStatusConfig(record.status)
              const StatusIcon = statusConfig.icon

              return (
                <motion.div
                  key={record.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold">{record.patientName}</h3>
                            <Badge className={statusConfig.color}>
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {statusConfig.label}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {record.patientPhone}
                            </div>
                            <div className="flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {record.patientEmail}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-bold">{record.adherenceRate}%</div>
                          <p className="text-xs text-muted-foreground">Adherence Rate</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Pill className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{record.medication}</span>
                        </div>

                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Progress</span>
                            <span>
                              {record.totalDoses - record.missedDoses}/{record.totalDoses} doses taken
                            </span>
                          </div>
                          <Progress value={record.adherenceRate} className="h-2" />
                        </div>

                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Prescribed</p>
                            <p className="font-medium">{new Date(record.prescriptionDate).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Last Refill</p>
                            <p className="font-medium">{new Date(record.lastRefill).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Next Refill</p>
                            <p className="font-medium">{new Date(record.nextRefill).toLocaleDateString()}</p>
                          </div>
                        </div>

                        {record.status === "poor" || record.status === "fair" ? (
                          <div className="flex gap-2 pt-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleSendReminder(record.id, "sms")}
                              disabled={sendReminderMutation.isPending}
                            >
                              <Phone className="h-3 w-3 mr-1" />
                              Call Patient
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleSendReminder(record.id, "email")}
                              disabled={sendReminderMutation.isPending}
                            >
                              <Mail className="h-3 w-3 mr-1" />
                              Send Reminder
                            </Button>
                          </div>
                        ) : null}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>

          {filteredData.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No adherence records found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
