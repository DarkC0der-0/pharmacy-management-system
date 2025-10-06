"use client"

import React, { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/language-context"
import { Calendar, Clock, Users, MapPin, Plus } from "lucide-react"
import { logger } from "@/lib/logger"
import { formatDate, formatTime } from "@/lib/formatters"

interface CalendarEvent {
  id: string
  title: string
  date: string
  startTime: string
  endTime: string
  type: 'meeting' | 'delivery' | 'inventory' | 'training' | 'other'
  location: string
  attendees: string[]
}

interface CalendarEventsProps {
  settings: {
    days: number
    showLocation: boolean
  }
}

export default function CalendarEvents({ settings }: CalendarEventsProps) {
  const { t } = useLanguage()
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const eventTypes: CalendarEvent['type'][] = ['meeting', 'delivery', 'inventory', 'training', 'other']
        const locations = ["Main Office", "Conference Room", "Warehouse", "Training Center", "Virtual"]
        
        const mockData: CalendarEvent[] = Array.from({ length: 15 }, (_, i) => {
          // Generate dates within the next 14 days
          const daysAhead = Math.floor(Math.random() * 14)
          const date = new Date()
          date.setDate(date.getDate() + daysAhead)
          
          // Generate random time
          const hour = Math.floor(Math.random() * 8) + 9 // 9 AM to 5 PM
          const minute = Math.floor(Math.random() * 4) * 15 // 0, 15, 30, 45
          
          const startTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
          const endHour = hour + Math.floor(Math.random() * 3) + 1
          const endTime = `${endHour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
          
          const type = eventTypes[Math.floor(Math.random() * eventTypes.length)]
          
          return {
            id: `event-${i + 300}`,
            title: `${type.charAt(0).toUpperCase() + type.slice(1)} ${i + 1}`,
            date: date.toISOString().split('T')[0],
            startTime,
            endTime,
            type,
            location: locations[Math.floor(Math.random() * locations.length)],
            attendees: Array.from({ length: Math.floor(Math.random() * 4) + 1 }, (_, j) => `Person ${j + 1}`)
          }
        })
        
        // Sort by date and time
        mockData.sort((a, b) => {
          const dateA = new Date(`${a.date}T${a.startTime}`)
          const dateB = new Date(`${b.date}T${b.startTime}`)
          return dateA.getTime() - dateB.getTime()
        })
        
        setEvents(mockData)
      } catch (error) {
        logger.error("Failed to fetch calendar events", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const getEventTypeBadge = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'meeting':
        return { label: t("calendar.type.meeting"), variant: "primary" as const }
      case 'delivery':
        return { label: t("calendar.type.delivery"), variant: "success" as const }
      case 'inventory':
        return { label: t("calendar.type.inventory"), variant: "warning" as const }
      case 'training':
        return { label: t("calendar.type.training"), variant: "secondary" as const }
      default:
        return { label: t("calendar.type.other"), variant: "outline" as const }
    }
  }
  
  const isToday = (dateString: string) => {
    const today = new Date().toISOString().split('T')[0]
    return dateString === today
  }
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-24">
        <Calendar className="h-5 w-5 animate-pulse text-primary" />
      </div>
    )
  }
  
  // Filter events based on days setting
  const today = new Date()
  const maxDate = new Date()
  maxDate.setDate(today.getDate() + (settings.days || 7))
  
  const filteredEvents = events.filter(event => {
    const eventDate = new Date(event.date)
    return eventDate <= maxDate
  })
  
  // Group events by date
  const eventsByDate: Record<string, CalendarEvent[]> = {}
  
  filteredEvents.forEach(event => {
    if (!eventsByDate[event.date]) {
      eventsByDate[event.date] = []
    }
    eventsByDate[event.date].push(event)
  })
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-medium">{t("calendar.upcoming_events")}</h3>
        <Button variant="ghost" size="sm">
          <Plus className="h-4 w-4 mr-1" />
          {t("calendar.add_event")}
        </Button>
      </div>
      
      {Object.keys(eventsByDate).length > 0 ? (
        Object.keys(eventsByDate).sort().map(date => (
          <div key={date} className="space-y-2">
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-2 text-primary" />
              <h4 className="text-sm font-medium">
                {isToday(date) ? t("calendar.today") : formatDate(date)}
              </h4>
            </div>
            
            <div className="space-y-2 pl-6">
              {eventsByDate[date].map(event => {
                const typeBadge = getEventTypeBadge(event.type)
                
                return (
                  <div 
                    key={event.id} 
                    className="p-2 border rounded-md bg-card hover:bg-accent/10 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center">
                          <span className="font-medium">{event.title}</span>
                          <Badge variant={typeBadge.variant} className="ml-2">
                            {typeBadge.label}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center mt-1 text-sm text-muted-foreground">
                          <Clock className="h-3 w-3 mr-1" />
                          {formatTime(event.startTime)} - {formatTime(event.endTime)}
                        </div>
                        
                        {settings.showLocation && (
                          <div className="flex items-center mt-1 text-sm text-muted-foreground">
                            <MapPin className="h-3 w-3 mr-1" />
                            {event.location}
                          </div>
                        )}
                        
                        {event.attendees.length > 0 && (
                          <div className="flex items-center mt-1 text-sm text-muted-foreground">
                            <Users className="h-3 w-3 mr-1" />
                            {event.attendees.length} {t("calendar.attendees")}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-4 text-muted-foreground">
          {t("calendar.no_upcoming_events")}
        </div>
      )}
    </div>
  )
}
