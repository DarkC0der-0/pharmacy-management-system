"use client"

import { useState, useEffect, AwaitedReactNode, JSXElementConstructor, Key, ReactElement, ReactNode, ReactPortal } from "react"
import { useQuery } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart, LineChart, PieChart } from "@/components/ui/charts"
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingBag, 
  Users, 
  Calendar 
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface SalesAnalyticsProps {
  isOpen: boolean
  onClose: () => void
}

export function SalesAnalytics({ isOpen, onClose }: SalesAnalyticsProps) {
  const [timeRange, setTimeRange] = useState<"today" | "week" | "month" | "year">("today")
  
  // Fetch sales data
  const { data: salesData, isLoading } = useQuery({
    queryKey: ["sales-analytics", timeRange],
    queryFn: async () => {
      try {
        const response = await fetch(`/api/analytics/sales?timeRange=${timeRange}`)
        if (!response.ok) throw new Error("Failed to fetch sales data")
        return await response.json()
      } catch (error) {
        console.error("Error fetching sales data:", error)
        // Return mock data if API fails
        return getMockSalesData(timeRange)
      }
    },
    refetchInterval: 30000, // Refetch every 30 seconds for real-time updates
  })

  if (!isOpen) return null

  // Generate mock data for demonstration
  function getMockSalesData(timeRange: string) {
    const currentDate = new Date()
    let totalSales = 0
    let totalTransactions = 0
    let averageTicket = 0
    let topProducts: { name: string; sales: number; quantity: number }[] = []
    let salesByHour: { hour: number; sales: number }[] = []
    let salesByCategory: { name: string; value: number }[] = []
    
    switch(timeRange) {
      case "today":
        totalSales = 1245.75
        totalTransactions = 17
        averageTicket = 73.28
        topProducts = [
          { name: "Paracetamol 500mg", sales: 320.50, quantity: 32 },
          { name: "Amoxicillin 250mg", sales: 215.75, quantity: 15 },
          { name: "Ibuprofen 400mg", sales: 187.25, quantity: 22 },
          { name: "Cetirizine 10mg", sales: 156.80, quantity: 18 },
          { name: "Omeprazole 20mg", sales: 132.40, quantity: 12 }
        ]
        salesByHour = Array.from({ length: 24 }, (_, i) => {
          return { 
            hour: i, 
            sales: i < currentDate.getHours() ? Math.floor(Math.random() * 300) : 0 
          }
        })
        salesByCategory = [
          { name: "Pain Relief", value: 35 },
          { name: "Antibiotics", value: 25 },
          { name: "Allergy", value: 15 },
          { name: "Digestive", value: 12 },
          { name: "Other", value: 13 }
        ]
        break
      case "week":
        totalSales = 8750.25
        totalTransactions = 124
        averageTicket = 70.57
        // Generate more mock data for week view
        break
      case "month":
        totalSales = 32450.75
        totalTransactions = 487
        averageTicket = 66.63
        // Generate more mock data for month view
        break
      case "year":
        totalSales = 387500.50
        totalTransactions = 5842
        averageTicket = 66.33
        // Generate more mock data for year view
        break
    }
    
    return {
      totalSales,
      totalTransactions,
      averageTicket,
      topProducts,
      salesByHour,
      salesByCategory
    }
  }

  const data = salesData || getMockSalesData(timeRange)

  return (
    <motion.div 
      className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex flex-col"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="flex items-center justify-between border-b p-4">
        <div className="flex items-center gap-2">
          <BarChart className="h-5 w-5" />
          <h2 className="text-xl font-bold">Sales Analytics</h2>
          <Badge variant="outline">{timeRange === "today" ? "Today" : timeRange === "week" ? "This Week" : timeRange === "month" ? "This Month" : "This Year"}</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Select value={timeRange} onValueChange={(value: any) => setTimeRange(value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="ghost" onClick={onClose}>Close</Button>
        </div>
      </div>
      
      <div className="flex-1 overflow-auto p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total Sales</p>
                      <h3 className="text-2xl font-bold">${data.totalSales.toFixed(2)}</h3>
                    </div>
                    <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <DollarSign className="h-6 w-6 text-primary" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-xs">
                    <span className="text-green-500 flex items-center">
                      <TrendingUp className="h-3 w-3 mr-1" /> 8%
                    </span>
                    <span className="ml-1.5 text-muted-foreground">from previous period</span>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Transactions</p>
                      <h3 className="text-2xl font-bold">{data.totalTransactions}</h3>
                    </div>
                    <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <ShoppingBag className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-xs">
                    <span className="text-green-500 flex items-center">
                      <TrendingUp className="h-3 w-3 mr-1" /> 12%
                    </span>
                    <span className="ml-1.5 text-muted-foreground">from previous period</span>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Average Ticket</p>
                      <h3 className="text-2xl font-bold">${data.averageTicket.toFixed(2)}</h3>
                    </div>
                    <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                      <Users className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-xs">
                    <span className="text-red-500 flex items-center">
                      <TrendingDown className="h-3 w-3 mr-1" /> 3%
                    </span>
                    <span className="ml-1.5 text-muted-foreground">from previous period</span>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Charts */}
            <Tabs defaultValue="hourly">
              <TabsList className="mb-4">
                <TabsTrigger value="hourly">Hourly Sales</TabsTrigger>
                <TabsTrigger value="products">Top Products</TabsTrigger>
                <TabsTrigger value="categories">Categories</TabsTrigger>
              </TabsList>
            
              
              <TabsContent value="hourly" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Sales by Hour</CardTitle>
                  </CardHeader>
                  <CardContent className="h-[300px]">
                    <BarChart 
                      data={data.salesByHour} 
                      options={{
                        xAxisKey: 'hour',
                        dataKeys: ['sales'],
                        labels: { sales: 'Sales Amount' },
                        yAxisFormatter: (value: number) => `$${value}`,
                        tooltipFormatter: (value: any) => [`$${Number(value).toFixed(2)}`, 'Sales'],
                        colors: ['#3b82f6'],
                        showLegend: false
                      }}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="products">
                <Card>
                  <CardHeader>
                    <CardTitle>Top Selling Products</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {data.topProducts.map((product: { name: string | number | bigint | boolean | ReactElement<any, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<AwaitedReactNode> | null | undefined; quantity: string | number | bigint | boolean | ReactElement<any, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<AwaitedReactNode> | null | undefined; sales: number }, index: number) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="bg-primary/10 h-8 w-8 rounded-full flex items-center justify-center">
                              <span className="text-xs font-bold">{index + 1}</span>
                            </div>
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-xs text-muted-foreground">{product.quantity} units sold</p>
                            </div>
                          </div>
                          <p className="font-bold">${product.sales.toFixed(2)}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="categories">
                <Card>
                  <CardHeader>
                    <CardTitle>Sales by Category</CardTitle>
                  </CardHeader>
                  <CardContent className="h-[300px]">
                    <PieChart 
                      data={data.salesByCategory} 
                      options={{
                        nameKey: 'name',
                        valueKey: 'value',
                        innerRadius: '40%',  // Creates a donut chart
                        outerRadius: '70%',
                        showLegend: true,
                        legendLayout: 'vertical',
                        legendVerticalAlign: 'middle',
                        legendAlign: 'right',
                        tooltipFormatter: (value: any, name: any) => [`${value}%`, `${name}`]
                      }}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </motion.div>
  )
}
