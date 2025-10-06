"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import {
  Package,
  ShoppingCart,
  Users,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Activity,
  FileText,
  Clock,
  Pill,
  Stethoscope,
} from "lucide-react"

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
}

export default function PharmacistDashboardPage() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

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
    return <div className="flex items-center justify-center h-64">Loading dashboard...</div>
  }

  // Pharmacist-specific stats
  const stats = [
    {
      title: "Pending Prescriptions",
      value: dashboardData.metrics.pendingPrescriptions.toLocaleString(),
      change: "-3%",
      trend: "down",
      icon: FileText,
      color: "text-amber-600",
    },
    {
      title: "Low Stock Items",
      value: dashboardData.metrics.lowStockItems.toLocaleString(),
      change: "+2%",
      trend: "up",
      icon: Package,
      color: "text-red-600",
    },
    {
      title: "Expiring Items",
      value: dashboardData.metrics.expiringItems.toLocaleString(),
      change: "+5%",
      trend: "up",
      icon: Clock,
      color: "text-orange-600",
    },
    {
      title: "Total Products",
      value: dashboardData.metrics.totalProducts.toLocaleString(),
      change: "+8%",
      trend: "up",
      icon: Pill,
      color: "text-purple-600",
    },
  ]

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Pharmacist Dashboard</h1>
        <Button variant="outline" className="flex items-center gap-2">
          <Stethoscope className="h-4 w-4" />
          Manage Prescriptions
        </Button>
      </div>
      <p className="text-muted-foreground">Welcome back, Pharmacist! Here's your pharmacy overview.</p>

      <Alert className="bg-amber-50 border-amber-200">
        <AlertTriangle className="h-4 w-4 text-amber-600" />
        <AlertDescription className="text-amber-800">
          You have {dashboardData.metrics.pendingPrescriptions} pending prescriptions to process and {dashboardData.metrics.expiringItems}{" "}
          items expiring soon.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
                </div>
                <div className={`rounded-full p-2 bg-opacity-10 ${stat.color.replace("text", "bg")}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </div>
              <div className="flex items-center mt-4">
                {stat.trend === "up" ? (
                  <TrendingUp className={`h-4 w-4 ${stat.title.includes("Low") || stat.title.includes("Expiring") ? "text-red-500" : "text-green-500"} mr-1`} />
                ) : (
                  <TrendingDown className={`h-4 w-4 ${stat.title.includes("Pending") ? "text-green-500" : "text-red-500"} mr-1`} />
                )}
                <span
                  className={`text-xs font-medium ${
                    (stat.trend === "up" && !stat.title.includes("Low") && !stat.title.includes("Expiring")) || 
                    (stat.trend === "down" && stat.title.includes("Pending"))
                      ? "text-green-500" 
                      : "text-red-500"
                  }`}
                >
                  {stat.change} from last month
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top Medications</CardTitle>
            <CardDescription>Most dispensed this month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardData.topProducts.map((product, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{i + 1}.</span>
                    <span>{product.name}</span>
                  </div>
                  <Badge variant="outline">{product.sales} units</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Activities</CardTitle>
              <CardDescription>Latest pharmacy actions</CardDescription>
            </div>
            <Button variant="ghost" size="sm">
              View All
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardData.recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-4 pb-4 border-b">
                  <div
                    className={`rounded-full p-2 ${
                      activity.type === "sale"
                        ? "bg-green-100"
                        : activity.type === "prescription"
                        ? "bg-blue-100"
                        : "bg-amber-100"
                    }`}
                  >
                    {activity.type === "sale" ? (
                      <ShoppingCart className="h-4 w-4 text-green-600" />
                    ) : activity.type === "prescription" ? (
                      <FileText className="h-4 w-4 text-blue-600" />
                    ) : (
                      <Package className="h-4 w-4 text-amber-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">By {activity.user}</span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(activity.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Inventory Alerts</CardTitle>
            <CardDescription>Items requiring attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardData.alerts.map((alert) => (
                <Alert
                  key={alert.id}
                  className={`${
                    alert.type === "warning"
                      ? "bg-amber-50 border-amber-200"
                      : alert.type === "error"
                      ? "bg-red-50 border-red-200"
                      : "bg-blue-50 border-blue-200"
                  }`}
                >
                  <AlertTriangle
                    className={`h-4 w-4 ${
                      alert.type === "warning"
                        ? "text-amber-600"
                        : alert.type === "error"
                        ? "text-red-600"
                        : "text-blue-600"
                    }`}
                  />
                  <AlertDescription
                    className={`${
                      alert.type === "warning"
                        ? "text-amber-800"
                        : alert.type === "error"
                        ? "text-red-800"
                        : "text-blue-800"
                    }`}
                  >
                    {alert.message}
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
