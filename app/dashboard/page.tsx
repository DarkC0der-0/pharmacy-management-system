"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { PageTransition, AnimatedElement, AnimatedList, LoadingSpinner, AnimatedProgressBar, AnimatedCounter } from "@/lib/animations"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import AnimatedButton from "@/components/ui/animated-button"
import AnimatedCard from "@/components/ui/animated-card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { RealtimeMetrics } from "@/components/analytics/realtime-metrics"
import {
  Package,
  ShoppingCart,
  Users,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Activity,
  Brain,
  Shield,
  FileText,
  Clock,
} from "lucide-react"
// Django Real-Time Components
import { InventoryMonitor } from "@/components/realtime/inventory-monitor"
import { POSMonitor } from "@/components/realtime/pos-monitor"
import { SystemAlerts } from "@/components/realtime/system-alerts"

interface DashboardData {
  metrics: {
    totalSales: number
    totalCustomers: number
    totalProducts: number
    pendingPrescriptions: number
    lowStockItems: number
    expiringItems: number
  }
  salesTrend: Array<{ date: string; sales: number }>
  topProducts: Array<{ name: string; sales: number }>
  recentActivities: Array<{
    id: string
    type: string
    description: string
    timestamp: string
    user: string
  }>
  alerts: Array<{
    id: string
    type: "warning" | "error" | "info"
    message: string
    timestamp: string
  }>
  complianceScore: number
  aiInsights: Array<{
    id: string
    type: "forecast" | "recommendation" | "alert"
    title: string
    description: string
    confidence: number
  }>
}

