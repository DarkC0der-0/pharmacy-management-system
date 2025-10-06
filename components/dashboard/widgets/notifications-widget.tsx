"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/context/language-context"
import { 
  Bell, 
  AlertCircle, 
  Info, 
  CheckCircle, 
  Clock,
  X,
  ChevronRight,
  Filter
} from "lucide-react"
import { logger } from "@/lib/logger"
import { formatRelativeTime } from "@/lib/formatters"

interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'warning' | 'error' | 'success'
  timestamp: string
  read: boolean
  source: string
  actionUrl?: string
}

interface NotificationsWidgetProps {
  settings: {
    limit: number
    showUnreadOnly: boolean
    types: string[]
  }
}

export default function NotificationsWidget({ settings }: NotificationsWidgetProps) {
  const { t } = useLanguage()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<string | null>(null)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const notificationTypes: Notification['type'][] = ['info', 'warning', 'error', 'success']
        const sources = ['system', 'inventory', 'prescriptions', 'sales', 'users']
        
        const mockData: Notification[] = Array.from({ length: 20 }, (_, i) => {
          const type = notificationTypes[Math.floor(Math.random() * notificationTypes.length)]
          const source = sources[Math.floor(Math.random() * sources.length)]
          
          const minutesAgo = Math.floor(Math.random() * 120)
          const timestamp = new Date()
          timestamp.setMinutes(timestamp.getMinutes() - minutesAgo)
          
          return {
            id: `notification-${i + 1000}`,
            title: `${type.charAt(0).toUpperCase() + type.slice(1)} Notification ${i + 1}`,
            message: `This is a ${type} notification from ${source}. It contains important information that you should be aware of.`,
            type,
            timestamp: timestamp.toISOString(),
            read: Math.random() > 0.3,
            source,
            actionUrl: Math.random() > 0.5 ? `/${source}` : undefined
          }
        })
        
        // Sort by timestamp (newest first)
        mockData.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        
        setNotifications(mockData)
      } catch (error) {
        logger.error("Failed to fetch notifications", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'info':
        return <Info className="h-4 w-4 text-blue-500" />
      case 'warning':
        return <AlertCircle className="h-4 w-4 text-amber-500" />
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      default:
        return <Bell className="h-4 w-4 text-primary" />
    }
  }
  
  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'info':
        return 'border-blue-200 bg-blue-50'
      case 'warning':
        return 'border-amber-200 bg-amber-50'
      case 'error':
        return 'border-red-200 bg-red-50'
      case 'success':
        return 'border-green-200 bg-green-50'
      default:
        return 'border-gray-200 bg-gray-50'
    }
  }
  
  const markAsRead = (id: string) => {
    setNotifications(notifications.map(notification => 
      notification.id === id 
        ? { ...notification, read: true } 
        : notification
    ))
  }
  
  const toggleFilter = (type: string) => {
    if (filter === type) {
      setFilter(null)
    } else {
      setFilter(type)
    }
  }
  
  // Filter notifications based on settings and current filter
  let filteredNotifications = notifications
  
  if (settings.showUnreadOnly) {
    filteredNotifications = filteredNotifications.filter(n => !n.read)
  }
  
  if (settings.types && settings.types.length > 0) {
    filteredNotifications = filteredNotifications.filter(n => settings.types.includes(n.type))
  }
  
  if (filter) {
    filteredNotifications = filteredNotifications.filter(n => n.type === filter)
  }
  
  const displayNotifications = filteredNotifications.slice(0, settings.limit || 5)
  
  const unreadCount = notifications.filter(n => !n.read).length
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-24">
        <Bell className="h-5 w-5 animate-pulse text-primary" />
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Bell className="h-5 w-5 mr-2 text-primary" />
          <h3 className="font-medium">
            {t("notifications.title")}
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2">
                {unreadCount}
              </Badge>
            )}
          </h3>
        </div>
        
        <div className="flex items-center space-x-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className={`h-6 w-6 ${filter === 'info' ? 'bg-blue-100' : ''}`}
            onClick={() => toggleFilter('info')}
          >
            <Info className="h-3 w-3 text-blue-500" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className={`h-6 w-6 ${filter === 'warning' ? 'bg-amber-100' : ''}`}
            onClick={() => toggleFilter('warning')}
          >
            <AlertCircle className="h-3 w-3 text-amber-500" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className={`h-6 w-6 ${filter === 'error' ? 'bg-red-100' : ''}`}
            onClick={() => toggleFilter('error')}
          >
            <AlertCircle className="h-3 w-3 text-red-500" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className={`h-6 w-6 ${filter === 'success' ? 'bg-green-100' : ''}`}
            onClick={() => toggleFilter('success')}
          >
            <CheckCircle className="h-3 w-3 text-green-500" />
          </Button>
        </div>
      </div>
      
      <div className="space-y-2">
        {displayNotifications.length > 0 ? (
          displayNotifications.map((notification) => (
            <div 
              key={notification.id} 
              className={`p-3 border rounded-md ${notification.read ? 'bg-card' : getNotificationColor(notification.type)}`}
            >
              <div className="flex items-start">
                <div className="mt-0.5">
                  {getNotificationIcon(notification.type)}
                </div>
                
                <div className="ml-3 flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-sm">
                      {notification.title}
                    </h4>
                    
                    {!notification.read && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6 -mr-1"
                        onClick={() => markAsRead(notification.id)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                  
                  <p className="text-sm text-muted-foreground mt-1">
                    {notification.message}
                  </p>
                  
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatRelativeTime(notification.timestamp)}
                    </div>
                    
                    {notification.actionUrl && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-6 px-2 text-xs"
                      >
                        {t("notifications.view")}
                        <ChevronRight className="h-3 w-3 ml-1" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            {filter 
              ? t("notifications.no_filtered_notifications") 
              : settings.showUnreadOnly 
                ? t("notifications.no_unread_notifications")
                : t("notifications.no_notifications")
            }
          </div>
        )}
      </div>
      
      {filteredNotifications.length > settings.limit && (
        <div className="text-xs text-muted-foreground text-right">
          {t("common.showing_x_of_y", { 
            x: settings.limit.toString(), 
            y: filteredNotifications.length.toString() 
          })}
        </div>
      )}
      
      <div className="flex justify-center">
        <Button variant="outline" size="sm" className="w-full">
          {t("notifications.view_all")}
        </Button>
      </div>
    </div>
  )
}
