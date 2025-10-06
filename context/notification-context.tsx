"use client"

import React, { createContext, useContext, useState, useCallback } from "react"
import { v4 as uuidv4 } from "uuid"
import { Toast } from "@/components/ui/toast"
import { Toaster } from "@/components/ui/toaster"

export type NotificationType = "success" | "error" | "warning" | "info"

export interface Notification {
  id: string
  title: string
  description?: string
  type: NotificationType
  duration?: number
}

interface NotificationContextType {
  notifications: Notification[]
  showNotification: (notification: Omit<Notification, "id">) => void
  dismissNotification: (id: string) => void
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([])

  const showNotification = useCallback((notification: Omit<Notification, "id">) => {
    const id = uuidv4()
    const newNotification = { ...notification, id }
    
    setNotifications((prev) => [...prev, newNotification])
    
    if (notification.duration !== Infinity) {
      setTimeout(() => {
        dismissNotification(id)
      }, notification.duration || 5000)
    }
    
    return id
  }, [])

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((notification) => notification.id !== id))
  }, [])

  return (
    <NotificationContext.Provider value={{ notifications, showNotification, dismissNotification }}>
      {children}
      <Toaster />
    </NotificationContext.Provider>
  )
}

export function useNotification() {
  const context = useContext(NotificationContext)
  
  if (context === undefined) {
    throw new Error("useNotification must be used within a NotificationProvider")
  }
  
  return context
}
