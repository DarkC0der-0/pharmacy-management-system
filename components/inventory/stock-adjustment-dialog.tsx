"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

interface StockAdjustmentForm {
  productId: string
  batchId: string
  adjustmentType: "INCREASE" | "DECREASE" | "CORRECTION"
  quantity: number
  reason: string
}

interface StockAdjustmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function StockAdjustmentDialog({ open, onOpenChange }: StockAdjustmentDialogProps) {
  const [selectedProduct, setSelectedProduct] = useState("")
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const { data: products } = useQuery({
    queryKey: ["products-list"],
    queryFn: async () => {
      const response = await fetch("/api/products?limit=1000")
      if (!response.ok) throw new Error("Failed to fetch products")
      const data = await response.json()
      return data.products
    },
  })

  const { data: batches } = useQuery({
    queryKey: ["product-batches", selectedProduct],
    queryFn: async () => {
      if (!selectedProduct) return []
      const response = await fetch(`/api/products/${selectedProduct}/batches`)
      if (!response.ok) throw new Error("Failed to fetch batches")
      return response.json()
    },
    enabled: !!selectedProduct,
  })

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<StockAdjustmentForm>()

  const mutation = useMutation({
    mutationFn: async (data: StockAdjustmentForm) => {
      console.log("Submitting adjustment:", data)
      
      const response = await fetch("/api/inventory/adjustments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to create adjustment")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stock-adjustments"] })
      queryClient.invalidateQueries({ queryKey: ["products"] })
      queryClient.invalidateQueries({ queryKey: ["batches"] })
      toast({
        title: "Success",
        description: "Stock adjustment recorded successfully",
      })
      onOpenChange(false)
      reset()
      setSelectedProduct("")
    },
    onError: (error: any) => {
      console.error("Adjustment error:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to record stock adjustment",
        variant: "destructive",
      })
    },
  })

  const onSubmit = (data: StockAdjustmentForm) => {
    mutation.mutate(data)
  }

  useEffect(() => {
    if (!open) {
      reset()
      setSelectedProduct("")
    }
  }, [open, reset])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Stock Adjustment</DialogTitle>
          <DialogDescription>Record inventory adjustments and corrections</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="productId">Product *</Label>
            <Select
              onValueChange={(value) => {
                setValue("productId", value)
                setSelectedProduct(value)
                setValue("batchId", "") // Reset batch selection
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select product" />
              </SelectTrigger>
              <SelectContent>
                {products?.map((product: any) => (
                  <SelectItem key={product.id} value={product.id}>
                    {product.name} - {product.brand} {product.strength}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="batchId">Batch *</Label>
            <Select onValueChange={(value) => setValue("batchId", value)} disabled={!selectedProduct}>
              <SelectTrigger>
                <SelectValue placeholder="Select batch" />
              </SelectTrigger>
              <SelectContent>
                {batches?.map((batch: any) => (
                  <SelectItem key={batch.id} value={batch.id}>
                    {batch.batchNumber} (Current: {batch.quantity} units)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="adjustmentType">Adjustment Type *</Label>
            <Select onValueChange={(value) => setValue("adjustmentType", value as any)}>
              <SelectTrigger>
                <SelectValue placeholder="Select adjustment type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="INCREASE">Increase Stock</SelectItem>
                <SelectItem value="DECREASE">Decrease Stock</SelectItem>
                <SelectItem value="CORRECTION">Stock Correction</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity *</Label>
            <Input
              id="quantity"
              type="number"
              {...register("quantity", {
                required: "Quantity is required",
                min: { value: 1, message: "Quantity must be at least 1" },
              })}
              placeholder="Enter quantity"
            />
            {errors.quantity && <p className="text-sm text-destructive">{errors.quantity.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason *</Label>
            <Textarea
              id="reason"
              {...register("reason", { required: "Reason is required" })}
              placeholder="Explain the reason for this adjustment..."
              rows={3}
            />
            {errors.reason && <p className="text-sm text-destructive">{errors.reason.message}</p>}
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Recording..." : "Record Adjustment"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
