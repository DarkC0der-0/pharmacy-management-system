"use client"

import React, { useState, useEffect } from "react"
import { useLanguage } from "@/context/language-context"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Bell, CheckCircle, AlertCircle, InfoIcon } from "lucide-react"
import { NotificationsSettings } from "../widget-container"

interface Notification {
  id: string
  title: string
  message: string
  timestamp: string
  read: boolean
  type: "info" | "warning" | "success" | "error"
  category?: string
}

interface NotificationsProps {
  settings: NotificationsSettings
}

export default function Notifications({ settings }: NotificationsProps) {
  const { t } = useLanguage()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  // Filter notifications based on settings
  const filteredNotifications = notifications
    .filter(notification => !settings.showUnread || !notification.read)
    .filter(notification => !settings.categories?.length || !notification.category || settings.categories.includes(notification.category))
    .slice(0, settings.limit || 5)

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        // In a real app, this would fetch from an API
        // For now, we'll use mock data
        const mockNotifications: Notification[] = [
          {
            id: "1",
            title: t("notifications.low_stock"),
            message: t("notifications.low_stock_message", { product: "Amoxicillin 500mg" }),
            timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
            read: false,
            type: "warning",
            category: "inventory"
          },
          {
            id: "2",
            title: t("notifications.prescription_ready"),
            message: t("notifications.prescription_ready_message", { prescription: "RX-12345" }),
            timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
            read: false,
            type: "success",
            category: "prescriptions"
          },
          {
            id: "3",
            title: t("notifications.system_update"),
            message: t("notifications.system_update_message"),
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
            read: true,
            type: "info",
            category: "system"
          },
          {
            id: "4",
            title: t("notifications.payment_failed"),
            message: t("notifications.payment_failed_message", { customer: "John Doe" }),
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
            read: false,
            type: "error",
            category: "billing"
          },
          {
            id: "5",
            title: t("notifications.new_order"),
            message: t("notifications.new_order_message", { order: "ORD-5678" }),
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
            read: true,
            type: "info",
            category: "orders"
          }
        ]
        
        setNotifications(mockNotifications)
        setLoading(false)
      } catch (error) {
        console.error("Failed to fetch notifications:", error)
        setLoading(false)
      }
    }

    fetchNotifications()
  }, [t])

  // Format relative time
  const formatRelativeTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return t("time.just_now")
    if (diffMins < 60) return t("time.minutes_ago", { count: diffMins })
    
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return t("time.hours_ago", { count: diffHours })
    
    const diffDays = Math.floor(diffHours / 24)
    return t("time.days_ago", { count: diffDays })
  }

  // Get icon based on notification type
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "warning":
        return <AlertCircle className="h-5 w-5 text-amber-500" />
      case "error":
        return <AlertCircle className="h-5 w-5 text-red-500" />
      default:
        return <InfoIcon className="h-5 w-5 text-blue-500" />
    }
  }

  // Mark notification as read
  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id 
          ? { ...notification, read: true } 
          : notification
      )
    )
  }

  // Mark all as read
  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          <span className="font-medium">{t("notifications.title")}</span>
          {notifications.filter(n => !n.read).length > 0 && (
            <Badge variant="secondary">
              {notifications.filter(n => !n.read).length}
            </Badge>
          )}
        </div>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={markAllAsRead}
          disabled={!notifications.some(n => !n.read)}
        >
          {t("notifications.mark_all_read")}
        </Button>
      </div>

      {filteredNotifications.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <p>{t("notifications.no_notifications")}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredNotifications.map((notification) => (
            <Card 
              key={notification.id} 
              className={`cursor-pointer transition-colors ${notification.read ? 'bg-background' : 'bg-muted/30'}`}
              onClick={() => markAsRead(notification.id)}
            >
              <CardContent className="p-3">
                <div className="flex gap-3">
                  <div className="mt-0.5">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <h4 className="font-medium text-sm">{notification.title}</h4>
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeTime(notification.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {notification.message}
                    </p>
                    {notification.category && (
                      <Badge variant="outline" className="mt-2 text-xs">
                        {notification.category}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      
      <div className="text-center">
        <Button variant="link" size="sm">
          {t("notifications.view_all")}
        </Button>
      </div>
    </div>
  )
}
