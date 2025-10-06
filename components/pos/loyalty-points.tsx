"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Award, Gift, ChevronDown, ChevronUp, Info } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Progress } from "@/components/ui/progress"

interface Customer {
  id: string
  name: string
  email?: string
  phone?: string
  loyaltyPoints?: number
  loyaltyTier?: 'bronze' | 'silver' | 'gold' | 'platinum'
}

interface LoyaltyPointsProps {
  customer: Customer | null
  subtotal: number
  onApplyPoints: (pointsToApply: number) => void
}

export function LoyaltyPoints({ customer, subtotal, onApplyPoints }: LoyaltyPointsProps) {
  const [expanded, setExpanded] = useState(false)
  const [usePoints, setUsePoints] = useState(false)
  const [pointsToApply, setPointsToApply] = useState(0)
  const [earnedPoints, setEarnedPoints] = useState(0)
  
  // Reset state when customer changes
  useEffect(() => {
    setUsePoints(false)
    setPointsToApply(0)
    setExpanded(customer?.loyaltyPoints ? true : false)
  }, [customer])
  
  // Calculate earned points based on subtotal
  useEffect(() => {
    // Standard earning rate: 1 point per $1 spent
    let points = Math.floor(subtotal)
    
    // Apply tier multipliers
    if (customer?.loyaltyTier) {
      const multipliers = {
        bronze: 1,
        silver: 1.25,
        gold: 1.5,
        platinum: 2
      }
      points = Math.floor(points * multipliers[customer.loyaltyTier])
    }
    
    setEarnedPoints(points)
  }, [subtotal, customer])
  
  // Calculate maximum points that can be applied
  const maxApplicablePoints = customer?.loyaltyPoints || 0
  
  // Calculate point value (how much $ each point is worth)
  const pointValue = 0.05 // $0.05 per point
  
  // Calculate discount amount based on applied points
  const discountAmount = pointsToApply * pointValue
  
  // Handle points slider change
  const handlePointsChange = (value: number[]) => {
    setPointsToApply(value[0])
    if (usePoints) {
      onApplyPoints(value[0])
    }
  }
  
  // Handle toggle switch change
  const handleToggleChange = (checked: boolean) => {
    setUsePoints(checked)
    if (checked) {
      onApplyPoints(pointsToApply)
    } else {
      onApplyPoints(0)
    }
  }
  
  // Get tier color
  const getTierColor = (tier?: string) => {
    switch (tier) {
      case 'bronze': return 'bg-amber-700'
      case 'silver': return 'bg-slate-400'
      case 'gold': return 'bg-amber-400'
      case 'platinum': return 'bg-cyan-400'
      default: return 'bg-muted'
    }
  }
  
  // Get tier progress
  const getTierProgress = (points?: number) => {
    if (!points) return 0
    
    if (points < 1000) return (points / 1000) * 100
    if (points < 5000) return (points - 1000) / (5000 - 1000) * 100
    if (points < 10000) return (points - 5000) / (10000 - 5000) * 100
    return 100
  }
  
  // Get next tier
  const getNextTier = (tier?: string) => {
    switch (tier) {
      case 'bronze': return 'silver'
      case 'silver': return 'gold'
      case 'gold': return 'platinum'
      default: return 'bronze'
    }
  }
  
  // Get points needed for next tier
  const getPointsForNextTier = (tier?: string, points?: number) => {
    if (!points) return 1000
    
    switch (tier) {
      case 'bronze': return 1000 - points
      case 'silver': return 5000 - points
      case 'gold': return 10000 - points
      default: return 1000
    }
  }
  
  if (!customer) {
    return null
  }
  
  return (
    <Card className="mt-4">
      <CardHeader className="py-3 px-4 flex flex-row items-center justify-between cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Award className={`h-4 w-4 ${customer.loyaltyTier ? 'text-primary' : 'text-muted-foreground'}`} />
          Loyalty Points
          {customer.loyaltyPoints && customer.loyaltyPoints > 0 && (
            <Badge variant="outline" className="ml-2">
              {customer.loyaltyPoints} points available
            </Badge>
          )}
        </CardTitle>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
      </CardHeader>
      
      {expanded && (
        <CardContent className="pt-0 px-4 pb-4">
          {customer.loyaltyPoints && customer.loyaltyPoints > 0 ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="space-y-4">
                {/* Tier Information */}
                <div className="bg-muted/30 rounded-md p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`h-3 w-3 rounded-full ${getTierColor(customer.loyaltyTier)}`}></div>
                      <span className="font-medium capitalize">{customer.loyaltyTier || 'Standard'} Tier</span>
                    </div>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                            <Info className="h-3 w-3" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Earn more points with higher tiers</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  
                  <Progress value={getTierProgress(customer.loyaltyPoints)} className="h-2" />
                  
                  <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                    <span>{customer.loyaltyPoints} points</span>
                    <span>
                      {getPointsForNextTier(customer.loyaltyTier, customer.loyaltyPoints)} more points to {getNextTier(customer.loyaltyTier)}
                    </span>
                  </div>
                </div>
                
                {/* Points Usage */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <div className="font-medium text-sm">Use points for discount</div>
                      <div className="text-xs text-muted-foreground">
                        {pointValue * 100}¢ per point
                      </div>
                    </div>
                    <Switch 
                      checked={usePoints} 
                      onCheckedChange={handleToggleChange}
                      disabled={!customer.loyaltyPoints || customer.loyaltyPoints <= 0}
                    />
                  </div>
                  
                  {usePoints && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <Label>Points to use: {pointsToApply}</Label>
                        <span className="font-medium">-${(pointsToApply * pointValue).toFixed(2)}</span>
                      </div>
                      
                      <Slider
                        value={[pointsToApply]}
                        min={0}
                        max={maxApplicablePoints}
                        step={10}
                        onValueChange={handlePointsChange}
                        disabled={!usePoints}
                      />
                      
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>0</span>
                        <span>{maxApplicablePoints}</span>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Points Earning */}
                <div className="bg-primary/5 rounded-md p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Gift className="h-4 w-4 text-primary" />
                    <div>
                      <div className="text-sm font-medium">Points to earn</div>
                      <div className="text-xs text-muted-foreground">From this purchase</div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-primary">
                    +{earnedPoints} points
                  </Badge>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="py-2 text-center text-sm text-muted-foreground">
              {customer.name} doesn't have any loyalty points yet.
              <div className="mt-1 text-xs">
                They'll earn {earnedPoints} points from this purchase.
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  )
}
