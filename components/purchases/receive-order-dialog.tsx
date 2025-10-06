"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CheckCircle, Package, Calendar } from "lucide-react"

interface PurchaseOrderItem {
  id: string
  productName: string
  orderedQuantity: number
  receivedQuantity: number
  unitPrice: number
  batchNumber: string
  expiryDate: string
}

interface PurchaseOrder {
  id: string
  orderNumber: string
  supplierName: string
  orderDate: string
  expectedDate: string
  status: string
  items: PurchaseOrderItem[]
  total: number
}

interface ReceiveOrderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  order: PurchaseOrder | null
  onSave: () => void
}

export function ReceiveOrderDialog({ open, onOpenChange, order, onSave }: ReceiveOrderDialogProps) {
  const [receivingData, setReceivingData] = useState<PurchaseOrderItem[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (order) {
      setReceivingData(
        order.items.map((item) => ({
          ...item,
          receivedQuantity: item.orderedQuantity,
          batchNumber: `B${Date.now()}${Math.floor(Math.random() * 1000)}`,
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        })),
      )
    }
  }, [order])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    console.log("Submitting receiving data:", receivingData)

    try {
      const response = await fetch(`/api/purchase-orders/${order?.id}/receive`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: receivingData }),
      })

      console.log("Response status:", response.status)

      if (response.ok) {
        console.log("Receiving successful!")
        onSave()
        onOpenChange(false)
      } else {
        const errorData = await response.json()
        console.error("Receiving failed:", errorData)
        alert(`Failed to receive order: ${errorData.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error("Error receiving order:", error)
      alert(`Error: ${error}`)
    } finally {
      setLoading(false)
    }
  }

  const updateItem = (index: number, field: keyof PurchaseOrderItem, value: string | number) => {
    setReceivingData((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  const totalReceived = receivingData.reduce((sum, item) => sum + item.receivedQuantity * item.unitPrice, 0)

  if (!order) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Receive Order #{order.orderNumber}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Order Info */}
          <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <Label className="text-sm font-medium">Supplier</Label>
              <p className="text-sm">{order.supplierName}</p>
            </div>
            <div>
              <Label className="text-sm font-medium">Order Date</Label>
              <p className="text-sm">{new Date(order.orderDate).toLocaleDateString()}</p>
            </div>
            <div>
              <Label className="text-sm font-medium">Expected Date</Label>
              <p className="text-sm">{new Date(order.expectedDate).toLocaleDateString()}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Items */}
            <div>
              <Label className="text-lg font-medium">Items to Receive</Label>
              <div className="space-y-4 mt-3">
                {receivingData.map((item, index) => (
                  <div key={item.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium">{item.productName}</h4>
                        <p className="text-sm text-gray-600">
                          Ordered: {item.orderedQuantity} units @ ${item.unitPrice.toFixed(2)}
                        </p>
                      </div>
                      <Badge variant="outline">${(item.orderedQuantity * item.unitPrice).toFixed(2)}</Badge>
                    </div>

                    <div className="grid grid-cols-4 gap-3">
                      <div>
                        <Label className="text-sm">Received Quantity</Label>
                        <Input
                          type="number"
                          value={item.receivedQuantity}
                          onChange={(e) => updateItem(index, "receivedQuantity", Number.parseInt(e.target.value))}
                          min="0"
                          max={item.orderedQuantity}
                        />
                      </div>
                      <div>
                        <Label className="text-sm">Batch Number</Label>
                        <Input
                          value={item.batchNumber}
                          onChange={(e) => updateItem(index, "batchNumber", e.target.value)}
                          placeholder="Enter batch number"
                        />
                      </div>
                      <div>
                        <Label className="text-sm">Expiry Date</Label>
                        <Input
                          type="date"
                          value={item.expiryDate}
                          onChange={(e) => updateItem(index, "expiryDate", e.target.value)}
                        />
                      </div>
                      <div className="flex items-end">
                        <div className="text-sm">
                          <div className="font-medium">Received Value</div>
                          <div className="text-gray-600">${(item.receivedQuantity * item.unitPrice).toFixed(2)}</div>
                        </div>
                      </div>
                    </div>

                    {item.receivedQuantity !== item.orderedQuantity && (
                      <div className="flex items-center gap-2 text-sm text-yellow-600">
                        <Calendar className="h-4 w-4" />
                        Partial delivery: {item.receivedQuantity} of {item.orderedQuantity} units
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Summary */}
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
              <div>
                <div className="font-medium">Total Received Value</div>
                <div className="text-sm text-gray-600">
                  {receivingData.reduce((sum, item) => sum + item.receivedQuantity, 0)} items
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">${totalReceived.toFixed(2)}</div>
                <div className="text-sm text-gray-600">of ${order.total.toFixed(2)} ordered</div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                {loading ? "Processing..." : "Complete Receiving"}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
