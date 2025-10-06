"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Brain, TrendingUp, Package, AlertTriangle, Calendar, Target } from "lucide-react"

interface ForecastData {
  productId: string
  productName: string
  currentStock: number
  forecastedDemand: Array<{
    period: string
    demand: number
    confidence: number
  }>
  recommendations: Array<{
    type: "reorder" | "reduce" | "monitor"
    message: string
    priority: "high" | "medium" | "low"
  }>
  accuracy: number
  lastUpdated: string
}

interface MarketTrend {
  category: string
  trend: "increasing" | "decreasing" | "stable"
  change: number
  factors: string[]
}

export default function ForecastingPage() {
  const [forecasts, setForecasts] = useState<ForecastData[]>([])
  const [marketTrends, setMarketTrends] = useState<MarketTrend[]>([])
  const [selectedProduct, setSelectedProduct] = useState<string>("")
  const [forecastPeriod, setForecastPeriod] = useState<string>("30")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchForecastData()
    fetchMarketTrends()
  }, [forecastPeriod])

  const fetchForecastData = async () => {
    try {
      const response = await fetch(`/api/forecasting?period=${forecastPeriod}`)
      const data = await response.json()
      setForecasts(data)
    } catch (error) {
      console.error("Error fetching forecast data:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMarketTrends = async () => {
    try {
      const response = await fetch("/api/forecasting/trends")
      const data = await response.json()
      setMarketTrends(data)
    } catch (error) {
      console.error("Error fetching market trends:", error)
    }
  }

  const generateNewForecast = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/forecasting/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ period: forecastPeriod }),
      })
      if (response.ok) {
        await fetchForecastData()
      }
    } catch (error) {
      console.error("Error generating forecast:", error)
    } finally {
      setLoading(false)
    }
  }

  const selectedForecast = selectedProduct ? forecasts.find((f) => f.productId === selectedProduct) : forecasts[0]

  const priorityConfig = {
    high: { color: "bg-red-500", textColor: "text-red-800" },
    medium: { color: "bg-yellow-500", textColor: "text-yellow-800" },
    low: { color: "bg-green-500", textColor: "text-green-800" },
  }

  const trendConfig = {
    increasing: { icon: TrendingUp, color: "text-green-600", label: "Increasing" },
    decreasing: { icon: TrendingUp, color: "text-red-600", label: "Decreasing" },
    stable: { icon: TrendingUp, color: "text-gray-600", label: "Stable" },
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Generating AI forecasts...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">AI Demand Forecasting</h1>
        <div className="flex items-center gap-2">
          <Select value={forecastPeriod} onValueChange={setForecastPeriod}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">7 Days</SelectItem>
              <SelectItem value="30">30 Days</SelectItem>
              <SelectItem value="90">90 Days</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={generateNewForecast} disabled={loading} className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            Generate Forecast
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Products Analyzed</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{forecasts.length}</div>
            <p className="text-xs text-muted-foreground">AI-powered predictions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Priority Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {forecasts.reduce((sum, f) => sum + f.recommendations.filter((r) => r.priority === "high").length, 0)}
            </div>
            <p className="text-xs text-muted-foreground">Require immediate action</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Accuracy</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(forecasts.reduce((sum, f) => sum + f.accuracy, 0) / forecasts.length)}%
            </div>
            <p className="text-xs text-muted-foreground">Model performance</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Updated</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {forecasts.length > 0 ? new Date(forecasts[0].lastUpdated).toLocaleDateString() : "N/A"}
            </div>
            <p className="text-xs text-muted-foreground">Forecast generation</p>
          </CardContent>
        </Card>
      </div>

      {/* Product Selection and Forecast Chart */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Demand Forecast</CardTitle>
                <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                  <SelectTrigger className="w-64">
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {forecasts.map((forecast) => (
                      <SelectItem key={forecast.productId} value={forecast.productId}>
                        {forecast.productName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {selectedForecast && (
                <>
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">{selectedForecast.productName}</h3>
                      <p className="text-sm text-muted-foreground">Current Stock: {selectedForecast.currentStock}</p>
                    </div>
                    <Badge variant="outline">Accuracy: {selectedForecast.accuracy}%</Badge>
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={selectedForecast.forecastedDemand}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="period" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="demand" stroke="#8884d8" strokeWidth={2} />
                      <Line
                        type="monotone"
                        dataKey="confidence"
                        stroke="#82ca9d"
                        strokeWidth={1}
                        strokeDasharray="5 5"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedForecast && (
              <div className="space-y-3">
                {selectedForecast.recommendations.map((rec, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg border ${
                      rec.priority === "high"
                        ? "border-red-200 bg-red-50"
                        : rec.priority === "medium"
                          ? "border-yellow-200 bg-yellow-50"
                          : "border-green-200 bg-green-50"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <Badge className={`${priorityConfig[rec.priority].color} text-white`}>{rec.type}</Badge>
                      <Badge variant="outline">{rec.priority}</Badge>
                    </div>
                    <p className="text-sm">{rec.message}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Market Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Market Trends Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {marketTrends.map((trend, index) => {
              const TrendIcon = trendConfig[trend.trend].icon
              return (
                <motion.div
                  key={trend.category}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 border rounded-lg"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{trend.category}</h4>
                    <div className={`flex items-center gap-1 ${trendConfig[trend.trend].color}`}>
                      <TrendIcon className="h-4 w-4" />
                      <span className="text-sm">{Math.abs(trend.change)}%</span>
                    </div>
                  </div>
                  <Badge variant="outline" className="mb-2">
                    {trendConfig[trend.trend].label}
                  </Badge>
                  <div className="space-y-1">
                    {trend.factors.slice(0, 2).map((factor, idx) => (
                      <p key={idx} className="text-xs text-muted-foreground">
                        • {factor}
                      </p>
                    ))}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
