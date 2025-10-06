"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"
import { 
  Pill, 
  Calendar, 
  CheckCircle2, 
  XCircle,
  AlertTriangle,
  ArrowUpRight,
  User
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { logger } from "@/lib/logger"
import { formatDate, formatPercent } from "@/lib/formatters"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useSession } from "next-auth/react"

interface MedicationAdherenceProps {
  settings: {
    showPatientDetails: boolean
    showTrends: boolean
    showInterventions: boolean
    period: 'weekly' | 'monthly' | 'quarterly'
    limit?: number
  }
}

interface Patient {
  id: string
  name: string
  age: number
  medications: number
  adherenceRate: number
  lastRefill?: string
  trend: 'improving' | 'declining' | 'stable'
  riskLevel: 'low' | 'medium' | 'high'
}

interface Medication {
  id: string
  patientId: string
  patientName: string
  name: string
  adherenceRate: number
  dosesPerDay: number
  missedDoses: number
  lastTaken?: string
  nextDue?: string
}

interface Intervention {
  id: string
  patientId: string
  patientName: string
  type: 'call' | 'message' | 'appointment' | 'education'
  date: string
  status: 'scheduled' | 'completed' | 'missed'
  notes?: string
}

interface AdherenceStats {
  overallRate: number
  patientCount: number
  medicationCount: number
  highRiskCount: number
  improvingCount: number
  decliningCount: number
  patients: Patient[]
  medications: Medication[]
  interventions: Intervention[]
  trends: {
    period: string
    rate: number
  }[]
}

