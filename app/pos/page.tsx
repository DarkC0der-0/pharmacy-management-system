"use client"

import { useState, useEffect } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { FileText, AlertCircle, BarChart2, Package, BarChart, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ProductSearch } from "@/components/pos/product-search"
import { CartSidebar } from "@/components/pos/cart-sidebar"
import { CustomerSelector } from "@/components/pos/customer-selector"
import { PaymentDialog } from "@/components/pos/payment-dialog"
import { PrescriptionUpload } from "@/components/pos/prescription-upload"
import { SalesAnalytics } from "@/components/pos/sales-analytics"
import { RecentSales } from "@/components/pos/recent-sales"
import { PaymentForm } from "@/components/payments/payment-form"
import { useToast } from "@/hooks/use-toast"

interface CartItem {
  id: string
  productId: string
  batchId?: string
  name: string
  brand: string
  strength: string
  price: number
  quantity: number
  discount: number // Discount percentage (0-100)
  requiresPrescription: boolean
  isControlledDrug: boolean
  stockQuantity: number
}

interface ProductBatch {
  id: string
  batchNumber: string
  expiryDate: string
  quantity: number
}

interface Product {
  id: string
  name: string
  brand: string
  strength: string
  sellingPrice: number
  requiresPrescription: boolean
  isControlledDrug: boolean
  stockQuantity: number
  batches: ProductBatch[]
}

interface Customer {
  id: string
  name: string
  email?: string
  phone?: string
  loyaltyPoints?: number
  loyaltyTier?: 'bronze' | 'silver' | 'gold' | 'platinum'
}

