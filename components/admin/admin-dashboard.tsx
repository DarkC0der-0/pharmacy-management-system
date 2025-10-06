"use client"

import React from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from "recharts"
import { 
  AlertCircle, 
  ArrowDown, 
  ArrowUp, 
  Calendar, 
  DollarSign, 
  Download, 
  Package, 
  RefreshCw, 
  ShoppingCart, 
  Users 
} from "lucide-react"

interface AdminDashboardProps {
  className?: string
}

// Sample data - in a real app, this would come from an API
const salesData = [
  { name: "Jan", value: 4000 },
  { name: "Feb", value: 3000 },
  { name: "Mar", value: 2000 },
  { name: "Apr", value: 2780 },
  { name: "May", value: 1890 },
  { name: "Jun", value: 2390 },
  { name: "Jul", value: 3490 },
  { name: "Aug", value: 4000 },
  { name: "Sep", value: 3200 },
  { name: "Oct", value: 2800 },
  { name: "Nov", value: 3300 },
  { name: "Dec", value: 4200 },
]

const inventoryData = [
  { name: "In Stock", value: 540 },
  { name: "Low Stock", value: 120 },
  { name: "Out of Stock", value: 45 },
  { name: "Expired", value: 20 },
]

const categoryData = [
  { name: "Antibiotics", value: 120 },
  { name: "Pain Relief", value: 180 },
  { name: "Vitamins", value: 150 },
  { name: "Cardiovascular", value: 90 },
  { name: "Respiratory", value: 60 },
  { name: "Other", value: 105 },
]

const recentOrders = [
  { id: "ORD-001", customer: "John Doe", date: "2023-10-15", amount: 125.50, status: "completed" },
  { id: "ORD-002", customer: "Jane Smith", date: "2023-10-14", amount: 75.20, status: "completed" },
  { id: "ORD-003", customer: "Robert Johnson", date: "2023-10-14", amount: 210.75, status: "processing" },
  { id: "ORD-004", customer: "Emily Davis", date: "2023-10-13", amount: 45.99, status: "completed" },
  { id: "ORD-005", customer: "Michael Brown", date: "2023-10-12", amount: 89.30, status: "cancelled" },
]

const lowStockItems = [
  { id: "PRD-001", name: "Amoxicillin 500mg", stock: 10, threshold: 15 },
  { id: "PRD-002", name: "Ibuprofen 200mg", stock: 8, threshold: 20 },
  { id: "PRD-003", name: "Lisinopril 10mg", stock: 5, threshold: 10 },
  { id: "PRD-004", name: "Metformin 500mg", stock: 12, threshold: 15 },
  { id: "PRD-005", name: "Atorvastatin 20mg", stock: 7, threshold: 12 },
]

const expiringItems = [
  { id: "PRD-006", name: "Cephalexin 250mg", batch: "BT-2023-05", expiry: "2023-11-15" },
  { id: "PRD-007", name: "Azithromycin 250mg", batch: "BT-2023-04", expiry: "2023-11-20" },
  { id: "PRD-008", name: "Prednisone 5mg", batch: "BT-2023-03", expiry: "2023-11-25" },
  { id: "PRD-009", name: "Loratadine 10mg", batch: "BT-2023-06", expiry: "2023-11-30" },
  { id: "PRD-010", name: "Fluticasone Nasal", batch: "BT-2023-07", expiry: "2023-12-05" },
]

// Colors for charts
const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8", "#82ca9d"]

