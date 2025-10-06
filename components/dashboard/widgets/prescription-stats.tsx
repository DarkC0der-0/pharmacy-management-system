"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  PieChart as PieChartIcon,
  ArrowUpRight
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { logger } from "@/lib/logger"
import { formatNumber, formatPercent } from "@/lib/formatters"
import { useRouter } from "next/navigation"

// Import chart library
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip
} from "recharts"

interface PrescriptionStatsProps {
  settings: {
    showChart: boolean
    showStatuses: boolean
    period: 'daily' | 'weekly' | 'monthly'
  }
}

interface PrescriptionStats {
  total: number
  filled: number
  pending: number
  expired: number
  statuses: {
    name: string
    count: number
    percent: number
    color: string
  }[]
  byDoctor: {
    name: string
    count: number
    percent: number
  }[]
}

export default function PrescriptionStats({ settings }: PrescriptionStatsProps) {
  const { t } = useLanguage()
  const router = useRouter()
  const [stats, setStats] = useState<PrescriptionStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const total = Math.floor(Math.random() * 200) + 50
        const filled = Math.floor(total * (Math.random() * 0.3 + 0.5)) // 50-80% filled
        const pending = Math.floor(total * (Math.random() * 0.2 + 0.1)) // 10-30% pending
        const expired = total - filled - pending
        
        const statuses = [
          {
            name: 'filled',
            count: filled,
            percent: (filled / total) * 100,
            color: '#10b981' // emerald-500
          },
          {
            name: 'pending',
            count: pending,
            percent: (pending / total) * 100,
            color: '#f59e0b' // amber-500
          },
          {
            name: 'expired',
            count: expired,
            percent: (expired / total) * 100,
            color: '#ef4444' // red-500
          }
        ]
        
        // Generate doctor data
        const doctorNames = [
          'Dr. Smith',
          'Dr. Johnson',
          'Dr. Williams',
          'Dr. Brown',
          'Dr. Jones',
          'Dr. Garcia',
          'Dr. Miller',
          'Dr. Davis'
        ]
        
        const byDoctor = doctorNames.map(name => {
          const count = Math.floor(Math.random() * (total / 3)) + 1
          return {
            name,
            count,
            percent: (count / total) * 100
          }
        })
        
        // Sort by count (descending)
        byDoctor.sort((a, b) => b.count - a.count)
        
        // Ensure the sum of doctor counts equals total
        const currentSum = byDoctor.reduce((sum, doc) => sum + doc.count, 0)
        const diff = total - currentSum
        
        if (diff !== 0) {
          // Add/subtract the difference to/from the top doctor
          byDoctor[0].count += diff
          byDoctor[0].percent = (byDoctor[0].count / total) * 100
        }
        
        const mockData: PrescriptionStats = {
          total,
          filled,
          pending,
          expired,
          statuses,
          byDoctor
        }
        
        setStats(mockData)
      } catch (error) {
        logger.error("Failed to fetch prescription stats", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const navigateToPrescriptions = () => {
    router.push('/prescriptions')
  }
  
  const navigateToPending = () => {
    router.push('/prescriptions/pending')
  }
  
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border p-2 rounded-md shadow-md">
          <p className="font-medium">{t(`prescriptions.statuses.${payload[0].name}`)}</p>
          <p className="text-sm">
            {formatNumber(payload[0].value)} {t("prescriptions.prescriptions")}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatPercent(payload[0].payload.percent / 100)}
          </p>
        </div>
      )
    }
    
    return null
  }
  
  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center h-24">
        <FileText className="h-5 w-5 animate-pulse text-primary" />
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <FileText className="h-5 w-5 mr-2 text-primary" />
          <h3 className="font-medium">
            {t("prescriptions.stats_title")}
          </h3>
        </div>
        
        <Button 
          variant="ghost" 
          size="sm" 
          className="h-8 gap-1"
          onClick={navigateToPrescriptions}
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
          {t("prescriptions.view_all")}
        </Button>
      </div>
      
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <FileText className="h-4 w-4 text-primary mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("prescriptions.total")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {formatNumber(stats.total)}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("prescriptions.filled")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {formatNumber(stats.filled)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {formatPercent(stats.filled / stats.total)}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Clock className="h-4 w-4 text-amber-500 mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("prescriptions.pending")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {formatNumber(stats.pending)}
            </div>
            <div className="flex items-center justify-between mt-1">
              <span className="text-xs text-muted-foreground">
                {formatPercent(stats.pending / stats.total)}
              </span>
              
              {stats.pending > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 px-2 text-xs"
                  onClick={navigateToPending}
                >
                  {t("prescriptions.view")}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {settings.showStatuses && stats.statuses.length > 0 && (
        <div>
          {settings.showChart ? (
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.statuses}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                    nameKey="name"
                    label={({ name, percent }) => `${t(`prescriptions.statuses.${name}`)} ${(percent * 100).toFixed(0)}%`}
                  >
                    {stats.statuses.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="space-y-2 mt-2">
              {stats.statuses.map((status) => (
                <div key={status.name} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center">
                      {status.name === 'filled' && (
                        <CheckCircle className="h-3 w-3 text-green-500 mr-1.5" />
                      )}
                      {status.name === 'pending' && (
                        <Clock className="h-3 w-3 text-amber-500 mr-1.5" />
                      )}
                      {status.name === 'expired' && (
                        <AlertCircle className="h-3 w-3 text-red-500 mr-1.5" />
                      )}
                      <span>{t(`prescriptions.statuses.${status.name}`)}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium mr-1">
                        {formatNumber(status.count)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatPercent(status.percent / 100)}
                      </span>
                    </div>
                  </div>
                  <Progress 
                    value={status.percent} 
                    className="h-1.5"
                    indicatorClassName={
                      status.name === 'filled' 
                        ? 'bg-green-500' 
                        : status.name === 'pending' 
                          ? 'bg-amber-500' 
                          : 'bg-red-500'
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      
      <div>
        <div className="flex items-center mb-2">
          <PieChartIcon className="h-4 w-4 mr-1 text-primary" />
          <h4 className="text-sm font-medium">
            {t("prescriptions.by_doctor")}
          </h4>
        </div>
        
        <div className="space-y-2">
          {stats.byDoctor.slice(0, 5).map((doctor) => (
            <div key={doctor.name} className="flex items-center justify-between text-sm">
              <span className="truncate max-w-[70%]">{doctor.name}</span>
              <div className="flex items-center">
                <span className="font-medium mr-1">
                  {formatNumber(doctor.count)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatPercent(doctor.percent / 100)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
