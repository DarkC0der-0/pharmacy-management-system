"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  FileWarning,
  Calendar,
  ArrowUpRight
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { logger } from "@/lib/logger"
import { formatDate, formatPercent } from "@/lib/formatters"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"

interface ComplianceMonitoringProps {
  settings: {
    showDetails: boolean
    showUpcoming: boolean
    period: 'weekly' | 'monthly' | 'quarterly'
  }
}

interface ComplianceItem {
  id: string
  name: string
  category: 'regulatory' | 'safety' | 'quality' | 'operational'
  status: 'compliant' | 'non_compliant' | 'pending' | 'expired'
  dueDate: string
  lastChecked?: string
  risk: 'low' | 'medium' | 'high' | 'critical'
}

interface ComplianceStats {
  total: number
  compliant: number
  nonCompliant: number
  pending: number
  expired: number
  complianceRate: number
  byCategory: {
    name: string
    compliant: number
    total: number
    rate: number
  }[]
  upcomingDeadlines: ComplianceItem[]
  recentIssues: ComplianceItem[]
}

export default function ComplianceMonitoring({ settings }: ComplianceMonitoringProps) {
  const { t } = useLanguage()
  const router = useRouter()
  const [stats, setStats] = useState<ComplianceStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const complianceItems: ComplianceItem[] = []
        
        const complianceNames = {
          regulatory: [
            'DEA License Renewal',
            'State Board Inspection',
            'Controlled Substance Inventory',
            'HIPAA Compliance Audit',
            'Pharmacy License Renewal'
          ],
          safety: [
            'Fire Safety Inspection',
            'Emergency Protocol Review',
            'Staff Safety Training',
            'Hazardous Material Handling',
            'Workplace Safety Assessment'
          ],
          quality: [
            'Medication Error Review',
            'Patient Satisfaction Survey',
            'Quality Assurance Audit',
            'Prescription Accuracy Check',
            'Dispensing Process Review'
          ],
          operational: [
            'Inventory Management Audit',
            'Staff Certification Review',
            'Equipment Maintenance Check',
            'Software System Update',
            'Operational Efficiency Review'
          ]
        }
        
        // Generate compliance items
        Object.entries(complianceNames).forEach(([category, names]) => {
          names.forEach((name, index) => {
            const now = new Date()
            
            // Generate due dates (some in past, some in future)
            const dueDate = new Date()
            const dayOffset = Math.floor(Math.random() * 60) - 30 // -30 to +30 days
            dueDate.setDate(now.getDate() + dayOffset)
            
            // Generate last checked date (for some items)
            const lastChecked = Math.random() > 0.3 
              ? new Date(now.getTime() - Math.floor(Math.random() * 30 * 86400000))
              : undefined
            
            // Determine status based on due date and random factors
            let status: 'compliant' | 'non_compliant' | 'pending' | 'expired'
            
            if (dueDate < now) {
              // Past due date
              status = Math.random() > 0.4 ? 'expired' : 'compliant'
            } else {
              // Future due date
              if (Math.random() > 0.7) {
                status = 'non_compliant'
              } else if (Math.random() > 0.5) {
                status = 'pending'
              } else {
                status = 'compliant'
              }
            }
            
            // Determine risk level
            const riskLevels: ('low' | 'medium' | 'high' | 'critical')[] = ['low', 'medium', 'high', 'critical']
            const riskDistribution = [0.4, 0.3, 0.2, 0.1] // 40% low, 30% medium, 20% high, 10% critical
            
            let risk: 'low' | 'medium' | 'high' | 'critical'
            const rand = Math.random()
            let cumulative = 0
            
            for (let i = 0; i < riskDistribution.length; i++) {
              cumulative += riskDistribution[i]
              if (rand <= cumulative) {
                risk = riskLevels[i]
                break
              }
            }
            
            // Default to low if something went wrong
            risk = risk || 'low'
            
            complianceItems.push({
              id: `compliance-${category}-${index}`,
              name,
              category: category as any,
              status,
              dueDate: dueDate.toISOString(),
              lastChecked: lastChecked?.toISOString(),
              risk
            })
          })
        })
        
        // Calculate statistics
        const total = complianceItems.length
        const compliant = complianceItems.filter(item => item.status === 'compliant').length
        const nonCompliant = complianceItems.filter(item => item.status === 'non_compliant').length
        const pending = complianceItems.filter(item => item.status === 'pending').length
        const expired = complianceItems.filter(item => item.status === 'expired').length
        const complianceRate = (compliant / total) * 100
        
        // Calculate by category
        const categories = ['regulatory', 'safety', 'quality', 'operational']
        const byCategory = categories.map(category => {
          const categoryItems = complianceItems.filter(item => item.category === category)
          const categoryTotal = categoryItems.length
          const categoryCompliant = categoryItems.filter(item => item.status === 'compliant').length
          const rate = (categoryCompliant / categoryTotal) * 100
          
          return {
            name: category,
            compliant: categoryCompliant,
            total: categoryTotal,
            rate
          }
        })
        
        // Get upcoming deadlines (sorted by due date)
        const upcomingDeadlines = complianceItems
          .filter(item => new Date(item.dueDate) > new Date() && item.status !== 'compliant')
          .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
          .slice(0, 5)
        
        // Get recent issues (non-compliant or expired, sorted by risk)
        const recentIssues = complianceItems
          .filter(item => item.status === 'non_compliant' || item.status === 'expired')
          .sort((a, b) => {
            const riskOrder = { critical: 0, high: 1, medium: 2, low: 3 }
            return riskOrder[a.risk] - riskOrder[b.risk]
          })
          .slice(0, 5)
        
        const mockData: ComplianceStats = {
          total,
          compliant,
          nonCompliant,
          pending,
          expired,
          complianceRate,
          byCategory,
          upcomingDeadlines,
          recentIssues
        }
        
        setStats(mockData)
      } catch (error) {
        logger.error("Failed to fetch compliance stats", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const navigateToCompliance = () => {
    router.push('/compliance')
  }
  
  const navigateToComplianceItem = (id: string) => {
    router.push(`/compliance/${id}`)
  }
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'text-green-500 border-green-200 bg-green-50'
      case 'non_compliant': return 'text-red-500 border-red-200 bg-red-50'
      case 'pending': return 'text-amber-500 border-amber-200 bg-amber-50'
      case 'expired': return 'text-red-500 border-red-200 bg-red-50'
      default: return ''
    }
  }
  
  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical': return 'text-red-500 border-red-200 bg-red-50'
      case 'high': return 'text-amber-500 border-amber-200 bg-amber-50'
      case 'medium': return 'text-blue-500 border-blue-200 bg-blue-50'
      case 'low': return 'text-green-500 border-green-200 bg-green-50'
      default: return ''
    }
  }
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant': 
        return <CheckCircle2 className="h-4 w-4 text-green-500" />
      case 'non_compliant': 
        return <XCircle className="h-4 w-4 text-red-500" />
      case 'pending': 
        return <AlertTriangle className="h-4 w-4 text-amber-500" />
      case 'expired': 
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      default: 
        return null
    }
  }
  
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'regulatory': 
        return <FileWarning className="h-4 w-4 text-blue-500" />
      case 'safety': 
        return <ShieldCheck className="h-4 w-4 text-green-500" />
      case 'quality': 
        return <CheckCircle2 className="h-4 w-4 text-amber-500" />
      case 'operational': 
        return <Calendar className="h-4 w-4 text-purple-500" />
      default: 
        return null
    }
  }
  
  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center h-24">
        <ShieldCheck className="h-5 w-5 animate-pulse text-primary" />
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <ShieldCheck className="h-5 w-5 mr-2 text-primary" />
          <h3 className="font-medium">
            {t("compliance.monitoring")}
          </h3>
        </div>
        
        <Button 
          variant="ghost" 
          size="sm" 
          className="h-8 gap-1"
          onClick={navigateToCompliance}
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
          {t("compliance.view_all")}
        </Button>
      </div>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <ShieldCheck className="h-4 w-4 text-primary mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("compliance.overall_rate")}
              </div>
            </div>
            <div className="text-xl font-bold">
              {formatPercent(stats.complianceRate / 100)}
            </div>
          </div>
          
          <Progress 
            value={stats.complianceRate} 
            className="h-2 mt-2"
            indicatorClassName={
              stats.complianceRate >= 90 
                ? 'bg-green-500' 
                : stats.complianceRate >= 70 
                  ? 'bg-amber-500' 
                  : 'bg-red-500'
            }
          />
          
          <div className="grid grid-cols-4 gap-2 mt-3">
            <div className="text-center">
              <div className="text-xs text-muted-foreground">
                {t("compliance.total")}
              </div>
              <div className="font-medium">
                {stats.total}
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-xs text-green-500">
                {t("compliance.compliant")}
              </div>
              <div className="font-medium">
                {stats.compliant}
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-xs text-amber-500">
                {t("compliance.pending")}
              </div>
              <div className="font-medium">
                {stats.pending}
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-xs text-red-500">
                {t("compliance.non_compliant")}
              </div>
              <div className="font-medium">
                {stats.nonCompliant + stats.expired}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {settings.showDetails && stats.byCategory.length > 0 && (
        <div>
          <div className="flex items-center mb-2">
            <FileWarning className="h-4 w-4 mr-1 text-primary" />
            <h4 className="text-sm font-medium">
              {t("compliance.by_category")}
            </h4>
          </div>
          
          <div className="space-y-2">
            {stats.byCategory.map((category) => (
              <div key={category.name} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center">
                    {getCategoryIcon(category.name)}
                    <span className="ml-1.5">
                      {t(`compliance.categories.${category.name}`)}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="font-medium mr-1">
                      {category.compliant}/{category.total}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatPercent(category.rate / 100)}
                    </span>
                  </div>
                </div>
                <Progress 
                  value={category.rate} 
                  className="h-1.5"
                  indicatorClassName={
                    category.rate >= 90 
                      ? 'bg-green-500' 
                      : category.rate >= 70 
                        ? 'bg-amber-500' 
                        : 'bg-red-500'
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}
      
      {settings.showUpcoming && stats.upcomingDeadlines.length > 0 && (
        <div>
          <div className="flex items-center mb-2">
            <Calendar className="h-4 w-4 mr-1 text-primary" />
            <h4 className="text-sm font-medium">
              {t("compliance.upcoming_deadlines")}
            </h4>
          </div>
          
          <div className="space-y-2">
            {stats.upcomingDeadlines.map((item) => (
              <div 
                key={item.id}
                className="flex items-center justify-between p-2 rounded-md hover:bg-muted cursor-pointer"
                onClick={() => navigateToComplianceItem(item.id)}
              >
                <div className="flex items-center min-w-0">
                  {getCategoryIcon(item.category)}
                  <div className="ml-2 truncate">
                    <div className="text-sm font-medium truncate">
                      {item.name}
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3 mr-1" />
                      {formatDate(item.dueDate, { dateStyle: 'medium' })}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 ml-2">
                  <Badge 
                    variant="outline" 
                    className={`text-[10px] h-4 ${getRiskColor(item.risk)}`}
                  >
                    {t(`compliance.risks.${item.risk}`)}
                  </Badge>
                  
                  {getStatusIcon(item.status)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {stats.recentIssues.length > 0 && (
        <div>
          <div className="flex items-center mb-2">
            <AlertTriangle className="h-4 w-4 mr-1 text-red-500" />
            <h4 className="text-sm font-medium">
              {t("compliance.issues")}
            </h4>
          </div>
          
          <div className="space-y-2">
            {stats.recentIssues.map((item) => (
              <div 
                key={item.id}
                className="flex items-center justify-between p-2 rounded-md hover:bg-muted cursor-pointer"
                onClick={() => navigateToComplianceItem(item.id)}
              >
                <div className="flex items-center min-w-0">
                  {getCategoryIcon(item.category)}
                  <div className="ml-2 truncate">
                    <div className="text-sm font-medium truncate">
                      {item.name}
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Badge 
                        variant="outline" 
                        className={`mr-1 text-[10px] h-4 ${getStatusColor(item.status)}`}
                      >
                        {t(`compliance.statuses.${item.status}`)}
                      </Badge>
                      {t(`compliance.categories.${item.category}`)}
                    </div>
                  </div>
                </div>
                
                <Badge 
                  variant="outline" 
                  className={`text-[10px] h-4 ${getRiskColor(item.risk)}`}
                >
                  {t(`compliance.risks.${item.risk}`)}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
