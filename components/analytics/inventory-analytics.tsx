'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Package, AlertTriangle, TrendingDown, CheckCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

const stockLevels = [
  { category: 'Antibiotics', inStock: 245, lowStock: 12, outOfStock: 3 },
  { category: 'Pain Relief', inStock: 189, lowStock: 8, outOfStock: 2 },
  { category: 'Diabetes', inStock: 156, lowStock: 15, outOfStock: 5 },
  { category: 'Cardiovascular', inStock: 198, lowStock: 10, outOfStock: 1 },
  { category: 'Respiratory', inStock: 134, lowStock: 18, outOfStock: 4 },
]

const stockStatus = [
  { name: 'In Stock', value: 922, color: '#10b981' },
  { name: 'Low Stock', value: 63, color: '#f59e0b' },
  { name: 'Out of Stock', value: 15, color: '#ef4444' },
]

const expiringProducts = [
  { name: 'Amoxicillin 500mg', quantity: 45, expiryDate: '2024-02-15', daysLeft: 10 },
  { name: 'Ibuprofen 400mg', quantity: 32, expiryDate: '2024-02-20', daysLeft: 15 },
  { name: 'Cetirizine 10mg', quantity: 28, expiryDate: '2024-02-25', daysLeft: 20 },
]

export function InventoryAnalytics() {
  const totalProducts = stockStatus.reduce((sum, item) => sum + item.value, 0)
  const stockPercentage = (stockStatus[0].value / totalProducts) * 100

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProducts}</div>
            <p className="text-xs text-muted-foreground">Across all categories</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Stock</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stockStatus[0].value}</div>
            <p className="text-xs text-green-600">{stockPercentage.toFixed(1)}% of inventory</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stockStatus[1].value}</div>
            <p className="text-xs text-yellow-600">Needs reordering</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stockStatus[2].value}</div>
            <p className="text-xs text-red-600">Urgent action needed</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Stock Levels by Category */}
        <Card>
          <CardHeader>
            <CardTitle>Stock Levels by Category</CardTitle>
            <CardDescription>Inventory status across categories</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stockLevels}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="category" className="text-xs" angle={-45} textAnchor="end" height={80} />
                <YAxis className="text-xs" />
                <Tooltip />
                <Legend />
                <Bar dataKey="inStock" fill="#10b981" name="In Stock" />
                <Bar dataKey="lowStock" fill="#f59e0b" name="Low Stock" />
                <Bar dataKey="outOfStock" fill="#ef4444" name="Out of Stock" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Stock Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Stock Status Distribution</CardTitle>
            <CardDescription>Overall inventory health</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stockStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {stockStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Expiring Products */}
      <Card>
        <CardHeader>
          <CardTitle>Products Expiring Soon</CardTitle>
          <CardDescription>Items expiring within 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {expiringProducts.map((product, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Quantity: {product.quantity} • Expires: {product.expiryDate}
                  </p>
                </div>
                <Badge variant={product.daysLeft <= 10 ? 'destructive' : 'default'}>
                  {product.daysLeft} days left
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