export function AdminDashboard({ className }: AdminDashboardProps) {
  return (
    <div className={className}>
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Sales</p>
                <h3 className="text-2xl font-bold mt-1">$24,780.50</h3>
                <div className="flex items-center mt-1 text-sm text-green-600">
                  <ArrowUp className="h-4 w-4 mr-1" />
                  <span>12% from last month</span>
                </div>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
                <h3 className="text-2xl font-bold mt-1">1,245</h3>
                <div className="flex items-center mt-1 text-sm text-green-600">
                  <ArrowUp className="h-4 w-4 mr-1" />
                  <span>8% from last month</span>
                </div>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <ShoppingCart className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Inventory Value</p>
                <h3 className="text-2xl font-bold mt-1">$156,430.75</h3>
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <ArrowDown className="h-4 w-4 mr-1" />
                  <span>3% from last month</span>
                </div>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Package className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Customers</p>
                <h3 className="text-2xl font-bold mt-1">845</h3>
                <div className="flex items-center mt-1 text-sm text-green-600">
                  <ArrowUp className="h-4 w-4 mr-1" />
                  <span>5% from last month</span>
                </div>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Alert Cards */}
      <div className="grid gap-4 md:grid-cols-2 mb-6">
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20">
          <CardHeader className="pb-2">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-amber-500 mr-2" />
              <CardTitle className="text-lg text-amber-700 dark:text-amber-400">Low Stock Alert</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-amber-700 dark:text-amber-400 mb-4">
              {lowStockItems.length} products are below their minimum stock threshold
            </p>
            <div className="space-y-2">
              {lowStockItems.map(item => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <span className="font-medium">{item.name}</span>
                  <div className="flex items-center">
                    <span className="text-amber-700 dark:text-amber-400 mr-2">
                      {item.stock}/{item.threshold}
                    </span>
                    <Badge variant="outline" className="bg-amber-100 text-amber-700 border-amber-200">
                      Low Stock
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="outline" size="sm" className="w-full border-amber-200 text-amber-700 hover:bg-amber-100">
              View All Low Stock Items
            </Button>
          </CardFooter>
        </Card>
        
        <Card className="border-red-200 bg-red-50 dark:bg-red-950/20">
          <CardHeader className="pb-2">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <CardTitle className="text-lg text-red-700 dark:text-red-400">Expiring Soon</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-red-700 dark:text-red-400 mb-4">
              {expiringItems.length} products are expiring within 30 days
            </p>
            <div className="space-y-2">
              {expiringItems.map(item => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <span className="font-medium">{item.name}</span>
                  <div className="flex items-center">
                    <span className="text-red-700 dark:text-red-400 mr-2">
                      Batch: {item.batch}
                    </span>
                    <Badge variant="outline" className="bg-red-100 text-red-700 border-red-200">
                      Exp: {item.expiry}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="outline" size="sm" className="w-full border-red-200 text-red-700 hover:bg-red-100">
              View All Expiring Items
            </Button>
          </CardFooter>
        </Card>
      </div>
      
      {/* Charts */}
      <Tabs defaultValue="sales" className="mb-6">
        <TabsList className="mb-4">
          <TabsTrigger value="sales">Sales Analytics</TabsTrigger>
          <TabsTrigger value="inventory">Inventory Analytics</TabsTrigger>
        </TabsList>
        
        <TabsContent value="sales">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Sales Overview</CardTitle>
                  <CardDescription>Monthly sales performance for the current year</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Calendar className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                  <Button variant="ghost" size="icon">
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={salesData}
                    margin={{
                      top: 5,
                      right: 30,
                      left: 20,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="value"
                      name="Sales ($)"
                      stroke="#8884d8"
                      activeDot={{ r: 8 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="inventory">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Inventory Status</CardTitle>
                <CardDescription>Current inventory status breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={inventoryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`}
                      >
                        {inventoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Product Categories</CardTitle>
                <CardDescription>Products by category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={categoryData}
                      margin={{
                        top: 5,
                        right: 30,
                        left: 20,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" name="Products" fill="#82ca9d" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
      
      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Latest customer orders</CardDescription>
            </div>
            <Button variant="outline" size="sm">View All Orders</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left font-medium p-2 pl-0">Order ID</th>
                  <th className="text-left font-medium p-2">Customer</th>
                  <th className="text-left font-medium p-2">Date</th>
                  <th className="text-left font-medium p-2">Amount</th>
                  <th className="text-left font-medium p-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b">
                    <td className="p-2 pl-0">{order.id}</td>
                    <td className="p-2">{order.customer}</td>
                    <td className="p-2">{order.date}</td>
                    <td className="p-2">${order.amount.toFixed(2)}</td>
                    <td className="p-2">
                      <Badge
                        variant="outline"
                        className={
                          order.status === "completed"
                            ? "bg-green-100 text-green-700 border-green-200"
                            : order.status === "processing"
                            ? "bg-blue-100 text-blue-700 border-blue-200"
                            : "bg-red-100 text-red-700 border-red-200"
                        }
                      >
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
