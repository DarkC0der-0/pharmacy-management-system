"use client"

import { useQuery } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { AlertTriangle, Package, Calendar, TrendingDown } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function StockAlertsPage() {
  const { data: alerts, isLoading } = useQuery({
    queryKey: ["stock-alerts"],
    queryFn: async () => {
      const response = await fetch("/api/inventory/alerts")
      if (!response.ok) throw new Error("Failed to fetch alerts")
      return response.json()
    },
  })

  const alertTypes = [
    {
      title: "Low Stock",
      count: alerts?.lowStock?.length || 0,
      icon: TrendingDown,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      title: "Out of Stock",
      count: alerts?.outOfStock?.length || 0,
      icon: Package,
      color: "text-red-600",
      bgColor: "bg-red-50",
    },
    {
      title: "Expiring Soon",
      count: alerts?.expiringSoon?.length || 0,
      icon: Calendar,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
    },
    {
      title: "Expired",
      count: alerts?.expired?.length || 0,
      icon: AlertTriangle,
      color: "text-red-600",
      bgColor: "bg-red-50",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Stock Alerts</h1>
          <p className="text-muted-foreground">Monitor low stock levels and expiry warnings</p>
        </div>
        <Button>Refresh Alerts</Button>
      </div>

      {/* Alert Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        {alertTypes.map((alertType, index) => (
          <motion.div
            key={alertType.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{alertType.title}</CardTitle>
                <alertType.icon className={`h-4 w-4 ${alertType.color}`} />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${alertType.color}`}>{alertType.count}</div>
                <p className="text-xs text-muted-foreground">Items requiring attention</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Critical Alerts */}
      {(alerts?.outOfStock?.length > 0 || alerts?.expired?.length > 0) && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            You have {alerts.outOfStock?.length || 0} out-of-stock items and {alerts.expired?.length || 0} expired
            batches that require immediate attention.
          </AlertDescription>
        </Alert>
      )}

      {/* Low Stock Items */}
      {alerts?.lowStock?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingDown className="mr-2 h-5 w-5 text-orange-600" />
              Low Stock Items
            </CardTitle>
            <CardDescription>Products below minimum stock level</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Current Stock</TableHead>
                  <TableHead>Min Level</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {alerts.lowStock.map((item: any, index: number) => (
                  <motion.tr
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {item.brand} • {item.strength}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-orange-600">{item.currentStock}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-muted-foreground">{item.minStockLevel}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">Low Stock</Badge>
                    </TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline">
                        Reorder
                      </Button>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Out of Stock Items */}
      {alerts?.outOfStock?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Package className="mr-2 h-5 w-5 text-red-600" />
              Out of Stock Items
            </CardTitle>
            <CardDescription>Products with zero inventory</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Last Stock Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {alerts.outOfStock.map((item: any, index: number) => (
                  <motion.tr
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {item.brand} • {item.strength}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-muted-foreground">
                        {item.lastStockDate ? new Date(item.lastStockDate).toLocaleDateString() : "N/A"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="destructive">Out of Stock</Badge>
                    </TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline">
                        Urgent Reorder
                      </Button>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Expiring Soon */}
      {alerts?.expiringSoon?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="mr-2 h-5 w-5 text-yellow-600" />
              Expiring Soon
            </CardTitle>
            <CardDescription>Batches expiring within 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Batch Number</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Expiry Date</TableHead>
                  <TableHead>Days Left</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {alerts.expiringSoon.map((batch: any, index: number) => (
                  <motion.tr
                    key={batch.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">{batch.product.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {batch.product.brand} • {batch.product.strength}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-mono text-sm">{batch.batchNumber}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{batch.quantity} units</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{new Date(batch.expiryDate).toLocaleDateString()}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{batch.daysLeft} days</Badge>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      )}
    </div>
  )
}
