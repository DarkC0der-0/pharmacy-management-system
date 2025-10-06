"use client"

import { useState, useEffect } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useSearchParams } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { motion } from "framer-motion"
import { PageTransition, AnimatedElement, AnimatedList, LoadingSpinner, ShimmerEffect } from "@/lib/animations"
import { Plus, Search, Filter, MoreHorizontal, Edit, Trash2, Package, Brain, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import AnimatedButton from "@/components/ui/animated-button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { AnimatedProductDialog } from "@/components/inventory/animated-product-dialog"
import { QuickForecastButton, QuickExportButton } from "@/components/jobs/quick-job-buttons"
import { InventoryOptimization } from "@/components/ml/inventory-optimization"

interface Product {
  id: string
  name: string
  genericName: string
  brand: string
  category: string
  dosageForm: string
  strength: string
  barcode: string
  sellingPrice: number
  requiresPrescription: boolean
  isControlledDrug: boolean
  minStockLevel: number
  maxStockLevel: number
  unitPrice: number
  currentStock: number
  isActive: boolean
  // Fields needed for AnimatedProductDialog
  sku: string
  description: string
  price: string
  costPrice: string
  quantity: string
  expiryDate: string
  manufacturer: string
}

export default function ProductsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ["products", searchTerm],
    queryFn: async () => {
      const response = await fetch(`/api/products?search=${searchTerm}`)
      if (!response.ok) throw new Error("Failed to fetch products")
      return response.json()
    },
  })

  const products = data?.products || []

  const handleEdit = (product: Product) => {
    // Map the product data to include all required fields
    const mappedProduct = {
      ...product,
      // Map existing fields to new format if needed
      sku: product.barcode || '',
      price: product.sellingPrice.toString(),
      costPrice: product.unitPrice.toString(),
      quantity: product.currentStock.toString(),
      expiryDate: '',
      description: product.description || '',
      manufacturer: product.manufacturer || ''
    };
    setSelectedProduct(mappedProduct);
    setIsDialogOpen(true);
  }

  const handleAdd = () => {
    setSelectedProduct(null)
    setIsDialogOpen(true)
  }

  const deleteMutation = useMutation({
    mutationFn: async (productId: string) => {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Failed to delete product')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
      toast({
        title: "Success",
        description: "Product deleted successfully",
      })
    },
    onError: (error) => {
      console.error('Error deleting product:', error)
      toast({
        title: "Error",
        description: "Failed to delete product",
        variant: "destructive",
      })
    },
  })

  const handleDelete = (product: Product) => {
    if (!confirm(`Are you sure you want to delete ${product.name}?`)) {
      return
    }
    deleteMutation.mutate(product.id)
  }

  // Auto-open dialog if action=add is in URL
  useEffect(() => {
    const action = searchParams.get('action')
    if (action === 'add') {
      setSelectedProduct(null)
      setIsDialogOpen(true)
    }
  }, [searchParams])

  const getStockStatus = (current: number, min: number) => {
    if (current === 0) return { label: "Out of Stock", variant: "destructive" as const }
    if (current <= min) return { label: "Low Stock", variant: "secondary" as const }
    return { label: "In Stock", variant: "default" as const }
  }

  return (
    <PageTransition>
      <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Products</h1>
          <p className="text-muted-foreground">Manage your pharmacy inventory and product catalog</p>
        </div>
        <AnimatedButton onClick={handleAdd} animationVariant="scale">
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </AnimatedButton>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search products by name, brand, or barcode..."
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

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Package className="mr-2 h-5 w-5" />
            Product Inventory
          </CardTitle>
          <CardDescription>{products.length} products in your inventory</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size={50} />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Stock Status</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Prescription</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product: Product, index: number) => {
                  const stockStatus = getStockStatus(product.currentStock, product.minStockLevel)

                  return (
                    <TableRow
                      key={product.id}
                      className="group"
                    >
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">{product.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {product.brand} • {product.strength}
                          </div>
                          <div className="text-xs text-muted-foreground">{product.barcode}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{product.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Badge variant={stockStatus.variant}>{stockStatus.label}</Badge>
                          <div className="text-sm text-muted-foreground">{product.currentStock} units</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">${product.sellingPrice.toFixed(2)}</div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {product.requiresPrescription && <Badge variant="secondary">Rx Required</Badge>}
                          {product.isControlledDrug && <Badge variant="destructive">Controlled</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(product)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => handleDelete(product)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <AnimatedProductDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} product={selectedProduct} />
    </div>
    </PageTransition>
  )
}