export default function POSPage() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false)
  const [isPrescriptionDialogOpen, setIsPrescriptionDialogOpen] = useState(false)
  const [isPrescriptionUploaded, setIsPrescriptionUploaded] = useState(false)
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false)
  const [isRecentSalesOpen, setIsRecentSalesOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()
  const queryClient = useQueryClient()

  // Quick access products (frequently sold items)
  const { data: quickProducts } = useQuery({
    queryKey: ["quick-products"],
    queryFn: async () => {
      const response = await fetch("/api/products?limit=12&popular=true")
      if (!response.ok) throw new Error("Failed to fetch quick products")
      const data = await response.json()
      return data.products
    },
  })

  const addToCart = (product: Product, quantity = 1) => {
    // Check if there's enough stock
    if (product.stockQuantity < quantity) {
      toast({
        title: "Insufficient stock",
        description: `Only ${product.stockQuantity} units available for ${product.name}`,
        variant: "destructive",
      })
      return
    }
    
    setCart((prev) => {
      const existingItem = prev.find((item) => item.productId === product.id)
      if (existingItem) {
        // Check if the new total quantity exceeds available stock
        if (existingItem.quantity + quantity > product.stockQuantity) {
          toast({
            title: "Insufficient stock",
            description: `Only ${product.stockQuantity} units available for ${product.name}`,
            variant: "destructive",
          })
          return prev
        }
        
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: item.quantity + quantity } : item,
        )
      }
      
      return [
        ...prev,
        {
          id: `${product.id}-${Date.now()}`,
          productId: product.id,
          name: product.name,
          brand: product.brand,
          strength: product.strength,
          price: product.sellingPrice,
          quantity,
          discount: 0, // Default discount is 0%
          requiresPrescription: product.requiresPrescription,
          isControlledDrug: product.isControlledDrug,
          stockQuantity: product.stockQuantity,
        },
      ]
    })
    
    toast({
      title: "Added to cart",
      description: `${product.name} added to cart`,
    })
  }

  const updateCartItem = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id)
      return
    }
    
    setCart((prev) => {
      const item = prev.find(item => item.id === id)
      
      if (!item) return prev
      
      // Check if the new quantity exceeds available stock
      if (quantity > item.stockQuantity) {
        toast({
          title: "Insufficient stock",
          description: `Only ${item.stockQuantity} units available for ${item.name}`,
          variant: "destructive",
        })
        return prev
      }
      
      return prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    })
  }

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id))
  }

  const clearCart = () => {
    setCart([])
    setSelectedCustomer(null)
  }
  
  // Apply discount to a cart item
  const applyDiscount = (id: string, discountPercent: number) => {
    // Ensure discount is between 0 and 100
    const validDiscount = Math.min(Math.max(discountPercent, 0), 100)
    
    // Find the item to get its name for the toast message
    const itemToDiscount = cart.find(item => item.id === id)
    
    setCart((prev) => prev.map((item) => 
      item.id === id ? { ...item, discount: validDiscount } : item
    ))
    
    if (itemToDiscount) {
      toast({
        title: "Discount applied",
        description: `${validDiscount}% discount applied to ${itemToDiscount.name}`,
      })
    }
  }

  // Calculate cart totals with discounts
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const cartDiscounts = cart.reduce((sum, item) => sum + (item.price * item.quantity * item.discount / 100), 0)
  const cartTotal = cartSubtotal - cartDiscounts
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  const requiresPrescription = cart.some((item) => item.requiresPrescription)
  const hasControlledDrugs = cart.some((item) => item.isControlledDrug)

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast({
        title: "Empty cart",
        description: "Please add items to cart before checkout",
        variant: "destructive",
      })
      return
    }

    // Only require prescription upload if there are prescription items AND no prescription has been uploaded yet
    // In a real app, you would check if a valid prescription exists for these items
    const needsPrescriptionUpload = requiresPrescription && !isPrescriptionUploaded
    
    if (needsPrescriptionUpload) {
      toast({
        title: "Prescription Required",
        description: "Please upload a prescription for Rx items",
      })
      setIsPrescriptionDialogOpen(true)
      return
    }

    // Proceed directly to payment if no prescription needed or already uploaded
    setIsPaymentDialogOpen(true)
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Main POS Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-border p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold">Point of Sale</h1>
              <Badge variant="outline" className="text-sm">
                {new Date().toLocaleDateString()}
              </Badge>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" onClick={() => setIsAnalyticsOpen(true)}>
                <BarChart className="mr-2 h-4 w-4" />
                Analytics
              </Button>
              <Button variant="outline" onClick={() => setIsRecentSalesOpen(true)}>
                <Clock className="mr-2 h-4 w-4" />
                Recent Sales
              </Button>
              <CustomerSelector selectedCustomer={selectedCustomer} onCustomerSelect={setSelectedCustomer} />
              <Button variant="outline" onClick={() => setIsPrescriptionDialogOpen(true)}>
                <FileText className="mr-2 h-4 w-4" />
                Prescription
              </Button>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-border">
          <ProductSearch onProductSelect={addToCart} />
        </div>

        {/* Quick Access Products */}
        <div className="flex-1 p-4 overflow-auto">
          <div className="mb-4">
            <h2 className="text-lg font-semibold mb-3">Quick Access</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {quickProducts?.map((product: any, index: number) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => addToCart(product)}>
                    <CardContent className="p-3">
                      <div className="space-y-2">
                        <div className="font-medium text-sm line-clamp-2">{product.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {product.brand} • {product.strength}
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="font-bold text-primary">${product.sellingPrice.toFixed(2)}</div>
                          <div className="flex space-x-1">
                            {product.requiresPrescription && (
                              <Badge variant="secondary" className="text-xs">
                                Rx
                              </Badge>
                            )}
                            {product.isControlledDrug && (
                              <Badge variant="destructive" className="text-xs">
                                C
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Prescription Warning */}
          {requiresPrescription && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-5 w-5 text-orange-600" />
                    <div>
                      <div className="font-medium text-orange-800">Prescription Required</div>
                      <div className="text-sm text-orange-600">
                        This sale contains prescription items. Please upload prescription before checkout.
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Controlled Drugs Warning */}
          {hasControlledDrugs && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
              <Card className="border-red-200 bg-red-50">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-5 w-5 text-red-600" />
                    <div>
                      <div className="font-medium text-red-800">Controlled Substances</div>
                      <div className="text-sm text-red-600">
                        This sale contains controlled drugs. Additional verification required.
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>

      {/* Cart Sidebar */}
      <CartSidebar
        cart={cart}
        onUpdateItem={updateCartItem}
        onRemoveItem={removeFromCart}
        onClearCart={clearCart}
        onCheckout={handleCheckout}
        onApplyDiscount={applyDiscount}
        total={cartTotal}
        subtotal={cartSubtotal}
        discountTotal={cartDiscounts}
        itemCount={cartItemCount}
        customer={selectedCustomer}
      />

      {/* Payment Dialog */}
      <PaymentDialog
        open={isPaymentDialogOpen}
        onOpenChange={setIsPaymentDialogOpen}
        cart={cart}
        customer={selectedCustomer}
        total={cartTotal}
        onPaymentComplete={clearCart}
      />

      {/* Prescription Upload Dialog */}
      <PrescriptionUpload
        open={isPrescriptionDialogOpen}
        onOpenChange={setIsPrescriptionDialogOpen}
        customer={selectedCustomer}
        onUploadSuccess={() => {
          setIsPrescriptionUploaded(true);
          setIsPaymentDialogOpen(true); // Automatically proceed to payment after successful upload
          toast({
            title: "Prescription uploaded",
            description: "You can now proceed with checkout",
          });
        }}
      />

      {/* Sales Analytics Dashboard */}
      <SalesAnalytics
        isOpen={isAnalyticsOpen}
        onClose={() => setIsAnalyticsOpen(false)}
      />

      {/* Recent Sales History */}
      <RecentSales
        open={isRecentSalesOpen}
        onOpenChange={setIsRecentSalesOpen}
        onRepeatSale={(saleId) => {
          // In a real implementation, this would fetch the sale details and add them to cart
          toast({
            title: "Sale loaded",
            description: `Previous sale items added to cart`,
          })
        }}
      />
    </div>
  )
}
