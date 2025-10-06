"use client"

import React, { useState, useEffect } from "react"
import { useLanguage } from "@/context/language-context"
import { 
  CheckCircle, 
  AlertCircle, 
  XCircle, 
  AlertTriangle,
  RefreshCw,
  Server,
  Database,
  Globe,
  HardDrive,
  Cpu,
  Clock
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { logger } from "@/lib/logger"
import { formatRelativeTime } from "@/lib/formatters"

interface SystemComponent {
  id: string
  name: string
  status: 'operational' | 'degraded' | 'outage' | 'maintenance'
  lastChecked: string
  details?: string
  icon: React.ReactNode
  metrics?: {
    usage?: number
    responseTime?: number
    uptime?: number
  }
}

interface SystemStatusProps {
  settings: {
    showDetails: boolean
    showMetrics: boolean
    refreshInterval: number
  }
}

export default function SystemStatus({ settings }: SystemStatusProps) {
  const { t } = useLanguage()
  const [components, setComponents] = useState<SystemComponent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  
  const fetchStatus = async () => {
    try {
      setIsLoading(true)
      
      // In a real implementation, this would fetch from an API
      // For now, we'll generate mock data
      
      const mockComponents: SystemComponent[] = [
        {
          id: 'database',
          name: t("systemStatus.database"),
          status: Math.random() > 0.9 ? 'degraded' : 'operational',
          lastChecked: new Date().toISOString(),
          details: t("systemStatus.database_details"),
          icon: <Database className="h-4 w-4" />,
          metrics: {
            usage: Math.floor(Math.random() * 60) + 20,
            responseTime: Math.floor(Math.random() * 100) + 10,
            uptime: 99.98
          }
        },
        {
          id: 'api',
          name: t("systemStatus.api"),
          status: Math.random() > 0.95 ? 'outage' : 'operational',
          lastChecked: new Date().toISOString(),
          details: t("systemStatus.api_details"),
          icon: <Server className="h-4 w-4" />,
          metrics: {
            usage: Math.floor(Math.random() * 40) + 30,
            responseTime: Math.floor(Math.random() * 200) + 50,
            uptime: 99.95
          }
        },
        {
          id: 'web',
          name: t("systemStatus.web"),
          status: 'operational',
          lastChecked: new Date().toISOString(),
          details: t("systemStatus.web_details"),
          icon: <Globe className="h-4 w-4" />,
          metrics: {
            usage: Math.floor(Math.random() * 30) + 20,
            responseTime: Math.floor(Math.random() * 150) + 30,
            uptime: 99.99
          }
        },
        {
          id: 'storage',
          name: t("systemStatus.storage"),
          status: Math.random() > 0.85 ? 'maintenance' : 'operational',
          lastChecked: new Date().toISOString(),
          details: t("systemStatus.storage_details"),
          icon: <HardDrive className="h-4 w-4" />,
          metrics: {
            usage: Math.floor(Math.random() * 70) + 20,
            uptime: 99.97
          }
        },
        {
          id: 'processing',
          name: t("systemStatus.processing"),
          status: 'operational',
          lastChecked: new Date().toISOString(),
          details: t("systemStatus.processing_details"),
          icon: <Cpu className="h-4 w-4" />,
          metrics: {
            usage: Math.floor(Math.random() * 50) + 10,
            responseTime: Math.floor(Math.random() * 80) + 20,
            uptime: 99.96
          }
        }
      ]
      
      setComponents(mockComponents)
      setLastUpdated(new Date())
    } catch (error) {
      logger.error("Failed to fetch system status", { 
        module: "dashboard", 
        metadata: { error } 
      })
    } finally {
      setIsLoading(false)
    }
  }
  
  useEffect(() => {
    fetchStatus()
    
    // Set up refresh interval if specified
    if (settings.refreshInterval > 0) {
      const interval = setInterval(() => {
        fetchStatus()
      }, settings.refreshInterval * 1000)
      
      return () => clearInterval(interval)
    }
  }, [settings.refreshInterval])
  
  const getStatusIcon = (status: SystemComponent['status']) => {
    switch (status) {
      case 'operational':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'degraded':
        return <AlertTriangle className="h-4 w-4 text-amber-500" />
      case 'outage':
        return <XCircle className="h-4 w-4 text-red-500" />
      case 'maintenance':
        return <AlertCircle className="h-4 w-4 text-blue-500" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />
    }
  }
  
  const getStatusText = (status: SystemComponent['status']) => {
    return t(`systemStatus.statuses.${status}`)
  }
  
  const getStatusColor = (status: SystemComponent['status']) => {
    switch (status) {
      case 'operational':
        return 'text-green-500 bg-green-50'
      case 'degraded':
        return 'text-amber-500 bg-amber-50'
      case 'outage':
        return 'text-red-500 bg-red-50'
      case 'maintenance':
        return 'text-blue-500 bg-blue-50'
      default:
        return 'text-gray-500 bg-gray-50'
    }
  }
  
  const getProgressColor = (usage: number) => {
    if (usage >= 80) return 'bg-red-500'
    if (usage >= 60) return 'bg-amber-500'
    return 'bg-green-500'
  }
  
  const handleRefresh = () => {
    fetchStatus()
  }
  
  const overallStatus = components.every(c => c.status === 'operational') 
    ? 'operational' 
    : components.some(c => c.status === 'outage') 
      ? 'outage' 
      : components.some(c => c.status === 'degraded') 
        ? 'degraded' 
        : 'maintenance'
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className={`p-1.5 rounded-full mr-2 ${getStatusColor(overallStatus)}`}>
            {getStatusIcon(overallStatus)}
          </div>
          <span className="font-medium">
            {t("systemStatus.overall_status")}: {getStatusText(overallStatus)}
          </span>
        </div>
        
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleRefresh}
          disabled={isLoading}
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
        </Button>
      </div>
      
      <div className="space-y-2">
        {components.map((component) => (
          <div 
            key={component.id} 
            className="p-3 border rounded-md bg-card"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="bg-primary/10 p-1 rounded-md mr-2">
                  {component.icon}
                </div>
                <span className="font-medium">{component.name}</span>
              </div>
              
              <div className={`px-2 py-1 rounded-md text-xs font-medium ${getStatusColor(component.status)}`}>
                {getStatusText(component.status)}
              </div>
            </div>
            
            {settings.showDetails && component.details && (
              <div className="text-sm text-muted-foreground mt-2">
                {component.details}
              </div>
            )}
            
            {settings.showMetrics && component.metrics && (
              <div className="mt-3 space-y-2">
                {component.metrics.usage !== undefined && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        {t("systemStatus.usage")}
                      </span>
                      <span className="font-medium">
                        {component.metrics.usage}%
                      </span>
                    </div>
                    <Progress 
                      value={component.metrics.usage} 
                      className="h-1.5"
                      indicatorClassName={getProgressColor(component.metrics.usage)}
                    />
                  </div>
                )}
                
                {component.metrics.responseTime !== undefined && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      {t("systemStatus.response_time")}
                    </span>
                    <span className="font-medium">
                      {component.metrics.responseTime}ms
                    </span>
                  </div>
                )}
                
                {component.metrics.uptime !== undefined && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      {t("systemStatus.uptime")}
                    </span>
                    <span className="font-medium">
                      {component.metrics.uptime}%
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      
      {lastUpdated && (
        <div className="flex items-center justify-end text-xs text-muted-foreground">
          <Clock className="h-3 w-3 mr-1" />
          {t("systemStatus.last_updated")}: {formatRelativeTime(lastUpdated.toISOString())}
        </div>
      )}
    </div>
  )
}
