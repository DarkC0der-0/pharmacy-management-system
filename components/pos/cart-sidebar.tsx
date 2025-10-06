"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { ShoppingCart, Minus, Plus, Trash2, User, CreditCard, Percent } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { DiscountDialog } from "./discount-dialog"

interface CartItem {
  id: string
  productId: string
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

interface Customer {
  id: string
  name: string
  email?: string
  phone?: string
}

interface CartSidebarProps {
  cart: CartItem[]
  onUpdateItem: (id: string, quantity: number) => void
  onRemoveItem: (id: string) => void
  onClearCart: () => void
  onCheckout: () => void
  onApplyDiscount: (id: string, discount: number) => void
  total: number
  itemCount: number
  customer: Customer | null
  subtotal: number
  discountTotal: number
}

export function CartSidebar({
  cart,
  onUpdateItem,
  onRemoveItem,
  onClearCart,
  onCheckout,
  onApplyDiscount,
  total,
  itemCount,
  customer,
  subtotal,
  discountTotal,
}: CartSidebarProps) {
  const [selectedItemForDiscount, setSelectedItemForDiscount] = useState<CartItem | null>(null)
  const [isDiscountDialogOpen, setIsDiscountDialogOpen] = useState(false)
  
  const tax = total * 0.08 // 8% tax
  const finalTotal = total + tax

  return (
    <div className="w-96 border-l border-border bg-card flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShoppingCart className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Cart</h2>
            <Badge variant="secondary">{itemCount}</Badge>
          </div>
          {cart.length > 0 && (
            <Button variant="ghost" size="sm" onClick={onClearCart}>
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Customer Info */}
      {customer && (
        <div className="p-4 border-b border-border bg-muted/50">
          <div className="flex items-center space-x-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium text-sm">{customer.name}</div>
              {customer.phone && <div className="text-xs text-muted-foreground">{customer.phone}</div>}
            </div>
          </div>
        </div>
      )}

      {/* Cart Items */}
      <div className="flex-1 overflow-auto p-4">
        {cart.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Cart is empty</p>
            <p className="text-sm">Search and add products to get started</p>
          </div>
        ) : (
          <div className="space-y-3">
            {cart.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card>
                  <CardContent className="p-3">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm line-clamp-2">{item.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {item.brand} • {item.strength}
                          </div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {item.requiresPrescription && (
                              <Badge variant="secondary" className="text-xs">
                                Rx
                              </Badge>
                            )}
                            {item.isControlledDrug && (
                              <Badge variant="destructive" className="text-xs">
                                C
                              </Badge>
                            )}
                            {item.discount > 0 && (
                              <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                                {item.discount}% Off
                              </Badge>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemoveItem(item.id)}
                          className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onUpdateItem(item.id, item.quantity - 1)}
                            className="h-6 w-6 p-0"
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <Input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => onUpdateItem(item.id, Number.parseInt(e.target.value) || 1)}
                            className="w-16 h-6 text-center text-sm"
                            min="1"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onUpdateItem(item.id, item.quantity + 1)}
                            className="h-6 w-6 p-0"
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedItemForDiscount(item);
                              setIsDiscountDialogOpen(true);
                            }}
                            className="h-6 w-6 p-0 text-muted-foreground hover:text-primary"
                            title="Apply discount"
                          >
                            <Percent className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-muted-foreground">${item.price.toFixed(2)} each</div>
                          {item.discount > 0 ? (
                            <div className="space-y-0.5">
                              <div className="text-xs line-through text-muted-foreground">
                                ${(item.price * item.quantity).toFixed(2)}
                              </div>
                              <div className="font-medium text-green-600">
                                ${((item.price * item.quantity) * (1 - item.discount / 100)).toFixed(2)}
                              </div>
                            </div>
                          ) : (
                            <div className="font-medium">${(item.price * item.quantity).toFixed(2)}</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Totals and Checkout */}
      {cart.length > 0 && (
        <div className="border-t border-border p-4 space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Subtotal:</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Tax (8%):</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-bold text-lg">
              <span>Total:</span>
              <span>${finalTotal.toFixed(2)}</span>
            </div>
          </div>

          <Button onClick={onCheckout} className="w-full h-12 text-lg" size="lg">
            <CreditCard className="mr-2 h-5 w-5" />
            Checkout
          </Button>
          
          {/* Discount Dialog */}
          {selectedItemForDiscount && (
            <DiscountDialog
              open={isDiscountDialogOpen}
              onOpenChange={setIsDiscountDialogOpen}
              itemName={selectedItemForDiscount.name}
              currentDiscount={selectedItemForDiscount.discount}
              onApplyDiscount={(discount) => {
                onApplyDiscount(selectedItemForDiscount.id, discount);
              }}
            />
          )}
        </div>
      )}
    </div>
  )
}