export default function MedicationAdherence({ settings }: MedicationAdherenceProps) {
  const { t } = useLanguage()
  const router = useRouter()
  const { data: session, status } = useSession()
  const [stats, setStats] = useState<AdherenceStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  // Redirect to sign-in if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin")
      return
    }
  }, [status, router])
  
  useEffect(() => {
    // Only fetch data if authenticated
    if (status !== "authenticated") {
      return;
    }
    
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const patientNames = [
          'Sarah Johnson',
          'Michael Williams',
          'Emma Brown',
          'James Davis',
          'Olivia Miller',
          'Robert Wilson',
          'Sophia Moore',
          'William Taylor',
          'Ava Anderson',
          'Joseph Thomas'
        ]
        
        const medicationNames = [
          'Lisinopril',
          'Atorvastatin',
          'Levothyroxine',
          'Metformin',
          'Amlodipine',
          'Metoprolol',
          'Omeprazole',
          'Simvastatin',
          'Losartan',
          'Albuterol',
          'Gabapentin',
          'Hydrochlorothiazide'
        ]
        
        // Generate patients
        const patients: Patient[] = patientNames.map((name, index) => {
          const adherenceRate = Math.floor(Math.random() * 40) + 60 // 60-100%
          
          const trends: ('improving' | 'declining' | 'stable')[] = ['improving', 'declining', 'stable']
          const trend = trends[Math.floor(Math.random() * trends.length)]
          
          const riskLevels: ('low' | 'medium' | 'high')[] = ['low', 'medium', 'high']
          const riskDistribution = [0.5, 0.3, 0.2] // 50% low, 30% medium, 20% high
          
          let riskLevel: 'low' | 'medium' | 'high' = 'low' // Initialize with default value
          const rand = Math.random()
          let cumulative = 0
          
          for (let i = 0; i < riskDistribution.length; i++) {
            cumulative += riskDistribution[i]
            if (rand <= cumulative) {
              riskLevel = riskLevels[i]
              break
            }
          }
          
          const lastRefill = Math.random() > 0.2 
            ? new Date(Date.now() - Math.floor(Math.random() * 30 * 86400000)).toISOString()
            : undefined
          
          return {
            id: `patient-${index + 1}`,
            name,
            age: Math.floor(Math.random() * 50) + 20, // 20-70 years
            medications: Math.floor(Math.random() * 5) + 1, // 1-5 medications
            adherenceRate,
            lastRefill,
            trend,
            riskLevel
          }
        })
        
        // Generate medications
        const medications: Medication[] = []
        
        for (let i = 0; i < 20; i++) {
          const patient = patients[Math.floor(Math.random() * patients.length)]
          const medicationName = medicationNames[Math.floor(Math.random() * medicationNames.length)]
          const adherenceRate = Math.floor(Math.random() * 40) + 60 // 60-100%
          const dosesPerDay = Math.floor(Math.random() * 3) + 1 // 1-3 doses per day
          const missedDoses = Math.floor(Math.random() * 5) // 0-4 missed doses
          
          const now = new Date()
          
          // Last taken between now and 24 hours ago
          const lastTaken = new Date(now.getTime() - Math.floor(Math.random() * 24 * 3600000))
          
          // Next due between now and 24 hours from now
          const nextDue = new Date(now.getTime() + Math.floor(Math.random() * 24 * 3600000))
          
          medications.push({
            id: `medication-${i + 1}`,
            patientId: patient.id,
            patientName: patient.name,
            name: medicationName,
            adherenceRate,
            dosesPerDay,
            missedDoses,
            lastTaken: lastTaken.toISOString(),
            nextDue: nextDue.toISOString()
          })
        }
        
        // Generate interventions
        const interventions: Intervention[] = []
        
        const interventionTypes: ('call' | 'message' | 'appointment' | 'education')[] = [
          'call', 'message', 'appointment', 'education'
        ]
        
        const interventionStatuses: ('scheduled' | 'completed' | 'missed')[] = [
          'scheduled', 'completed', 'missed'
        ]
        
        for (let i = 0; i < 15; i++) {
          const patient = patients[Math.floor(Math.random() * patients.length)]
          const type = interventionTypes[Math.floor(Math.random() * interventionTypes.length)]
          
          // Date between 7 days ago and 7 days from now
          const date = new Date()
          date.setDate(date.getDate() - 7 + Math.floor(Math.random() * 15))
          
          // Status based on date
          let status: 'scheduled' | 'completed' | 'missed'
          if (date > new Date()) {
            status = 'scheduled'
          } else {
            status = Math.random() > 0.2 ? 'completed' : 'missed'
          }
          
          interventions.push({
            id: `intervention-${i + 1}`,
            patientId: patient.id,
            patientName: patient.name,
            type,
            date: date.toISOString(),
            status,
            notes: Math.random() > 0.5 ? `Follow-up on ${type} for medication adherence` : undefined
          })
        }
        
        // Sort interventions by date (most recent first)
        interventions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        
        // Calculate stats
        const patientCount = patients.length
        const medicationCount = medications.length
        const highRiskCount = patients.filter(p => p.riskLevel === 'high').length
        const improvingCount = patients.filter(p => p.trend === 'improving').length
        const decliningCount = patients.filter(p => p.trend === 'declining').length
        
        // Calculate overall adherence rate
        const adherenceRates = patients.map(p => p.adherenceRate)
        const overallRate = adherenceRates.reduce((sum, rate) => sum + rate, 0) / adherenceRates.length
        
        // Generate trend data
        const trends = []
        const periods = settings.period === 'weekly' 
          ? ['Week 1', 'Week 2', 'Week 3', 'Week 4'] 
          : settings.period === 'monthly'
            ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
            : ['Q1', 'Q2', 'Q3', 'Q4']
        
        let baseRate = 70
        for (const period of periods) {
          // Random fluctuation between -5% and +5%
          const fluctuation = (Math.random() * 10) - 5
          baseRate = Math.max(60, Math.min(95, baseRate + fluctuation))
          
          trends.push({
            period,
            rate: Math.round(baseRate)
          })
        }
        
        setStats({
          overallRate,
          patientCount,
          medicationCount,
          highRiskCount,
          improvingCount,
          decliningCount,
          patients,
          medications,
          interventions,
          trends
        })
        
        logger.info('Medication adherence data loaded', { 
          module: 'dashboard', 
          metadata: { 
            patientCount, 
            medicationCount,
            overallRate: Math.round(overallRate) 
          } 
        })
      } catch (error) {
        logger.error('Failed to load medication adherence data', { 
          module: 'dashboard', 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [settings.period])
  
  const handlePatientClick = (patientId: string) => {
    router.push(`/patients/${patientId}`)
  }
  
  const handleMedicationClick = (medicationId: string) => {
    router.push(`/medications/${medicationId}`)
  }
  
  const handleInterventionClick = (interventionId: string) => {
    router.push(`/interventions/${interventionId}`)
  }
  
  const handleViewAllPatients = () => {
    router.push('/patients?filter=adherence')
  }
  
  const handleViewAllMedications = () => {
    router.push('/medications?filter=adherence')
  }
  
  const handleViewAllInterventions = () => {
    router.push('/interventions?filter=adherence')
  }
  
  const getRiskColor = (riskLevel: 'low' | 'medium' | 'high') => {
    switch (riskLevel) {
      case 'low':
        return 'bg-green-100 text-green-800'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800'
      case 'high':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }
  
  const getTrendIcon = (trend: 'improving' | 'declining' | 'stable') => {
    switch (trend) {
      case 'improving':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />
      case 'declining':
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case 'stable':
        return <ArrowUpRight className="h-4 w-4 text-blue-500" />
      default:
        return null
    }
  }
  
  const getStatusColor = (status: 'scheduled' | 'completed' | 'missed') => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800'
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'missed':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }
  
  const getInterventionIcon = (type: 'call' | 'message' | 'appointment' | 'education') => {
    switch (type) {
      case 'call':
        return <span className="text-blue-500">📞</span>
      case 'message':
        return <span className="text-green-500">💬</span>
      case 'appointment':
        return <span className="text-purple-500">📅</span>
      case 'education':
        return <span className="text-orange-500">📚</span>
      default:
        return null
    }
  }
  
  const getAdherenceColor = (rate: number) => {
    if (rate >= 90) return 'bg-green-500'
    if (rate >= 80) return 'bg-lime-500'
    if (rate >= 70) return 'bg-yellow-500'
    if (rate >= 60) return 'bg-orange-500'
    return 'bg-red-500'
  }
  
  // Show loading state while checking authentication or loading data
  if (isLoading || status === "loading") {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">{t('common.loading')}</p>
        </div>
      </div>
    )
  }
  
  if (!stats) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-muted-foreground">
          <p>{t('dashboard.no_data_available')}</p>
        </div>
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      {/* Overall stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 flex flex-col items-center justify-center">
          <div className="text-3xl font-bold">{formatPercent(stats.overallRate)}</div>
          <div className="text-sm text-muted-foreground">{t('dashboard.adherence.overall_rate')}</div>
        </Card>
        
        <Card className="p-4 flex flex-col items-center justify-center">
          <div className="text-3xl font-bold">{stats.patientCount}</div>
          <div className="text-sm text-muted-foreground">{t('dashboard.adherence.patients_monitored')}</div>
        </Card>
        
        <Card className="p-4 flex flex-col items-center justify-center">
          <div className="text-3xl font-bold">{stats.highRiskCount}</div>
          <div className="text-sm text-muted-foreground">{t('dashboard.adherence.high_risk_patients')}</div>
        </Card>
      </div>
      
      {/* Adherence trends */}
      {settings.showTrends && (
        <Card className="p-4">
          <h3 className="font-medium mb-2">{t('dashboard.adherence.trends')}</h3>
          <div className="h-[100px] flex items-end justify-between gap-1">
            {stats.trends.map((trend, i) => (
              <div key={i} className="flex flex-col items-center flex-1">
                <div 
                  className={`w-full ${getAdherenceColor(trend.rate)}`} 
                  style={{ height: `${trend.rate}px` }}
                ></div>
                <div className="text-xs mt-1">{trend.period}</div>
                <div className="text-xs font-medium">{trend.rate}%</div>
              </div>
            ))}
          </div>
        </Card>
      )}
      
      {/* At-risk patients */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-medium">{t('dashboard.adherence.at_risk_patients')}</h3>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-xs"
            onClick={handleViewAllPatients}
          >
            {t('common.view_all')}
          </Button>
        </div>
        
        <div className="space-y-2">
          {stats.patients
            .filter(p => p.riskLevel === 'high')
            .slice(0, settings.limit || 3)
            .map(patient => (
              <Card 
                key={patient.id} 
                className="p-3 cursor-pointer hover:bg-accent/50 transition-colors"
                onClick={() => handlePatientClick(patient.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">
                        {patient.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div>
                      <div className="font-medium">{patient.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {patient.age} {t('common.years')}, {patient.medications} {t('dashboard.adherence.medications')}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end">
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-medium">{patient.adherenceRate}%</span>
                      {getTrendIcon(patient.trend)}
                    </div>
                    <Badge className={`text-xs ${getRiskColor(patient.riskLevel)}`}>
                      {t(`dashboard.adherence.risk_${patient.riskLevel}`)}
                    </Badge>
                  </div>
                </div>
              </Card>
            ))}
        </div>
      </div>
      
      {/* Upcoming medications */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-medium">{t('dashboard.adherence.upcoming_medications')}</h3>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-xs"
            onClick={handleViewAllMedications}
          >
            {t('common.view_all')}
          </Button>
        </div>
        
        <div className="space-y-2">
          {stats.medications
            .filter(m => m.nextDue)
            .sort((a, b) => new Date(a.nextDue!).getTime() - new Date(b.nextDue!).getTime())
            .slice(0, settings.limit || 3)
            .map(medication => (
              <Card 
                key={medication.id} 
                className="p-3 cursor-pointer hover:bg-accent/50 transition-colors"
                onClick={() => handleMedicationClick(medication.id)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{medication.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {medication.patientName} • {medication.dosesPerDay}x {t('dashboard.adherence.daily')}
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end">
                    <div className="text-sm font-medium">
                      {formatDate(new Date(medication.nextDue!))}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {t('dashboard.adherence.next_dose')}
                    </div>
                  </div>
                </div>
                
                <div className="mt-2">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span>{t('dashboard.adherence.adherence')}</span>
                    <span className="font-medium">{medication.adherenceRate}%</span>
                  </div>
                  <Progress 
                    value={medication.adherenceRate} 
                    className={`h-1.5 ${getAdherenceColor(medication.adherenceRate)}`} 
                  />
                </div>
              </Card>
            ))}
        </div>
      </div>
      
      {/* Scheduled interventions */}
      {settings.showInterventions && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium">{t('dashboard.adherence.scheduled_interventions')}</h3>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs"
              onClick={handleViewAllInterventions}
            >
              {t('common.view_all')}
            </Button>
          </div>
          
          <div className="space-y-2">
            {stats.interventions
              .filter(i => i.status === 'scheduled')
              .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
              .slice(0, settings.limit || 3)
              .map(intervention => (
                <Card 
                  key={intervention.id} 
                  className="p-3 cursor-pointer hover:bg-accent/50 transition-colors"
                  onClick={() => handleInterventionClick(intervention.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getInterventionIcon(intervention.type)}
                      <div>
                        <div className="font-medium">
                          {t(`dashboard.adherence.intervention_${intervention.type}`)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {intervention.patientName}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end">
                      <div className="text-sm font-medium">
                        {formatDate(new Date(intervention.date))}
                      </div>
                      <Badge className={`text-xs ${getStatusColor(intervention.status)}`}>
                        {t(`dashboard.adherence.status_${intervention.status}`)}
                      </Badge>
                    </div>
                  </div>
                </Card>
              ))}
          </div>
        </div>
      )}
      
      {/* Action buttons */}
      <div className="flex justify-between gap-2 mt-4">
        <Button 
          variant="outline" 
          size="sm" 
          className="flex-1"
          onClick={() => router.push('/patients/adherence/report')}
        >
          {t('dashboard.adherence.generate_report')}
        </Button>
        
        <Button 
          variant="default" 
          size="sm" 
          className="flex-1"
          onClick={() => router.push('/patients/adherence/interventions/new')}
        >
          {t('dashboard.adherence.schedule_intervention')}
        </Button>
      </div>
    </div>
  )
}
