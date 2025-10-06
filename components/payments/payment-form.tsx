'use client'

import { useState } from 'react'
import { djangoClient } from '@/lib/django-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { CreditCard, Loader2, DollarSign, CheckCircle } from 'lucide-react'

interface PaymentFormProps {
  amount: number
  orderId?: string
  customerId?: string
  onSuccess?: (paymentId: string) => void
  onError?: (error: string) => void
}

export function PaymentForm({ amount, orderId, customerId, onSuccess, onError }: PaymentFormProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'paypal' | 'mpesa'>('stripe')
  const [cardNumber, setCardNumber] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [cvv, setCvv] = useState('')
  const [cardholderName, setCardholderName] = useState('')
  const [paymentSuccess, setPaymentSuccess] = useState(false)

  const handlePayment = async () => {
    if (paymentMethod === 'stripe' && (!cardNumber || !expiryDate || !cvv || !cardholderName)) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all card details',
        variant: 'destructive',
      })
      return
    }

    try {
      setLoading(true)

      const result = await djangoClient.processPayment({
        amount,
        payment_method: paymentMethod,
        order_id: orderId,
        customer_id: customerId,
        card_details: paymentMethod === 'stripe' ? {
          card_number: cardNumber,
          expiry_date: expiryDate,
          cvv,
          cardholder_name: cardholderName,
        } : undefined,
      })

      setPaymentSuccess(true)
      toast({
        title: '✅ Payment Successful',
        description: `Payment of $${amount.toFixed(2)} processed successfully`,
      })

      onSuccess?.(result.payment_id)

      // Reset form
      setCardNumber('')
      setExpiryDate('')
      setCvv('')
      setCardholderName('')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Payment failed'
      toast({
        title: 'Payment Failed',
        description: errorMessage,
        variant: 'destructive',
      })
      onError?.(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '')
    const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned
    return formatted.slice(0, 19) // Max 16 digits + 3 spaces
  }

  const formatExpiryDate = (value: string) => {
    const cleaned = value.replace(/\D/g, '')
    if (cleaned.length >= 2) {
      return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4)
    }
    return cleaned
  }

  if (paymentSuccess) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Payment Successful!</h3>
            <p className="text-muted-foreground mb-4">
              Your payment of ${amount.toFixed(2)} has been processed
            </p>
            <Button onClick={() => setPaymentSuccess(false)} variant="outline">
              Make Another Payment
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          Payment Details
        </CardTitle>
        <CardDescription>
          Complete your payment of ${amount.toFixed(2)}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Amount Display */}
        <div className="p-4 bg-primary/10 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total Amount</span>
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              <span className="text-2xl font-bold">{amount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="space-y-2">
          <Label>Payment Method</Label>
          <Select value={paymentMethod} onValueChange={(value: any) => setPaymentMethod(value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="stripe">Credit/Debit Card (Stripe)</SelectItem>
              <SelectItem value="paypal">PayPal</SelectItem>
              <SelectItem value="mpesa">M-Pesa</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Card Details (Stripe) */}
        {paymentMethod === 'stripe' && (
          <>
            <div className="space-y-2">
              <Label htmlFor="cardholderName">Cardholder Name</Label>
              <Input
                id="cardholderName"
                placeholder="John Doe"
                value={cardholderName}
                onChange={(e) => setCardholderName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cardNumber">Card Number</Label>
              <Input
                id="cardNumber"
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                maxLength={19}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expiryDate">Expiry Date</Label>
                <Input
                  id="expiryDate"
                  placeholder="MM/YY"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(formatExpiryDate(e.target.value))}
                  maxLength={5}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cvv">CVV</Label>
                <Input
                  id="cvv"
                  placeholder="123"
                  type="password"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  maxLength={4}
                />
              </div>
            </div>
          </>
        )}

        {/* PayPal */}
        {paymentMethod === 'paypal' && (
          <div className="p-4 bg-muted rounded-lg text-center">
            <p className="text-sm text-muted-foreground mb-3">
              You will be redirected to PayPal to complete your payment
            </p>
          </div>
        )}

        {/* M-Pesa */}
        {paymentMethod === 'mpesa' && (
          <div className="space-y-2">
            <Label htmlFor="mpesaPhone">M-Pesa Phone Number</Label>
            <Input
              id="mpesaPhone"
              placeholder="+254712345678"
              type="tel"
            />
            <p className="text-xs text-muted-foreground">
              You will receive a prompt on your phone to complete the payment
            </p>
          </div>
        )}

        {/* Pay Button */}
        <Button onClick={handlePayment} disabled={loading} className="w-full" size="lg">
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <CreditCard className="w-4 h-4 mr-2" />
              Pay ${amount.toFixed(2)}
            </>
          )}
        </Button>

        {/* Security Notice */}
        <p className="text-xs text-center text-muted-foreground">
          🔒 Your payment information is encrypted and secure
        </p>
      </CardContent>
    </Card>
  )
}
