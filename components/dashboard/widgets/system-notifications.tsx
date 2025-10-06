"use client"

import React, { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/language-context"
import { Bell, AlertTriangle, Info, CheckCircle, Clock, X } from "lucide-react"
import { logger } from "@/lib/logger"
import { formatDateTime } from "@/lib/formatters"

interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'warning' | 'success' | 'error'
  timestamp: string
  read: boolean
}

interface SystemNotificationsProps {
  settings: {
    showAll: boolean
    limit: number
  }
}

export default function SystemNotifications({ settings }: SystemNotificationsProps) {
  const { t } = useLanguage()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showAll, setShowAll] = useState(settings.showAll || false)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const types: Notification['type'][] = ['info', 'warning', 'success', 'error']
        const mockTitles = {
          info: [
            "System update scheduled",
            "New feature available",
            "Maintenance complete"
          ],
          warning: [
            "Low stock alert",
            "License expiring soon",
            "Backup pending"
          ],
          success: [
            "Backup completed",
            "Report generated",
            "Integration successful"
          ],
          error: [
            "Sync failed",
            "Connection error",
            "Process interrupted"
          ]
        }
        
        const mockData: Notification[] = Array.from({ length: 10 }, (_, i) => {
          const type = types[Math.floor(Math.random() * types.length)]
          const hoursAgo = Math.floor(Math.random() * 48)
          const date = new Date()
          date.setHours(date.getHours() - hoursAgo)
          
          return {
            id: `notif-${i + 1}`,
            title: mockTitles[type][Math.floor(Math.random() * mockTitles[type].length)],
            message: `This is a sample ${type} notification message with ID ${i + 1}.`,
            type,
            timestamp: date.toISOString(),
            read: Math.random() > 0.3 // 70% chance of being read
          }
        })
        
        // Sort by timestamp (newest first)
        mockData.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        
        setNotifications(mockData)
      } catch (error) {
        logger.error("Failed to fetch system notifications", { 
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
        return <AlertTriangle className="h-4 w-4 text-amber-500" />
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-500" />
    }
  }
  
  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    )
  }
  
  const filteredNotifications = showAll 
    ? notifications 
    : notifications.filter(notif => !notif.read)
  
  const displayNotifications = filteredNotifications.slice(0, settings.limit || 5)
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-24">
        <Bell className="h-5 w-5 animate-pulse text-muted-foreground" />
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="sm" 
            className={showAll ? "" : "text-primary"}
            onClick={() => setShowAll(false)}
          >
            {t("notifications.unread")}
            {!showAll && notifications.filter(n => !n.read).length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {notifications.filter(n => !n.read).length}
              </Badge>
            )}
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            className={showAll ? "text-primary" : ""}
            onClick={() => setShowAll(true)}
          >
            {t("notifications.all")}
          </Button>
        </div>
      </div>
      
      <div className="space-y-2">
        {displayNotifications.length > 0 ? (
          displayNotifications.map((notification) => (
            <div 
              key={notification.id} 
              className={`p-3 border rounded-md ${notification.read ? 'bg-card' : 'bg-accent/10'} relative`}
            >
              <div className="flex space-x-3">
                <div className="mt-0.5">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="flex-1">
                  <div className="font-medium">{notification.title}</div>
                  <div className="text-sm text-muted-foreground">{notification.message}</div>
                  <div className="flex items-center mt-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 mr-1" />
                    {formatDateTime(notification.timestamp)}
                  </div>
                </div>
                {!notification.read && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6 absolute top-2 right-2"
                    onClick={() => markAsRead(notification.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            {showAll 
              ? t("notifications.no_notifications") 
              : t("notifications.no_unread")}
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
    </div>
  )
}
