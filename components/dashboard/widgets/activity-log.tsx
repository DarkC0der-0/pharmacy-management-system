"use client"

import React, { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/language-context"
import { 
  Activity, 
  Clock, 
  User, 
  ShoppingCart, 
  FileText, 
  Package, 
  Settings, 
  UserPlus,
  Pill,
  LogIn,
  LogOut,
  RefreshCw,
  Trash2,
  Edit,
  Plus
} from "lucide-react"
import { logger } from "@/lib/logger"
import { formatRelativeTime } from "@/lib/formatters"

interface ActivityItem {
  id: string
  type: 'login' | 'logout' | 'sale' | 'prescription' | 'inventory' | 'customer' | 'setting' | 'product' | 'other'
  action: string
  user: {
    id: string
    name: string
    role: string
  }
  timestamp: string
  details?: string
  metadata?: Record<string, any>
}

interface ActivityLogProps {
  settings: {
    limit: number
    types: string[]
    showUser: boolean
  }
}

export default function ActivityLog({ settings }: ActivityLogProps) {
  const { t } = useLanguage()
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const activityTypes: ActivityItem['type'][] = [
          'login', 'logout', 'sale', 'prescription', 'inventory', 
          'customer', 'setting', 'product', 'other'
        ]
        
        const userRoles = ['admin', 'pharmacist', 'cashier']
        
        const actionsByType: Record<ActivityItem['type'], string[]> = {
          login: ['logged in'],
          logout: ['logged out'],
          sale: ['created', 'completed', 'refunded', 'voided'],
          prescription: ['created', 'filled', 'updated', 'delivered'],
          inventory: ['updated', 'counted', 'adjusted'],
          customer: ['created', 'updated', 'deleted'],
          setting: ['changed', 'updated'],
          product: ['added', 'updated', 'deleted', 'restocked'],
          other: ['exported data', 'generated report', 'backed up system']
        }
        
        const mockData: ActivityItem[] = Array.from({ length: 30 }, (_, i) => {
          const type = activityTypes[Math.floor(Math.random() * activityTypes.length)]
          const action = actionsByType[type][Math.floor(Math.random() * actionsByType[type].length)]
          
          const minutesAgo = Math.floor(Math.random() * 120)
          const timestamp = new Date()
          timestamp.setMinutes(timestamp.getMinutes() - minutesAgo)
          
          const userRole = userRoles[Math.floor(Math.random() * userRoles.length)]
          
          return {
            id: `activity-${i + 500}`,
            type,
            action,
            user: {
              id: `user-${Math.floor(Math.random() * 10) + 1}`,
              name: `${userRole.charAt(0).toUpperCase() + userRole.slice(1)} ${Math.floor(Math.random() * 10) + 1}`,
              role: userRole
            },
            timestamp: timestamp.toISOString(),
            details: Math.random() > 0.5 ? `Details for activity ${i + 1}` : undefined,
            metadata: Math.random() > 0.7 ? { 
              itemId: `item-${Math.floor(Math.random() * 1000)}`,
              quantity: Math.floor(Math.random() * 10) + 1
            } : undefined
          }
        })
        
        // Sort by timestamp (newest first)
        mockData.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        
        setActivities(mockData)
      } catch (error) {
        logger.error("Failed to fetch activity log", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'login':
        return <LogIn className="h-4 w-4 text-green-500" />
      case 'logout':
        return <LogOut className="h-4 w-4 text-amber-500" />
      case 'sale':
        return <ShoppingCart className="h-4 w-4 text-blue-500" />
      case 'prescription':
        return <FileText className="h-4 w-4 text-purple-500" />
      case 'inventory':
        return <Package className="h-4 w-4 text-amber-500" />
      case 'customer':
        return <UserPlus className="h-4 w-4 text-indigo-500" />
      case 'setting':
        return <Settings className="h-4 w-4 text-gray-500" />
      case 'product':
        return <Pill className="h-4 w-4 text-cyan-500" />
      default:
        return <Activity className="h-4 w-4 text-primary" />
    }
  }
  
  const getActionIcon = (action: string) => {
    switch (action) {
      case 'created':
      case 'added':
        return <Plus className="h-3 w-3" />
      case 'updated':
      case 'changed':
        return <Edit className="h-3 w-3" />
      case 'deleted':
        return <Trash2 className="h-3 w-3" />
      case 'restocked':
      case 'adjusted':
        return <RefreshCw className="h-3 w-3" />
      default:
        return null
    }
  }
  
  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return { label: t("roles.admin"), variant: "destructive" as const }
      case 'pharmacist':
        return { label: t("roles.pharmacist"), variant: "primary" as const }
      case 'cashier':
        return { label: t("roles.cashier"), variant: "secondary" as const }
      default:
        return { label: role, variant: "outline" as const }
    }
  }
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-24">
        <Activity className="h-5 w-5 animate-pulse text-primary" />
      </div>
    )
  }
  
  // Filter activities based on settings
  const filteredActivities = settings.types && settings.types.length > 0
    ? activities.filter(activity => settings.types.includes(activity.type))
    : activities
  
  const displayActivities = filteredActivities.slice(0, settings.limit || 10)
  
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {displayActivities.length > 0 ? (
          displayActivities.map((activity) => (
            <div 
              key={activity.id} 
              className="p-3 border rounded-md bg-card hover:bg-accent/10 transition-colors"
            >
              <div className="flex items-start">
                <div className="bg-primary/10 p-1.5 rounded-md">
                  {getActivityIcon(activity.type)}
                </div>
                
                <div className="ml-3 flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <span className="font-medium">
                        {t(`activity.types.${activity.type}`)}
                      </span>
                      {getActionIcon(activity.action) && (
                        <span className="ml-1 bg-muted rounded-full p-0.5">
                          {getActionIcon(activity.action)}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatRelativeTime(activity.timestamp)}
                    </div>
                  </div>
                  
                  <div className="text-sm text-muted-foreground mt-1">
                    {activity.action} {activity.details && `- ${activity.details}`}
                  </div>
                  
                  {settings.showUser && (
                    <div className="flex items-center mt-2">
                      <User className="h-3 w-3 mr-1 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground mr-1">
                        {activity.user.name}
                      </span>
                      <Badge 
                        variant={getRoleBadge(activity.user.role).variant} 
                        className="text-[10px] px-1 py-0 h-4"
                      >
                        {getRoleBadge(activity.user.role).label}
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            {t("activity.no_activities")}
          </div>
        )}
      </div>
      
      {filteredActivities.length > settings.limit && (
        <div className="text-xs text-muted-foreground text-right">
          {t("common.showing_x_of_y", { 
            x: settings.limit.toString(), 
            y: filteredActivities.length.toString() 
          })}
        </div>
      )}
      
      <div className="flex justify-center">
        <Button variant="outline" size="sm" className="w-full">
          {t("activity.view_all")}
        </Button>
      </div>
    </div>
  )
}
