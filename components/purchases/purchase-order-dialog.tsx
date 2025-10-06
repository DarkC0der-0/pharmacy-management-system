"use client"

import { useState, useEffect } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { Plus, Trash2, Search } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"

interface PurchaseOrderForm {
  supplierId: string
  expectedDate: string
  notes: string
  items: Array<{
    productId: string
    quantity: number
    unitPrice: number
  }>
}

interface PurchaseOrderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PurchaseOrderDialog({ open, onOpenChange }: PurchaseOrderDialogProps) {
  const [productSearch, setProductSearch] = useState("")
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const { data: suppliers } = useQuery({
    queryKey: ["suppliers-list"],
    queryFn: async () => {
      const response = await fetch("/api/suppliers")
      if (!response.ok) throw new Error("Failed to fetch suppliers")
      return response.json()
    },
  })

  // Fetch all products for dropdown
  const { data: allProducts } = useQuery({
    queryKey: ["products-all"],
    queryFn: async () => {
      const response = await fetch(`/api/products?limit=1000`)
      if (!response.ok) throw new Error("Failed to fetch products")
      const data = await response.json()
      return data.products
    },
  })

  // Search products for quick add
  const { data: searchResults } = useQuery({
    queryKey: ["products-search", productSearch],
    queryFn: async () => {
      if (!productSearch.trim()) return []
      const response = await fetch(`/api/products?search=${productSearch}&limit=20`)
      if (!response.ok) throw new Error("Failed to search products")
      const data = await response.json()
      return data.products
    },
    enabled: productSearch.length > 2,
  })

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<PurchaseOrderForm>({
    defaultValues: {
      items: [{ productId: "", quantity: 1, unitPrice: 0 }],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  })

  const watchedItems = watch("items")

  const mutation = useMutation({
    mutationFn: async (data: PurchaseOrderForm) => {
      console.log("Submitting purchase order:", data)
      
      const response = await fetch("/api/purchase-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to create purchase order")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["purchase-orders"] })
      toast({
        title: "Success",
        description: "Purchase order created successfully",
      })
      onOpenChange(false)
      reset()
    },
    onError: (error: any) => {
      console.error("Purchase order error:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to create purchase order",
        variant: "destructive",
      })
    },
  })

  const onSubmit = (data: PurchaseOrderForm) => {
    // Filter out empty items and convert to proper types
    const validItems = data.items
      .filter((item) => item.productId && item.quantity > 0)
      .map((item) => ({
        productId: item.productId,
        quantity: Number(item.quantity), // Convert to number
        unitPrice: Number(item.unitPrice), // Convert to number
      }))
    
    if (validItems.length === 0) {
      toast({
        title: "No items",
        description: "Please add at least one item to the purchase order",
        variant: "destructive",
      })
      return
    }

    mutation.mutate({
      ...data,
      items: validItems,
    })
  }

  const addItem = () => {
    append({ productId: "", quantity: 1, unitPrice: 0 })
  }

  const calculateTotal = () => {
    return watchedItems.reduce((sum, item) => sum + (item.quantity || 0) * (item.unitPrice || 0), 0)
  }

  const getProductInfo = (productId: string) => {
    return allProducts?.find((p: any) => p.id === productId)
  }

  useEffect(() => {
    if (!open) {
      reset({
        supplierId: "",
        expectedDate: "",
        notes: "",
        items: [{ productId: "", quantity: 1, unitPrice: 0 }],
      })
      setProductSearch("")
    }
  }, [open, reset])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Purchase Order</DialogTitle>
          <DialogDescription>Create a new purchase order for inventory replenishment</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Order Details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="supplierId">Supplier *</Label>
              <Select onValueChange={(value) => setValue("supplierId", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select supplier" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers?.map((supplier: any) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.name} - {supplier.contactPerson}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="expectedDate">Expected Delivery Date</Label>
              <Input id="expectedDate" type="date" {...register("expectedDate")} />
            </div>
          </div>

          {/* Product Search */}
          <div className="space-y-2">
            <Label>Search Products to Add</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search products by name or brand..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            {searchResults && searchResults.length > 0 && (
              <div className="max-h-40 overflow-auto border rounded-md">
                {searchResults.map((product: any) => (
                  <div
                    key={product.id}
                    className="p-2 hover:bg-accent cursor-pointer border-b last:border-b-0"
                    onClick={() => {
                      const emptyIndex = fields.findIndex((field) => !field.productId)
                      if (emptyIndex >= 0) {
                        setValue(`items.${emptyIndex}.productId`, product.id)
                        setValue(`items.${emptyIndex}.unitPrice`, product.unitPrice)
                      } else {
                        append({
                          productId: product.id,
                          quantity: 1,
                          unitPrice: product.unitPrice,
                        })
                      }
                      setProductSearch("")
                    }}
                  >
                    <div className="font-medium">{product.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {product.brand} • {product.strength} • ${product.unitPrice.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Order Items */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-lg font-medium">Order Items</Label>
              <Button type="button" variant="outline" size="sm" onClick={addItem}>
                <Plus className="mr-2 h-4 w-4" />
                Add Item
              </Button>
            </div>

            <div className="space-y-3">
              {fields.map((field, index) => {
                const productInfo = getProductInfo(watchedItems[index]?.productId)
                return (
                  <motion.div
                    key={field.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card>
                      <CardContent className="p-4">
                        <div className="grid grid-cols-12 gap-4 items-end">
                          <div className="col-span-5">
                            <Label>Product</Label>
                            <Select
                              onValueChange={(value) => {
                                setValue(`items.${index}.productId`, value)
                                const product = allProducts?.find((p: any) => p.id === value)
                                if (product) {
                                  setValue(`items.${index}.unitPrice`, product.unitPrice)
                                }
                              }}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select product" />
                              </SelectTrigger>
                              <SelectContent>
                                {allProducts?.map((product: any) => (
                                  <SelectItem key={product.id} value={product.id}>
                                    {product.name} - {product.brand} {product.strength}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {productInfo && (
                              <div className="text-xs text-muted-foreground mt-1">
                                Current stock: {productInfo.currentStock} units
                              </div>
                            )}
                          </div>
                          <div className="col-span-2">
                            <Label>Quantity</Label>
                            <Input
                              type="number"
                              min="1"
                              {...register(`items.${index}.quantity`, {
                                required: true,
                                min: 1,
                              })}
                            />
                          </div>
                          <div className="col-span-2">
                            <Label>Unit Price ($)</Label>
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              {...register(`items.${index}.unitPrice`, {
                                required: true,
                                min: 0,
                              })}
                            />
                          </div>
                          <div className="col-span-2">
                            <Label>Total</Label>
                            <div className="h-10 flex items-center font-medium">
                              $
                              {((watchedItems[index]?.quantity || 0) * (watchedItems[index]?.unitPrice || 0)).toFixed(
                                2,
                              )}
                            </div>
                          </div>
                          <div className="col-span-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => remove(index)}
                              disabled={fields.length === 1}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* Order Total */}
          <Card>
            <CardContent className="p-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-medium">Order Total:</span>
                <span className="text-2xl font-bold">${calculateTotal().toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              {...register("notes")}
              placeholder="Additional notes or special instructions..."
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Creating..." : "Create Purchase Order"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
