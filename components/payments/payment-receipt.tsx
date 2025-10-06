'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Download, Printer, Mail } from 'lucide-react'

interface ReceiptItem {
  name: string
  quantity: number
  price: number
}

interface PaymentReceiptProps {
  receiptNumber: string
  date: string
  customerName: string
  items: ReceiptItem[]
  subtotal: number
  tax: number
  total: number
  paymentMethod: string
  transactionId: string
}

export function PaymentReceipt({
  receiptNumber,
  date,
  customerName,
  items,
  subtotal,
  tax,
  total,
  paymentMethod,
  transactionId,
}: PaymentReceiptProps) {
  const handlePrint = () => {
    window.print()
  }

  const handleDownload = () => {
    // Generate PDF download
    console.log('Download receipt')
  }

  const handleEmail = () => {
    // Send receipt via email
    console.log('Email receipt')
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Payment Receipt</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleEmail}>
              <Mail className="w-4 h-4 mr-2" />
              Email
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-bold">Pharmacy Management System</h2>
          <p className="text-sm text-muted-foreground">123 Main Street, City, State 12345</p>
          <p className="text-sm text-muted-foreground">Phone: (123) 456-7890</p>
        </div>

        <Separator />

        {/* Receipt Info */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Receipt Number</p>
            <p className="font-medium">{receiptNumber}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Date</p>
            <p className="font-medium">{date}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Customer</p>
            <p className="font-medium">{customerName}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Payment Method</p>
            <p className="font-medium">{paymentMethod}</p>
          </div>
        </div>

        <Separator />

        {/* Items */}
        <div className="space-y-3">
          <h3 className="font-semibold">Items</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Item</th>
                <th className="text-center py-2">Qty</th>
                <th className="text-right py-2">Price</th>
                <th className="text-right py-2">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={index} className="border-b">
                  <td className="py-2">{item.name}</td>
                  <td className="text-center py-2">{item.quantity}</td>
                  <td className="text-right py-2">${item.price.toFixed(2)}</td>
                  <td className="text-right py-2">${(item.quantity * item.price).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Separator />

        {/* Totals */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tax</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          <Separator />
          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>

        <Separator />

        {/* Transaction Info */}
        <div className="text-center space-y-1">
          <p className="text-xs text-muted-foreground">Transaction ID: {transactionId}</p>
          <p className="text-xs text-muted-foreground">Thank you for your business!</p>
        </div>
      </CardContent>
    </Card>
  )
}
