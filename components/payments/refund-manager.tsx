'use client'

import { useState } from 'react'
import { djangoClient } from '@/lib/django-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import { RotateCcw, Loader2, AlertCircle } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface RefundManagerProps {
  paymentId: string
  paymentAmount: number
  onRefundComplete?: () => void
}

export function RefundManager({ paymentId, paymentAmount, onRefundComplete }: RefundManagerProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [refundAmount, setRefundAmount] = useState(paymentAmount.toString())
  const [reason, setReason] = useState('')
  const [refundType, setRefundType] = useState<'full' | 'partial'>('full')

  const handleRefund = async () => {
    const amount = parseFloat(refundAmount)
    
    if (isNaN(amount) || amount <= 0 || amount > paymentAmount) {
      toast({
        title: 'Invalid Amount',
        description: `Refund amount must be between $0 and $${paymentAmount.toFixed(2)}`,
        variant: 'destructive',
      })
      return
    }

    try {
      setLoading(true)
      await djangoClient.processRefund({
        payment_id: paymentId,
        amount,
        reason,
      })

      toast({
        title: '✅ Refund Processed',
        description: `Refund of $${amount.toFixed(2)} has been processed`,
      })

      onRefundComplete?.()
      setShowConfirm(false)
    } catch (error) {
      toast({
        title: 'Refund Failed',
        description: error instanceof Error ? error.message : 'Failed to process refund',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5" />
            Process Refund
          </CardTitle>
          <CardDescription>
            Refund payment #{paymentId}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Refund Type */}
          <div className="space-y-2">
            <Label>Refund Type</Label>
            <div className="flex gap-2">
              <Button
                variant={refundType === 'full' ? 'default' : 'outline'}
                onClick={() => {
                  setRefundType('full')
                  setRefundAmount(paymentAmount.toString())
                }}
                className="flex-1"
              >
                Full Refund
              </Button>
              <Button
                variant={refundType === 'partial' ? 'default' : 'outline'}
                onClick={() => setRefundType('partial')}
                className="flex-1"
              >
                Partial Refund
              </Button>
            </div>
          </div>

          {/* Refund Amount */}
          <div className="space-y-2">
            <Label htmlFor="refundAmount">Refund Amount</Label>
            <Input
              id="refundAmount"
              type="number"
              step="0.01"
              min="0"
              max={paymentAmount}
              value={refundAmount}
              onChange={(e) => setRefundAmount(e.target.value)}
              disabled={refundType === 'full'}
            />
            <p className="text-xs text-muted-foreground">
              Original payment: ${paymentAmount.toFixed(2)}
            </p>
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Refund</Label>
            <Textarea
              id="reason"
              placeholder="Enter reason for refund..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>

          {/* Warning */}
          <div className="flex items-start gap-2 p-3 bg-orange-50 dark:bg-orange-950/20 border border-orange-200 rounded-lg">
            <AlertCircle className="w-4 h-4 text-orange-600 mt-0.5" />
            <p className="text-sm text-orange-600 dark:text-orange-400">
              Refunds are typically processed within 5-10 business days
            </p>
          </div>

          {/* Process Button */}
          <Button onClick={() => setShowConfirm(true)} className="w-full" variant="destructive">
            <RotateCcw className="w-4 h-4 mr-2" />
            Process Refund of ${parseFloat(refundAmount || '0').toFixed(2)}
          </Button>
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Refund</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to refund ${parseFloat(refundAmount || '0').toFixed(2)}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRefund} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Confirm Refund
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
