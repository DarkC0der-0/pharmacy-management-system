"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Scan } from "lucide-react"

interface Product {
  id: string
  name: string
  genericName: string
  brand: string
  category: string
  subcategory?: string
  dosageForm: string
  strength: string
  barcode: string
  description?: string
  manufacturer?: string
  requiresPrescription: boolean
  isControlledDrug: boolean
  minStockLevel: number
  maxStockLevel: number
  unitPrice: number
  sellingPrice: number
  isActive: boolean
}

interface ProductDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product?: Product | null
}

const categories = [
  "Analgesics",
  "Antibiotics",
  "Cardiovascular",
  "Dermatology",
  "Diabetes",
  "Gastrointestinal",
  "Respiratory",
  "Vitamins & Supplements",
  "Other",
]

const dosageForms = ["tablet", "capsule", "syrup", "injection", "cream", "ointment", "drops", "inhaler", "patch"]

export function ProductDialog({ open, onOpenChange, product }: ProductDialogProps) {
  const [isScanning, setIsScanning] = useState(false)
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<Product>()

  const mutation = useMutation({
    mutationFn: async (data: Product) => {
      const url = product ? `/api/products/${product.id}` : "/api/products"
      const method = product ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error("Failed to save product")
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
      toast({
        title: "Success",
        description: `Product ${product ? "updated" : "created"} successfully`,
      })
      onOpenChange(false)
      reset()
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to save product",
        variant: "destructive",
      })
    },
  })

  useEffect(() => {
    if (product) {
      reset(product)
    } else {
      reset({
        name: "",
        genericName: "",
        brand: "",
        category: "",
        subcategory: "",
        dosageForm: "",
        strength: "",
        barcode: "",
        description: "",
        manufacturer: "",
        requiresPrescription: false,
        isControlledDrug: false,
        minStockLevel: 10,
        maxStockLevel: 1000,
        unitPrice: 0,
        sellingPrice: 0,
        isActive: true,
      })
    }
  }, [product, reset])

  const onSubmit = (data: Product) => {
    mutation.mutate(data)
  }

  const handleBarcodeScanner = () => {
    setIsScanning(true)
    // Simulate barcode scanning
    setTimeout(() => {
      const mockBarcode = Math.random().toString().slice(2, 15)
      setValue("barcode", mockBarcode)
      setIsScanning(false)
      toast({
        title: "Barcode Scanned",
        description: `Barcode ${mockBarcode} captured`,
      })
    }, 2000)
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

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6"
        >
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Basic Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  {...register("name", { required: "Product name is required" })}
                  placeholder="e.g., Paracetamol"
                />
                {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="genericName">Generic Name</Label>
                <Input id="genericName" {...register("genericName")} placeholder="e.g., Acetaminophen" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="brand">Brand</Label>
                <Input id="brand" {...register("brand")} placeholder="e.g., Tylenol" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="manufacturer">Manufacturer</Label>
                <Input id="manufacturer" {...register("manufacturer")} placeholder="e.g., Johnson & Johnson" />
              </div>
            </div>
          </div>

          {/* Classification */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Classification</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select onValueChange={(value) => setValue("category", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dosageForm">Dosage Form *</Label>
                <Select onValueChange={(value) => setValue("dosageForm", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select dosage form" />
                  </SelectTrigger>
                  <SelectContent>
                    {dosageForms.map((form) => (
                      <SelectItem key={form} value={form}>
                        {form}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="strength">Strength</Label>
                <Input id="strength" {...register("strength")} placeholder="e.g., 500mg" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="barcode">Barcode</Label>
                <div className="flex space-x-2">
                  <Input id="barcode" {...register("barcode")} placeholder="Scan or enter barcode" />
                  <Button type="button" variant="outline" onClick={handleBarcodeScanner} disabled={isScanning}>
                    <Scan className="h-4 w-4" />
                    {isScanning ? "Scanning..." : "Scan"}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Pricing & Stock Levels</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="unitPrice">Unit Price ($) *</Label>
                <Input
                  id="unitPrice"
                  type="number"
                  step="0.01"
                  {...register("unitPrice", {
                    required: "Unit price is required",
                    min: { value: 0, message: "Price must be positive" },
                  })}
                />
                {errors.unitPrice && <p className="text-sm text-destructive">{errors.unitPrice.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="sellingPrice">Selling Price ($) *</Label>
                <Input
                  id="sellingPrice"
                  type="number"
                  step="0.01"
                  {...register("sellingPrice", {
                    required: "Selling price is required",
                    min: { value: 0, message: "Price must be positive" },
                  })}
                />
                {errors.sellingPrice && <p className="text-sm text-destructive">{errors.sellingPrice.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="minStockLevel">Minimum Stock Level</Label>
                <Input id="minStockLevel" type="number" {...register("minStockLevel", { min: 0 })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxStockLevel">Maximum Stock Level</Label>
                <Input id="maxStockLevel" type="number" {...register("maxStockLevel", { min: 0 })} />
              </div>
            </div>
          </div>

          {/* Regulatory */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Regulatory Information</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch id="requiresPrescription" {...register("requiresPrescription")} />
                <Label htmlFor="requiresPrescription">Requires Prescription</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="isControlledDrug" {...register("isControlledDrug")} />
                <Label htmlFor="isControlledDrug">Controlled Drug</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="isActive" {...register("isActive")} />
                <Label htmlFor="isActive">Active Product</Label>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register("description")}
              placeholder="Product description and usage instructions"
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving..." : product ? "Update Product" : "Add Product"}
            </Button>
          </div>
        </motion.form>
      </DialogContent>
    </Dialog>
  )
}
