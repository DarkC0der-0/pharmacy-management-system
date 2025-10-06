"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { Plus, Search, Filter, FileText, Truck, Clock, CheckCircle, XCircle, Check, MoreVertical, Eye, Edit } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { PurchaseOrderDialog } from "@/components/purchases/purchase-order-dialog"
import { ReceiveOrderDialog } from "@/components/purchases/receive-order-dialog"

interface PurchaseOrder {
  id: string
  orderNumber: string
  supplier: {
    name: string
    contactPerson: string
  }
  user: {
    name: string
  }
  status: "PENDING" | "APPROVED" | "ORDERED" | "PARTIALLY_RECEIVED" | "RECEIVED" | "CANCELLED"
  orderDate: string
  expectedDate: string
  receivedDate: string
  totalAmount: number
  notes: string
  items: Array<{
    id: string
    product: {
      name: string
      brand: string
      strength: string
    }
    quantity: number
    unitPrice: number
    totalPrice: number
    receivedQty: number
  }>
}

export default function PurchaseOrdersPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false)
  const [isReceiveDialogOpen, setIsReceiveDialogOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null)
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const approveMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const response = await fetch(`/api/purchase-orders/${orderId}/approve`, {
        method: "POST",
      })
      if (!response.ok) throw new Error("Failed to approve order")
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["purchase-orders"] })
      toast({
        title: "Success",
        description: "Purchase order approved successfully",
      })
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to approve purchase order",
        variant: "destructive",
      })
    },
  })

  const handleApprove = (orderId: string) => {
    if (confirm("Are you sure you want to approve this purchase order?")) {
      approveMutation.mutate(orderId)
    }
  }

  const { data: orders, isLoading } = useQuery({
    queryKey: ["purchase-orders", searchTerm],
    queryFn: async () => {
      const response = await fetch(`/api/purchase-orders?search=${searchTerm}`)
      if (!response.ok) throw new Error("Failed to fetch purchase orders")
      return response.json()
    },
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Clock className="h-4 w-4 text-yellow-600" />
      case "APPROVED":
        return <CheckCircle className="h-4 w-4 text-blue-600" />
      case "ORDERED":
        return <FileText className="h-4 w-4 text-purple-600" />
      case "PARTIALLY_RECEIVED":
        return <Truck className="h-4 w-4 text-orange-600" />
      case "RECEIVED":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "CANCELLED":
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      PENDING: "secondary",
      APPROVED: "outline",
      ORDERED: "default",
      PARTIALLY_RECEIVED: "secondary",
      RECEIVED: "default",
      CANCELLED: "destructive",
    }
    return <Badge variant={variants[status] || "outline"}>{status.replace("_", " ")}</Badge>
  }

  const handleReceiveOrder = (order: PurchaseOrder) => {
    // Transform the order data to match ReceiveOrderDialog's expected format
    const transformedOrder = {
      id: order.id,
      orderNumber: order.orderNumber,
      supplierName: order.supplier.name,
      orderDate: order.orderDate,
      expectedDate: order.expectedDate,
      status: order.status,
      total: order.totalAmount,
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

  const statusCounts = orders?.reduce((acc: Record<string, number>, order: PurchaseOrder) => {
    acc[order.status] = (acc[order.status] || 0) + 1
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Purchase Orders</h1>
          <p className="text-muted-foreground">Manage purchase orders and track deliveries</p>
        </div>
        <Button onClick={() => setIsOrderDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Purchase Order
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search orders by number, supplier, or status..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" />
              Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Status Overview */}
      <div className="grid gap-4 md:grid-cols-6">
        {[
          { status: "PENDING", label: "Pending", icon: Clock, color: "text-yellow-600" },
          { status: "APPROVED", label: "Approved", icon: CheckCircle, color: "text-blue-600" },
          { status: "ORDERED", label: "Ordered", icon: FileText, color: "text-purple-600" },
          { status: "PARTIALLY_RECEIVED", label: "Partial", icon: Truck, color: "text-orange-600" },
          { status: "RECEIVED", label: "Received", icon: CheckCircle, color: "text-green-600" },
          { status: "CANCELLED", label: "Cancelled", icon: XCircle, color: "text-red-600" },
        ].map((item, index) => (
          <motion.div
            key={item.status}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{item.label}</CardTitle>
                <item.icon className={`h-4 w-4 ${item.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{statusCounts?.[item.status] || 0}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Purchase Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5" />
            Purchase Orders
          </CardTitle>
          <CardDescription>Track and manage all purchase orders</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order Details</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders?.map((order: PurchaseOrder, index: number) => {
                  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0)
                  const receivedItems = order.items.reduce((sum, item) => sum + item.receivedQty, 0)
                  const progressPercentage = totalItems > 0 ? (receivedItems / totalItems) * 100 : 0

                  return (
                    <motion.tr
                      key={order.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">{order.orderNumber}</div>
                          <div className="text-sm text-muted-foreground">
                            {order.items.length} items • Created by {order.user.name}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">{order.supplier.name}</div>
                          <div className="text-sm text-muted-foreground">{order.supplier.contactPerson}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(order.status)}
                          {getStatusBadge(order.status)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm">Ordered: {new Date(order.orderDate).toLocaleDateString()}</div>
                          {order.expectedDate && (
                            <div className="text-sm text-muted-foreground">
                              Expected: {new Date(order.expectedDate).toLocaleDateString()}
                            </div>
                          )}
                          {order.receivedDate && (
                            <div className="text-sm text-green-600">
                              Received: {new Date(order.receivedDate).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">${order.totalAmount.toFixed(2)}</div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm">
                            {receivedItems}/{totalItems} items
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full transition-all duration-300"
                              style={{ width: `${progressPercentage}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            
                            {order.status === "PENDING" && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => handleApprove(order.id)}>
                                  <Check className="mr-2 h-4 w-4" />
                                  Approve Order
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive">
                                  <XCircle className="mr-2 h-4 w-4" />
                                  Cancel Order
                                </DropdownMenuItem>
                              </>
                            )}
                            
                            {(order.status === "APPROVED" || order.status === "ORDERED" || order.status === "PARTIALLY_RECEIVED") && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => handleReceiveOrder(order)}>
                                  <Truck className="mr-2 h-4 w-4" />
                                  Receive Goods
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </motion.tr>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <PurchaseOrderDialog open={isOrderDialogOpen} onOpenChange={setIsOrderDialogOpen} />
      <ReceiveOrderDialog open={isReceiveDialogOpen} onOpenChange={setIsReceiveDialogOpen} order={selectedOrder} />
    </div>
  )
}