export default function DashboardPage() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin")
      return
    }
    
    if (status === "authenticated") {
      fetchDashboardData()
      
      // Auto-refresh dashboard every 30 seconds
      const refreshInterval = setInterval(() => {
        fetchDashboardData()
      }, 30000)
      
      return () => clearInterval(refreshInterval)
    }
  }, [status, router])

  const fetchDashboardData = async () => {
    try {
      const response = await fetch("/api/dashboard")
      const data = await response.json()
      setDashboardData(data)
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading || !dashboardData) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size={100} />
      </div>
    )
  }

  const stats = [
    {
      title: "Today's Sales",
      value: `$${dashboardData.metrics.totalSales.toLocaleString()}`,
      change: "+12%",
      trend: "up",
      icon: DollarSign,
      color: "text-green-600",
    },
    {
      title: "Total Customers",
      value: dashboardData.metrics.totalCustomers.toLocaleString(),
      change: "+5%",
      trend: "up",
      icon: Users,
      color: "text-blue-600",
    },
    {
      title: "Total Products",
      value: dashboardData.metrics.totalProducts.toLocaleString(),
      change: "+8%",
      trend: "up",
      icon: Package,
      color: "text-purple-600",
    },
    {
      title: "Pending Prescriptions",
      value: dashboardData.metrics.pendingPrescriptions.toString(),
      change: "-3%",
      trend: "down",
      icon: FileText,
      color: "text-orange-600",
    },
  ]

  const alertTypeConfig = {
    warning: { color: "border-yellow-200 bg-yellow-50", icon: AlertTriangle, iconColor: "text-yellow-600" },
    error: { color: "border-red-200 bg-red-50", icon: AlertTriangle, iconColor: "text-red-600" },
    info: { color: "border-blue-200 bg-blue-50", icon: Activity, iconColor: "text-blue-600" },
  }

  const insightTypeConfig = {
    forecast: { icon: Brain, color: "text-blue-600" },
    recommendation: { icon: TrendingUp, color: "text-green-600" },
    alert: { icon: AlertTriangle, color: "text-orange-600" },
  }

  return (
    <PageTransition>
      <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's what's happening at your pharmacy.</p>
        </div>
        <Button onClick={() => router.push('/reports')}>
          <Activity className="mr-2 h-4 w-4" />
          Generate Report
        </Button>
      </div>

      {/* Django Real-Time System Alerts */}
      <SystemAlerts showToasts={false} maxAlerts={3} />

      {/* Critical Alerts */}
      {dashboardData.alerts.filter((alert) => alert.type === "error").length > 0 && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            You have {dashboardData.alerts.filter((alert) => alert.type === "error").length} critical issues requiring
            immediate attention.
          </AlertDescription>
        </Alert>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <AnimatedElement
            key={stat.title}
            type="slide"
            direction="up"
            delay={index * 0.1}
            className=""
          >
            <AnimatedCard animationVariant="hover">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {typeof stat.value === 'number' ? 
                    <AnimatedCounter value={stat.value} /> : 
                    stat.value
                  }
                </div>
                <div className="flex items-center text-xs text-muted-foreground">
                  {stat.trend === "up" ? (
                    <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
                  ) : (
                    <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
                  )}
                  {stat.change} from last month
                </div>
              </CardContent>
            </AnimatedCard>
          </AnimatedElement>
        ))}
      </div>

      {/* Compliance Score */}
      <AnimatedElement
        type="fade"
        delay={0.4}
        className=""
      >
        <AnimatedCard animationVariant="float">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Compliance Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Overall Compliance Score</span>
              <span className="text-2xl font-bold"><AnimatedCounter value={dashboardData.complianceScore} />%</span>
            </div>
            <AnimatedProgressBar value={dashboardData.complianceScore} className="h-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {dashboardData.complianceScore >= 90
                ? "Excellent compliance status"
                : dashboardData.complianceScore >= 75
                  ? "Good compliance, minor improvements needed"
                  : "Compliance issues require attention"}
            </p>
          </CardContent>
        </AnimatedCard>
      </AnimatedElement>

      {/* Django Real-Time Monitors */}
      <div className="grid gap-6 md:grid-cols-2">
        <InventoryMonitor showToasts={true} maxUpdates={5} lowStockThreshold={10} />
        <POSMonitor showToasts={true} maxTransactions={5} />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Sales Trend */}
        <AnimatedElement
          type="slide"
          direction="left"
          delay={0.5}
          className="lg:col-span-2"
        >
          <AnimatedCard animationVariant="hover">
            <CardHeader>
              <CardTitle>Sales Trend (Last 7 Days)</CardTitle>
              <CardDescription>Daily sales performance overview</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={dashboardData.salesTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    animationDuration={1500}
                    animationEasing="ease-in-out"
                    dot={{ strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </AnimatedCard>
        </AnimatedElement>

        {/* Quick Actions */}
        <AnimatedElement
          type="slide"
          direction="right"
          delay={0.6}
          className=""
        >
          <AnimatedCard animationVariant="glow">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks and shortcuts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2">
                <AnimatedButton 
                  variant="outline" 
                  className="justify-start bg-transparent" 
                  animationVariant="tap"
                  onClick={() => router.push('/pos')}
                >
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  New Sale
                </AnimatedButton>
                <AnimatedButton 
                  size="sm" 
                  className="gap-1" 
                  animationVariant="scale"
                  onClick={() => router.push('/inventory/products?action=add')}
                >
                  <Package className="mr-2 h-4 w-4" />
                  Add Product
                </AnimatedButton>
                <AnimatedButton 
                  size="sm" 
                  className="gap-1" 
                  animationVariant="pulse"
                  onClick={() => router.push('/customers?action=add')}
                >
                  <Users className="mr-2 h-4 w-4" />
                  Register Customer
                </AnimatedButton>
                <AnimatedButton 
                  size="sm" 
                  className="gap-1" 
                  animationVariant="scale"
                  onClick={() => router.push('/prescriptions?action=add')}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  New Prescription
                </AnimatedButton>
              </div>
            </CardContent>
          </AnimatedCard>
        </AnimatedElement>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* AI Insights */}
        <AnimatedElement
          type="slide"
          direction="up"
          delay={0.7}
          className=""
        >
          <AnimatedCard animationVariant="float">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI Insights
              </CardTitle>
              <CardDescription>Intelligent recommendations and predictions</CardDescription>
            </CardHeader>
            <CardContent>
              <AnimatedList className="space-y-4">
                {dashboardData.aiInsights.slice(0, 3).map((insight) => {
                  const InsightIcon = insightTypeConfig[insight.type].icon
                  return (
                    <div key={insight.id} className="flex items-start gap-3 p-3 border rounded-lg">
                      <InsightIcon className={`h-5 w-5 mt-0.5 ${insightTypeConfig[insight.type].color}`} />
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{insight.title}</h4>
                        <p className="text-xs text-muted-foreground mt-1">{insight.description}</p>
                        <Badge variant="outline" className="mt-2 text-xs">
                          <AnimatedCounter value={insight.confidence} duration={1.2} />% confidence
                        </Badge>
                      </div>
                    </div>
                  )
                })}
              </AnimatedList>
            </CardContent>
          </AnimatedCard>
        </AnimatedElement>

        {/* Recent Activity */}
        <AnimatedElement
          type="slide"
          direction="up"
          delay={0.8}
          className=""
        >
          <AnimatedCard animationVariant="hover">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest transactions and system events</CardDescription>
            </CardHeader>
            <CardContent>
              <AnimatedList className="space-y-4">
                {dashboardData.recentActivities.slice(0, 5).map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{activity.description}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {new Date(activity.timestamp).toLocaleString()}
                      </div>
                    </div>
                    <Badge variant="outline" className="animate-pulse">{activity.user}</Badge>
                  </div>
                ))}
              </AnimatedList>
            </CardContent>
          </AnimatedCard>
        </AnimatedElement>
      </div>

      {/* System Alerts */}
      {dashboardData.alerts.length > 0 && (
        <AnimatedElement
          type="slide"
          direction="up"
          delay={0.9}
          className=""
        >
          <AnimatedCard animationVariant="float">
            <CardHeader>
              <CardTitle>System Alerts</CardTitle>
              <CardDescription>Important notifications and warnings</CardDescription>
            </CardHeader>
            <CardContent>
              <AnimatedList className="space-y-3">
                {dashboardData.alerts.slice(0, 3).map((alert) => {
                  const AlertIcon = alertTypeConfig[alert.type].icon
                  return (
                    <Alert key={alert.id} className={`${alertTypeConfig[alert.type].color}`}>
                      <AlertIcon className={`h-4 w-4 ${alertTypeConfig[alert.type].iconColor} animate-pulse`} />
                      <AlertDescription>
                        <div className="flex justify-between items-start">
                          <span>{alert.message}</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(alert.timestamp).toLocaleString()}
                          </span>
                        </div>
                      </AlertDescription>
                    </Alert>
                  )
                })}
              </AnimatedList>
            </CardContent>
          </AnimatedCard>
        </AnimatedElement>
      )}
    </div>
    </PageTransition>
  )
}
