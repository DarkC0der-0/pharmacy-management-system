"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"
import { 
  Users, 
  UserPlus, 
  UserMinus, 
  UserCheck,
  Clock,
  BarChart
} from "lucide-react"
import { logger } from "@/lib/logger"
import { formatNumber, formatPercent } from "@/lib/formatters"

// Import chart library
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip
} from "recharts"

interface UserStatsProps {
  settings: {
    showChart: boolean
    showActiveUsers: boolean
    showRoleDistribution: boolean
  }
}

interface UserStats {
  total: number
  active: number
  inactive: number
  new: number
  roles: {
    name: string
    count: number
    color: string
  }[]
  activityByHour: {
    hour: number
    users: number
  }[]
}

export default function UserStats({ settings }: UserStatsProps) {
  const { t } = useLanguage()
  const [stats, setStats] = useState<UserStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const totalUsers = Math.floor(Math.random() * 50) + 20
        const activeUsers = Math.floor(totalUsers * (Math.random() * 0.3 + 0.6)) // 60-90% active
        const inactiveUsers = totalUsers - activeUsers
        const newUsers = Math.floor(Math.random() * 10) + 1
        
        const roles = [
          {
            name: 'admin',
            count: Math.floor(Math.random() * 5) + 1,
            color: '#ef4444' // red-500
          },
          {
            name: 'pharmacist',
            count: Math.floor(Math.random() * 15) + 5,
            color: '#3b82f6' // blue-500
          },
          {
            name: 'cashier',
            count: Math.floor(Math.random() * 20) + 5,
            color: '#10b981' // emerald-500
          },
          {
            name: 'technician',
            count: Math.floor(Math.random() * 10) + 2,
            color: '#8b5cf6' // violet-500
          }
        ]
        
        // Ensure the sum of role counts equals total users
        const currentSum = roles.reduce((sum, role) => sum + role.count, 0)
        const diff = totalUsers - currentSum
        
        if (diff !== 0) {
          // Distribute the difference proportionally
          let remaining = Math.abs(diff)
          const direction = diff > 0 ? 1 : -1
          
          for (let i = 0; i < roles.length && remaining > 0; i++) {
            const adjust = Math.min(remaining, Math.max(1, Math.floor(roles[i].count * 0.2)))
            roles[i].count += adjust * direction
            remaining -= adjust
          }
          
          // If there's still a difference, add/subtract from the largest role
          if (remaining > 0) {
            const largestRoleIndex = roles.reduce((maxIndex, role, index, arr) => 
              role.count > arr[maxIndex].count ? index : maxIndex, 0)
            roles[largestRoleIndex].count += remaining * direction
          }
        }
        
        // Generate activity by hour
        const activityByHour = Array.from({ length: 24 }, (_, i) => {
          let users
          
          // Create a realistic distribution with peak hours
          if (i >= 8 && i <= 17) {
            // Business hours (8am-5pm): higher activity
            users = Math.floor(Math.random() * (activeUsers * 0.3) + (activeUsers * 0.1))
          } else if (i >= 18 && i <= 22) {
            // Evening (6pm-10pm): medium activity
            users = Math.floor(Math.random() * (activeUsers * 0.2) + (activeUsers * 0.05))
          } else {
            // Night/early morning: lower activity
            users = Math.floor(Math.random() * (activeUsers * 0.1))
          }
          
          return {
            hour: i,
            users
          }
        })
        
        const mockData: UserStats = {
          total: totalUsers,
          active: activeUsers,
          inactive: inactiveUsers,
          new: newUsers,
          roles,
          activityByHour
        }
        
        setStats(mockData)
      } catch (error) {
        logger.error("Failed to fetch user stats", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const formatHour = (hour: number) => {
    if (hour === 0) return '12am'
    if (hour === 12) return '12pm'
    return hour < 12 ? `${hour}am` : `${hour - 12}pm`
  }
  
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border p-2 rounded-md shadow-md">
          <p className="font-medium">{t(`roles.${payload[0].name}`)}</p>
          <p className="text-sm">
            {formatNumber(payload[0].value)} {t("users.users")}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatPercent(payload[0].value / stats!.total)}
          </p>
        </div>
      )
    }
    
    return null
  }
  
  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center h-24">
        <Users className="h-5 w-5 animate-pulse text-primary" />
      </div>
    )
  }
  
  // Find current hour for active users display
  const currentHour = new Date().getHours()
  const currentActiveUsers = stats.activityByHour.find(h => h.hour === currentHour)?.users || 0
  
  return (
    <div className="space-y-4">
      <div className="flex items-center">
        <Users className="h-5 w-5 mr-2 text-primary" />
        <h3 className="font-medium">
          {t("users.stats_title")}
        </h3>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Users className="h-4 w-4 text-primary mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("users.total_users")}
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
                {t("users.new_users")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {formatNumber(stats.new)}
            </div>
          </CardContent>
        </Card>
        
        {settings.showActiveUsers && (
          <>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <UserCheck className="h-4 w-4 text-blue-500 mr-2" />
                  <div className="text-sm text-muted-foreground">
                    {t("users.active_users")}
                  </div>
                </div>
                <div className="text-2xl font-bold mt-1">
                  {formatNumber(stats.active)}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {formatPercent(stats.active / stats.total)} {t("users.of_total")}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <Clock className="h-4 w-4 text-amber-500 mr-2" />
                  <div className="text-sm text-muted-foreground">
                    {t("users.currently_active")}
                  </div>
                </div>
                <div className="text-2xl font-bold mt-1">
                  {formatNumber(currentActiveUsers)}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {formatHour(currentHour)}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
      
      {settings.showRoleDistribution && stats.roles.length > 0 && (
        <div>
          <div className="flex items-center mb-2">
            <BarChart className="h-4 w-4 mr-1 text-primary" />
            <h4 className="text-sm font-medium">
              {t("users.role_distribution")}
            </h4>
          </div>
          
          {settings.showChart ? (
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.roles}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                    nameKey="name"
                    label={({ name, percent }) => `${t(`roles.${name}`)} ${(percent * 100).toFixed(0)}%`}
                  >
                    {stats.roles.map((role, index) => (
                      <Cell key={`cell-${index}`} fill={role.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="space-y-2">
              {stats.roles.map((role) => (
                <div key={role.name} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div 
                      className="w-3 h-3 rounded-full mr-2" 
                      style={{ backgroundColor: role.color }}
                    />
                    <span className="text-sm">
                      {t(`roles.${role.name}`)}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-sm font-medium mr-2">
                      {formatNumber(role.count)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatPercent(role.count / stats.total)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
