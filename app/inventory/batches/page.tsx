"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { Plus, Search, Filter, Calendar, AlertTriangle, Package2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { BatchDialog } from "@/components/inventory/batch-dialog"

interface Batch {
  id: string
  batchNumber: string
  product: {
    name: string
    brand: string
    strength: string
  }
  expiryDate: string
  manufactureDate: string
  quantity: number
  costPrice: number
  supplier: {
    name: string
  }
  receivedDate: string
  isActive: boolean
}

export default function BatchesPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null)

  const { data: batches, isLoading } = useQuery({
    queryKey: ["batches", searchTerm],
    queryFn: async () => {
      const response = await fetch(`/api/batches?search=${searchTerm}`)
      if (!response.ok) throw new Error("Failed to fetch batches")
      return response.json()
    },
  })

  const getExpiryStatus = (expiryDate: string) => {
    const expiry = new Date(expiryDate)
    const now = new Date()
    const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

    if (daysUntilExpiry < 0) return { label: "Expired", variant: "destructive" as const, days: daysUntilExpiry }
    if (daysUntilExpiry <= 30) return { label: "Expiring Soon", variant: "secondary" as const, days: daysUntilExpiry }
    if (daysUntilExpiry <= 90) return { label: "Near Expiry", variant: "outline" as const, days: daysUntilExpiry }
    return { label: "Good", variant: "default" as const, days: daysUntilExpiry }
  }

  const handleAdd = () => {
    setSelectedBatch(null)
    setIsDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Batch Management</h1>
          <p className="text-muted-foreground">Track product batches, expiry dates, and stock levels</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Add Batch
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search batches by product name or batch number..."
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

      {/* Expiry Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Expired</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {batches?.filter((b: Batch) => getExpiryStatus(b.expiryDate).days < 0).length || 0}
              </div>
              <p className="text-xs text-muted-foreground">Batches expired</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
              <Calendar className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {batches?.filter((b: Batch) => {
                  const status = getExpiryStatus(b.expiryDate)
                  return status.days >= 0 && status.days <= 30
                }).length || 0}
              </div>
              <p className="text-xs text-muted-foreground">Within 30 days</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Near Expiry</CardTitle>
              <Calendar className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {batches?.filter((b: Batch) => {
                  const status = getExpiryStatus(b.expiryDate)
                  return status.days > 30 && status.days <= 90
                }).length || 0}
              </div>
              <p className="text-xs text-muted-foreground">Within 90 days</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Batches</CardTitle>
              <Package2 className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{batches?.length || 0}</div>
              <p className="text-xs text-muted-foreground">Active batches</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Batches Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Package2 className="mr-2 h-5 w-5" />
            Batch Inventory
          </CardTitle>
          <CardDescription>Monitor batch expiry dates and stock levels</CardDescription>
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
                  <TableHead>Batch Number</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Expiry Status</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {batches?.map((batch: Batch, index: number) => {
                  const expiryStatus = getExpiryStatus(batch.expiryDate)

                  return (
                    <motion.tr
                      key={batch.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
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
                        <div className="space-y-1">
                          <Badge variant={expiryStatus.variant}>{expiryStatus.label}</Badge>
                          <div className="text-xs text-muted-foreground">
                            {expiryStatus.days >= 0
                              ? `${expiryStatus.days} days left`
                              : `Expired ${Math.abs(expiryStatus.days)} days ago`}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Exp: {new Date(batch.expiryDate).toLocaleDateString()}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{batch.supplier?.name || "N/A"}</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">${batch.costPrice.toFixed(2)}</div>
                      </TableCell>
                    </motion.tr>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <BatchDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} batch={selectedBatch} />
    </div>
  )
}
