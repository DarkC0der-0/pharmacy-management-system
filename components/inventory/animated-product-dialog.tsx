"use client"

import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { AnimatedProductForm } from "@/components/inventory/animated-product-form"
import type { ProductFormData } from "@/components/inventory/animated-product-form"
import { useToast } from "@/hooks/use-toast"

interface Product extends ProductFormData {
  id: string
}

interface AnimatedProductDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product?: Product | null
}

export function AnimatedProductDialog({ open, onOpenChange, product }: AnimatedProductDialogProps) {
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (data: ProductFormData) => {
      const url = product ? `/api/products/${product.id}` : "/api/products"
      const method = product ? "PUT" : "POST"

      // Map form data to API expected format
      const apiData = {
        name: data.name,
        genericName: data.name, // Use name as genericName if not provided
        brand: data.manufacturer || "",
        category: data.category,
        subcategory: "",
        dosageForm: "Tablet", // Default value, should be added to form
        strength: "",
        barcode: data.sku,
        description: data.description,
        manufacturer: data.manufacturer,
        requiresPrescription: data.requiresPrescription,
        isControlledDrug: false,
        minStockLevel: 10,
        maxStockLevel: 1000,
        unitPrice: parseFloat(data.costPrice || data.price),
        sellingPrice: parseFloat(data.price),
        quantity: data.quantity, // Pass quantity for batch creation
        expiryDate: data.expiryDate, // Pass expiry date for batch creation
        isActive: true,
      }

      console.log("Sending product data:", apiData)

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(apiData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to save product")
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
      toast({
        title: "Success",
        description: `Product ${product ? "updated" : "created"} successfully`,
      })
      onOpenChange(false)
    },
    onError: (error: any) => {
      console.error("Product save error:", error)
      toast({
        title: "Error",
        description: error?.message || "Failed to save product",
        variant: "destructive",
      })
    },
  })

  const handleSubmit = (data: ProductFormData) => {
    mutation.mutate(data);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product ? "Edit Product" : "Add New Product"}</DialogTitle>
          <DialogDescription>
            {product
              ? "Update product information and inventory settings"
              : "Add a new product to your pharmacy inventory"}
          </DialogDescription>
        </DialogHeader>

        <AnimatedProductForm 
          onSubmit={handleSubmit}
          initialData={product ? {
            name: product.name,
            sku: product.sku,
            description: product.description || "",
            category: product.category,
            price: product.price,
            costPrice: product.costPrice || "",
            quantity: product.quantity,
            expiryDate: product.expiryDate || "",
            requiresPrescription: product.requiresPrescription,
            manufacturer: product.manufacturer || ""
          } : {}}
          className="pt-4"
        />
      </DialogContent>
    </Dialog>
  )
}
