"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { Package, Search, CheckCircle, Clock, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ReceiveOrderDialog } from "@/components/purchases/receive-order-dialog"

interface PurchaseOrder {
  id: string
  orderNumber: string
  supplier: {
    name: string
    contactPerson: string
  }
  status: "PENDING" | "APPROVED" | "ORDERED" | "PARTIALLY_RECEIVED" | "RECEIVED" | "CANCELLED"
  orderDate: string
  expectedDate: string
  totalAmount: number
  items: Array<{
    id: string
    product: {
      name: string
      brand: string
      strength: string
    }
    quantity: number
    unitPrice: number
    receivedQty: number
  }>
}

export default function ReceivingPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isReceiveDialogOpen, setIsReceiveDialogOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null)

  const { data: orders, isLoading, error } = useQuery({
    queryKey: ["purchase-orders-receiving", searchTerm],
    queryFn: async () => {
      const response = await fetch(`/api/purchase-orders?search=${searchTerm}`)
      if (!response.ok) throw new Error("Failed to fetch purchase orders")
      const data = await response.json()
      console.log("All purchase orders:", data)
      console.log("Order statuses:", data.map((o: any) => ({ id: o.orderNumber, status: o.status })))
      
      // Filter only orders that can be received (APPROVED, ORDERED, or PARTIALLY_RECEIVED)
      const filtered = data.filter((order: PurchaseOrder) => 
        order.status === "APPROVED" || 
        order.status === "ORDERED" || 
        order.status === "PARTIALLY_RECEIVED"
      )
      console.log("Filtered orders for receiving:", filtered)
      return filtered
    },
  })

  if (error) {
    console.error("Error fetching orders:", error)
  }

  const handleReceive = (order: PurchaseOrder) => {
    // Transform the order data to match ReceiveOrderDialog's expected format
    const transformedOrder = {
      id: order.id,
      orderNumber: order.orderNumber,
      supplierName: order.supplier.name,
      orderDate: order.orderDate,
      expectedDate: order.expectedDate,
      status: order.status,
      total: order.totalAmount, // Add the total field
      items: order.items.map(item => ({
        id: item.id,
        productName: `${item.product.name} - ${item.product.brand} ${item.product.strength}`,
        orderedQuantity: item.quantity,
        receivedQuantity: item.receivedQty || 0,
        unitPrice: item.unitPrice,
        batchNumber: "",
        expiryDate: "",
      })),
    }
    setSelectedOrder(transformedOrder as any)
    setIsReceiveDialogOpen(true)
  }

  const handleSaveReceipt = () => {
    // Refresh the orders list after receiving
    window.location.reload()
  }

  const getStatusBadge = (status: string) => {
    if (status === "APPROVED") {
      return <Badge className="bg-blue-100 text-blue-800">Approved</Badge>
    }
    if (status === "ORDERED") {
      return <Badge className="bg-purple-100 text-purple-800">Ordered</Badge>
    }
    return <Badge className="bg-orange-100 text-orange-800">Partially Received</Badge>
  }

  const calculatePendingItems = (items: PurchaseOrder["items"]) => {
    return items.filter(item => item.receivedQty < item.quantity).length
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Goods Receiving</h1>
          <p className="text-muted-foreground">Receive and verify incoming purchase orders</p>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search by order number or supplier..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Receipts</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {orders?.filter((o: PurchaseOrder) => 
                o.status === "APPROVED" || o.status === "ORDERED"
              ).length || 0}
            </div>
            <p className="text-xs text-muted-foreground">Orders awaiting receipt</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Partial Receipts</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {orders?.filter((o: PurchaseOrder) => o.status === "PARTIALLY_RECEIVED").length || 0}
            </div>
            <p className="text-xs text-muted-foreground">Partially received orders</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${orders?.reduce((sum: number, o: PurchaseOrder) => sum + o.totalAmount, 0).toFixed(2) || "0.00"}
            </div>
            <p className="text-xs text-muted-foreground">Pending receipt value</p>
          </CardContent>
        </Card>
      </div>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Orders Ready for Receiving</CardTitle>
          <CardDescription>Purchase orders that can be received</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : orders && orders.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order Number</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Order Date</TableHead>
                  <TableHead>Expected Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Pending Items</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order: PurchaseOrder, index: number) => (
                  <motion.tr
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <TableCell>
                      <div className="font-medium">{order.orderNumber}</div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">{order.supplier.name}</div>
                        <div className="text-sm text-muted-foreground">{order.supplier.contactPerson}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{new Date(order.orderDate).toLocaleDateString()}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {order.expectedDate ? new Date(order.expectedDate).toLocaleDateString() : "N/A"}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(order.status)}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{calculatePendingItems(order.items)}</span>
                        <span className="text-sm text-muted-foreground">/ {order.items.length}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">${order.totalAmount.toFixed(2)}</div>
                    </TableCell>
                    <TableCell>
                      <Button size="sm" onClick={() => handleReceive(order)}>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Receive
                      </Button>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Package className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No Orders to Receive</h3>
              <p className="text-sm text-muted-foreground">
                There are no purchase orders ready for receiving at the moment.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedOrder && (
        <ReceiveOrderDialog
          open={isReceiveDialogOpen}
          onOpenChange={setIsReceiveDialogOpen}
          order={selectedOrder}
          onSave={handleSaveReceipt}
        />
      )}
    </div>
  )
}
