"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

interface Batch {
  id?: string
  productId: string
  batchNumber: string
  expiryDate: string
  manufactureDate: string
  quantity: number
  costPrice: number
  supplierId: string
}

interface BatchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  batch?: Batch | null
}

export function BatchDialog({ open, onOpenChange, batch }: BatchDialogProps) {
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

  const { data: suppliers } = useQuery({
    queryKey: ["suppliers-list"],
    queryFn: async () => {
      const response = await fetch("/api/suppliers")
      if (!response.ok) throw new Error("Failed to fetch suppliers")
      return response.json()
    },
  })

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<Batch>()

  const mutation = useMutation({
    mutationFn: async (data: Batch) => {
      const url = batch ? `/api/batches/${batch.id}` : "/api/batches"
      const method = batch ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error("Failed to save batch")
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["batches"] })
      toast({
        title: "Success",
        description: `Batch ${batch ? "updated" : "created"} successfully`,
      })
      onOpenChange(false)
      reset()
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save batch",
        variant: "destructive",
      })
    },
  })

  useEffect(() => {
    if (batch) {
      reset(batch)
    } else {
      reset({
        productId: "",
        batchNumber: "",
        expiryDate: "",
        manufactureDate: "",
        quantity: 0,
        costPrice: 0,
        supplierId: "",
      })
    }
  }, [batch, reset])

  const onSubmit = (data: Batch) => {
    mutation.mutate(data)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{batch ? "Edit Batch" : "Add New Batch"}</DialogTitle>
          <DialogDescription>
            {batch ? "Update batch information" : "Add a new product batch to inventory"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="productId">Product *</Label>
            <Select onValueChange={(value) => setValue("productId", value)}>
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
            <Label htmlFor="batchNumber">Batch Number *</Label>
            <Input
              id="batchNumber"
              {...register("batchNumber", { required: "Batch number is required" })}
              placeholder="e.g., BATCH-001"
            />
            {errors.batchNumber && <p className="text-sm text-destructive">{errors.batchNumber.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                type="number"
                {...register("quantity", {
                  required: "Quantity is required",
                  min: { value: 1, message: "Quantity must be at least 1" },
                })}
              />
              {errors.quantity && <p className="text-sm text-destructive">{errors.quantity.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="costPrice">Cost Price ($) *</Label>
              <Input
                id="costPrice"
                type="number"
                step="0.01"
                {...register("costPrice", {
                  required: "Cost price is required",
                  min: { value: 0, message: "Price must be positive" },
                })}
              />
              {errors.costPrice && <p className="text-sm text-destructive">{errors.costPrice.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="manufactureDate">Manufacture Date</Label>
              <Input id="manufactureDate" type="date" {...register("manufactureDate")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expiryDate">Expiry Date *</Label>
              <Input id="expiryDate" type="date" {...register("expiryDate", { required: "Expiry date is required" })} />
              {errors.expiryDate && <p className="text-sm text-destructive">{errors.expiryDate.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="supplierId">Supplier</Label>
            <Select onValueChange={(value) => setValue("supplierId", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select supplier" />
              </SelectTrigger>
              <SelectContent>
                {suppliers?.map((supplier: any) => (
                  <SelectItem key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : batch ? "Update Batch" : "Add Batch"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
