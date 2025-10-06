"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"
import { 
  Users, 
  UserPlus, 
  Activity,
  ArrowUpRight,
  LineChart,
  Calendar
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { logger } from "@/lib/logger"
import { formatNumber, formatDate, formatPercent } from "@/lib/formatters"
import { useRouter } from "next/navigation"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

// Import chart library
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts"

interface CustomerActivityProps {
  settings: {
    showChart: boolean
    showRecentCustomers: boolean
    period: 'daily' | 'weekly' | 'monthly'
  }
}

interface CustomerStats {
  total: number
  new: number
  returning: number
  retention: number
  activityData: {
    date: string
    visits: number
    newCustomers: number
  }[]
  recentCustomers: {
    id: string
    name: string
    date: string
    isNew: boolean
    purchases: number
  }[]
}

export default function CustomerActivity({ settings }: CustomerActivityProps) {
  const { t } = useLanguage()
  const router = useRouter()
  const [stats, setStats] = useState<CustomerStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const total = Math.floor(Math.random() * 1000) + 200
        const new_ = Math.floor(Math.random() * 50) + 10
        const returning = Math.floor(Math.random() * 100) + 20
        const retention = Math.floor(Math.random() * 30) + 60 // 60-90% retention
        
        // Generate activity data for the past 7 days
        const activityData = Array.from({ length: 7 }, (_, i) => {
          const date = new Date()
          date.setDate(date.getDate() - (6 - i))
          
          return {
            date: date.toISOString().split('T')[0],
            visits: Math.floor(Math.random() * 50) + 10,
            newCustomers: Math.floor(Math.random() * 10) + 1
          }
        })
        
        // Generate recent customers
        const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa', 'William', 'Emma']
        const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez']
        
        const recentCustomers = Array.from({ length: 5 }, (_, i) => {
          const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]
          const lastName = lastNames[Math.floor(Math.random() * lastNames.length)]
          const name = `${firstName} ${lastName}`
          
          const date = new Date()
          date.setDate(date.getDate() - Math.floor(Math.random() * 7))
          
          return {
            id: `cust-${Math.floor(Math.random() * 10000)}`,
            name,
            date: date.toISOString(),
            isNew: Math.random() > 0.7, // 30% chance of being a new customer
            purchases: Math.floor(Math.random() * 5) + 1
          }
        })
        
        // Sort by date (most recent first)
        recentCustomers.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        
        const mockData: CustomerStats = {
          total,
          new: new_,
          returning,
          retention,
          activityData,
          recentCustomers
        }
        
        setStats(mockData)
      } catch (error) {
        logger.error("Failed to fetch customer stats", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const navigateToCustomers = () => {
    router.push('/customers')
  }
  
  const navigateToCustomer = (id: string) => {
    router.push(`/customers/${id}`)
  }
  
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border p-2 rounded-md shadow-md">
          <p className="font-medium">{formatDate(label)}</p>
          <p className="text-sm flex items-center">
            <Activity className="h-3 w-3 mr-1 text-primary" />
            {t("customers.visits")}: {formatNumber(payload[0].value)}
          </p>
          <p className="text-sm flex items-center">
            <UserPlus className="h-3 w-3 mr-1 text-green-500" />
            {t("customers.new")}: {formatNumber(payload[1].value)}
          </p>
        </div>
      )
    }
    
    return null
  }
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2)
  }
  
  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center h-24">
        <Users className="h-5 w-5 animate-pulse text-primary" />
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Users className="h-5 w-5 mr-2 text-primary" />
          <h3 className="font-medium">
            {t("customers.activity")}
          </h3>
        </div>
        
        <Button 
          variant="ghost" 
          size="sm" 
          className="h-8 gap-1"
          onClick={navigateToCustomers}
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
          {t("customers.view_all")}
        </Button>
      </div>
      
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Users className="h-4 w-4 text-primary mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("customers.total")}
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
              <UserPlus className="h-4 w-4 text-green-500 mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("customers.new")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {formatNumber(stats.new)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {t("customers.last_7_days")}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Activity className="h-4 w-4 text-blue-500 mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("customers.retention")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {formatPercent(stats.retention / 100)}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {formatNumber(stats.returning)} {t("customers.returning")}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {settings.showChart && stats.activityData.length > 0 && (
        <div className="h-[200px]">
          <div className="flex items-center mb-2">
            <LineChart className="h-4 w-4 mr-1 text-primary" />
            <h4 className="text-sm font-medium">
              {t("customers.activity_trend")}
            </h4>
          </div>
          
          <ResponsiveContainer width="100%" height="100%">
            <RechartsLineChart
              data={stats.activityData}
              margin={{
                top: 5,
                right: 10,
                left: 10,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis 
                dataKey="date" 
                stroke="var(--muted-foreground)"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => {
                  const date = new Date(value)
                  return date.toLocaleDateString(undefined, { weekday: 'short' })
                }}
              />
              <YAxis 
                stroke="var(--muted-foreground)"
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => formatNumber(value, { compact: true })}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="visits" 
                name={t("customers.visits")}
                stroke="var(--primary)" 
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line 
                type="monotone" 
                dataKey="newCustomers" 
                name={t("customers.new")}
                stroke="var(--green-500)" 
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </RechartsLineChart>
          </ResponsiveContainer>
        </div>
      )}
      
      {settings.showRecentCustomers && stats.recentCustomers.length > 0 && (
        <div>
          <div className="flex items-center mb-2">
            <Calendar className="h-4 w-4 mr-1 text-primary" />
            <h4 className="text-sm font-medium">
              {t("customers.recent_activity")}
            </h4>
          </div>
          
          <div className="space-y-3">
            {stats.recentCustomers.map((customer) => (
              <div 
                key={customer.id} 
                className="flex items-center justify-between p-2 rounded-md hover:bg-muted cursor-pointer"
                onClick={() => navigateToCustomer(customer.id)}
              >
                <div className="flex items-center">
                  <Avatar className="h-8 w-8 mr-2">
                    <AvatarFallback className="text-xs">
                      {getInitials(customer.name)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div>
                    <div className="flex items-center">
                      <span className="font-medium text-sm">
                        {customer.name}
                      </span>
                      {customer.isNew && (
                        <Badge variant="outline" className="ml-2 bg-green-50 text-green-700 border-green-200 text-[10px] h-4">
                          {t("customers.new")}
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatDate(customer.date, { dateStyle: 'medium' })}
                    </div>
                  </div>
                </div>
                
                <div className="text-sm">
                  <span className="font-medium">
                    {customer.purchases}
                  </span>
                  <span className="text-muted-foreground ml-1">
                    {customer.purchases === 1 
                      ? t("customers.purchase") 
                      : t("customers.purchases")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
