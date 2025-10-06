"use client"

import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { CreditCard, DollarSign, Smartphone, Building } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { LoyaltyPoints } from "./loyalty-points"

interface CartItem {
  id: string
  productId: string
  name: string
  brand: string
  strength: string
  price: number
  quantity: number
  requiresPrescription: boolean
  isControlledDrug: boolean
}

interface Customer {
  id: string
  name: string
  email?: string
  phone?: string
  loyaltyPoints?: number
  loyaltyTier?: 'bronze' | 'silver' | 'gold' | 'platinum'
}

interface PaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  cart: CartItem[]
  customer: Customer | null
  total: number
  onPaymentComplete: () => void
}

const paymentMethods = [
  { id: "CASH", name: "Cash", icon: DollarSign, color: "bg-green-100 text-green-800" },
  { id: "CARD", name: "Card", icon: CreditCard, color: "bg-blue-100 text-blue-800" },
  { id: "DIGITAL_WALLET", name: "Digital Wallet", icon: Smartphone, color: "bg-purple-100 text-purple-800" },
  { id: "INSURANCE", name: "Insurance", icon: Building, color: "bg-orange-100 text-orange-800" },
]

export function PaymentDialog({ open, onOpenChange, cart, customer, total, onPaymentComplete }: PaymentDialogProps) {
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("CASH")
  const [amountReceived, setAmountReceived] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [loyaltyPointsDiscount, setLoyaltyPointsDiscount] = useState(0)
  const [appliedLoyaltyPoints, setAppliedLoyaltyPoints] = useState(0)
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const tax = total * 0.08
  const discountedTotal = total - loyaltyPointsDiscount
  const finalTotal = discountedTotal + tax
  const change = Number.parseFloat(amountReceived) - finalTotal

  const processSaleMutation = useMutation({
    mutationFn: async (saleData: any) => {
      const response = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(saleData),
      })
      if (!response.ok) throw new Error("Failed to process sale")
      return response.json()
    },
    onSuccess: (data) => {
      toast({
        title: "Sale completed",
        description: `Sale #${data.saleNumber} processed successfully`,
      })
      queryClient.invalidateQueries({ queryKey: ["products"] })
      queryClient.invalidateQueries({ queryKey: ["batches"] })
      queryClient.invalidateQueries({ queryKey: ["recent-sales"] })
      onPaymentComplete()
      onOpenChange(false)
      setIsProcessing(false)

      // Print receipt (simulate)
      printReceipt(data)
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to process sale",
        variant: "destructive",
      })
      setIsProcessing(false)
    },
  })

  const handleApplyLoyaltyPoints = (pointsToApply: number) => {
    // Calculate discount amount (each point is worth $0.05)
    const pointValue = 0.05
    const discountAmount = pointsToApply * pointValue
    
    setLoyaltyPointsDiscount(discountAmount)
    setAppliedLoyaltyPoints(pointsToApply)
  }

  const handlePayment = () => {
    if (selectedPaymentMethod === "CASH" && Number.parseFloat(amountReceived) < finalTotal) {
      toast({
        title: "Insufficient amount",
        description: "Amount received is less than total",
        variant: "destructive",
      })
      return
    }

    setIsProcessing(true)

    const saleData = {
      customerId: customer?.id || null,
      items: cart.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.price,
        total: item.price * item.quantity,
      })),
      subtotal: total,
      loyaltyPointsApplied: appliedLoyaltyPoints,
      loyaltyPointsDiscount: loyaltyPointsDiscount,
      loyaltyPointsEarned: Math.floor(discountedTotal), // Earn 1 point per dollar spent after discounts
      tax,
      total: finalTotal,
      paymentMethod: selectedPaymentMethod,
      amountReceived: selectedPaymentMethod === "CASH" ? Number.parseFloat(amountReceived) : finalTotal,
    }

    processSaleMutation.mutate(saleData)
  }

  const printReceipt = (saleData: any) => {
    // Simulate receipt printing
    toast({
      title: "Receipt printed",
      description: "Receipt has been sent to printer",
    })
  }

  const quickCashAmounts = [finalTotal, Math.ceil(finalTotal), Math.ceil(finalTotal / 10) * 10]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Process Payment</DialogTitle>
          <DialogDescription>Complete the sale and process payment</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-6">
          {/* Payment Methods */}
          <div className="space-y-4">
            <h3 className="font-medium">Payment Method</h3>
            <div className="grid grid-cols-2 gap-2">
              {paymentMethods.map((method) => (
                <motion.div key={method.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Card
                    className={`cursor-pointer transition-colors ${
                      selectedPaymentMethod === method.id ? "ring-2 ring-primary" : ""
                    }`}
                    onClick={() => setSelectedPaymentMethod(method.id)}
                  >
                    <CardContent className="p-3 text-center">
                      <method.icon className="h-6 w-6 mx-auto mb-2" />
                      <div className="text-sm font-medium">{method.name}</div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Cash Payment Details */}
            {selectedPaymentMethod === "CASH" && (
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="amountReceived">Amount Received</Label>
                  <Input
                    id="amountReceived"
                    type="number"
                    step="0.01"
                    value={amountReceived}
                    onChange={(e) => setAmountReceived(e.target.value)}
                    placeholder="0.00"
                    className="text-lg"
                  />
                </div>

                <div className="flex space-x-2">
                  {quickCashAmounts.map((amount) => (
                    <Button
                      key={amount}
                      variant="outline"
                      size="sm"
                      onClick={() => setAmountReceived(amount.toFixed(2))}
                    >
                      ${amount.toFixed(2)}
                    </Button>
                  ))}
                </div>

                {amountReceived && (
                  <div className="p-3 bg-muted rounded-lg">
                    <div className="flex justify-between items-center">
                      <span>Change:</span>
                      <span className={`font-bold text-lg ${change >= 0 ? "text-green-600" : "text-red-600"}`}>
                        ${change.toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="space-y-4">
            <h3 className="font-medium">Order Summary</h3>

            {customer && (
              <div className="p-3 bg-muted rounded-lg">
                <div className="font-medium">{customer.name}</div>
                {customer.phone && <div className="text-sm text-muted-foreground">{customer.phone}</div>}
              </div>
            )}

            <div className="space-y-2 max-h-40 overflow-auto">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <div className="flex-1 min-w-0">
                    <div className="truncate">{item.name}</div>
                    <div className="text-muted-foreground">
                      {item.quantity} × ${item.price.toFixed(2)}
                    </div>
                  </div>
                  <div className="font-medium">${(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>

            <Separator />

            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${total.toFixed(2)}</span>
              </div>
              
              {loyaltyPointsDiscount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Loyalty Discount:</span>
                  <span>-${loyaltyPointsDiscount.toFixed(2)}</span>
                </div>
              )}
              
              <div className="flex justify-between">
                <span>Tax (8%):</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              
              <div className="flex justify-between font-bold text-lg">
                <span>Total:</span>
                <span>${finalTotal.toFixed(2)}</span>
              </div>
            </div>
            
            {/* Loyalty Points Component */}
            {customer && (
              <LoyaltyPoints
                customer={customer}
                subtotal={total}
                onApplyPoints={handleApplyLoyaltyPoints}
              />
            )}

            <div className="flex space-x-2">
              <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
                Cancel
              </Button>
              <Button
                onClick={handlePayment}
                disabled={
                  isProcessing ||
                  (selectedPaymentMethod === "CASH" &&
                    (!amountReceived || Number.parseFloat(amountReceived) < finalTotal))
                }
                className="flex-1"
              >
                {isProcessing ? "Processing..." : "Complete Sale"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
