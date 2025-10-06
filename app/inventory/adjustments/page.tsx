"use client"

import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { Plus, Search, TrendingUp, TrendingDown, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { StockAdjustmentDialog } from "@/components/inventory/stock-adjustment-dialog"
import { useToast } from "@/hooks/use-toast"

interface StockAdjustment {
  id: string
  product: {
    name: string
    brand: string
    strength: string
  }
  batch: {
    batchNumber: string
  }
  adjustmentType: "INCREASE" | "DECREASE" | "CORRECTION"
  quantity: number
  reason: string
  user: {
    name: string
  }
  createdAt: string
}

export default function StockAdjustmentsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const { data: adjustments, isLoading } = useQuery({
    queryKey: ["stock-adjustments", searchTerm],
    queryFn: async () => {
      const response = await fetch(`/api/inventory/adjustments?search=${searchTerm}`)
      if (!response.ok) throw new Error("Failed to fetch adjustments")
      return response.json()
    },
  })

  const getAdjustmentIcon = (type: string) => {
    switch (type) {
      case "INCREASE":
        return <TrendingUp className="h-4 w-4 text-green-600" />
      case "DECREASE":
        return <TrendingDown className="h-4 w-4 text-red-600" />
      case "CORRECTION":
        return <RotateCcw className="h-4 w-4 text-blue-600" />
      default:
        return null
    }
  }

  const getAdjustmentBadge = (type: string) => {
    switch (type) {
      case "INCREASE":
        return <Badge className="bg-green-100 text-green-800">Increase</Badge>
      case "DECREASE":
        return <Badge className="bg-red-100 text-red-800">Decrease</Badge>
      case "CORRECTION":
        return <Badge className="bg-blue-100 text-blue-800">Correction</Badge>
      default:
        return <Badge variant="outline">{type}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Stock Adjustments</h1>
          <p className="text-muted-foreground">Track inventory adjustments and corrections</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Adjustment
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search adjustments by product name or reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Adjustments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Stock Adjustment History</CardTitle>
          <CardDescription>All inventory adjustments and their details</CardDescription>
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
                  <TableHead>Product</TableHead>
                  <TableHead>Batch</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {adjustments?.map((adjustment: StockAdjustment, index: number) => (
                  <motion.tr
                    key={adjustment.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">{adjustment.product.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {adjustment.product.brand} • {adjustment.product.strength}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-mono text-sm">{adjustment.batch.batchNumber}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getAdjustmentIcon(adjustment.adjustmentType)}
                        {getAdjustmentBadge(adjustment.adjustmentType)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div
                        className={`font-medium ${
                          adjustment.adjustmentType === "INCREASE"
                            ? "text-green-600"
                            : adjustment.adjustmentType === "DECREASE"
                              ? "text-red-600"
                              : "text-blue-600"
                        }`}
                      >
                        {adjustment.adjustmentType === "INCREASE"
                          ? "+"
                          : adjustment.adjustmentType === "DECREASE"
                            ? "-"
                            : "±"}
                        {adjustment.quantity}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{adjustment.reason}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{adjustment.user.name}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{new Date(adjustment.createdAt).toLocaleDateString()}</div>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <StockAdjustmentDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
    </div>
  )
}
