"use client"

import { useState } from "react"
import { Percent } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"

interface DiscountDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  itemName: string
  currentDiscount: number
  onApplyDiscount: (discount: number) => void
}

export function DiscountDialog({
  open,
  onOpenChange,
  itemName,
  currentDiscount,
  onApplyDiscount,
}: DiscountDialogProps) {
  const [discount, setDiscount] = useState<number>(currentDiscount)

  const handleDiscountChange = (value: number[]) => {
    setDiscount(value[0])
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value)
    if (value >= 0 && value <= 100) {
      setDiscount(value)
    }
  }

  const handleApply = () => {
    onApplyDiscount(discount)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Percent className="h-5 w-5" />
            Apply Discount
          </DialogTitle>
          <DialogDescription>
            Set a discount percentage for {itemName}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="discount">Discount Percentage</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="discount"
                  type="number"
                  value={discount}
                  onChange={handleInputChange}
                  className="w-20 text-right"
                  min={0}
                  max={100}
                />
                <span>%</span>
              </div>
            </div>
            <Slider
              value={[discount]}
              min={0}
              max={100}
              step={1}
              onValueChange={handleDiscountChange}
              className="py-4"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
          </div>
          
          <div className="space-y-2 rounded-md bg-muted p-4">
            <div className="flex justify-between text-sm">
              <span>Original Price:</span>
              <span className="font-medium">$100.00</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Discount ({discount}%):</span>
              <span className="font-medium text-destructive">-${discount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold">
              <span>Final Price:</span>
              <span>${(100 - discount).toFixed(2)}</span>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleApply}>Apply Discount</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
