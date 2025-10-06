"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { Clock, ChevronDown, ChevronUp, RefreshCcw, FileText, User, DollarSign } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { format } from "date-fns"

interface RecentSalesProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onRepeatSale?: (saleId: string) => void
}

interface SaleItem {
  id: string
  name: string
  quantity: number
  price: number
  discount: number
}

interface Sale {
  id: string
  timestamp: string
  customer: {
    id: string
    name: string
  } | null
  items: SaleItem[]
  total: number
  paymentMethod: string
  hasPrescription: boolean
  hasControlledDrugs: boolean
}

export function RecentSales({ open, onOpenChange, onRepeatSale }: RecentSalesProps) {
  const [timeFilter, setTimeFilter] = useState<"today" | "week" | "month">("today")
  const [expandedSale, setExpandedSale] = useState<string | null>(null)
  
  // Fetch recent sales data
  const { data: sales, isLoading, refetch } = useQuery({
    queryKey: ["recent-sales", timeFilter],
    queryFn: async () => {
      try {
        const response = await fetch(`/api/sales/recent?timeFilter=${timeFilter}`)
        if (!response.ok) {
          console.warn("Failed to fetch recent sales from API, using mock data")
          return getMockSales(timeFilter)
        }
        return await response.json()
      } catch (error) {
        console.error("Error fetching recent sales:", error)
        // Fallback to mock data if API fails
        return getMockSales(timeFilter)
      }
    },
    refetchInterval: 30000, // Refetch every 30 seconds for real-time updates
  })
  
  const toggleSaleExpansion = (saleId: string) => {
    setExpandedSale(expandedSale === saleId ? null : saleId)
  }
  
  const handleRepeatSale = (sale: Sale) => {
    if (onRepeatSale) {
      onRepeatSale(sale.id)
    }
    onOpenChange(false)
  }
  
  // Generate mock sales data for demonstration
  function getMockSales(timeFilter: string): Sale[] {
    const now = new Date()
    const mockSales: Sale[] = []
    
    // Determine how many sales to generate based on time filter
    let count = 0
    switch (timeFilter) {
      case "today":
        count = 8
        break
      case "week":
        count = 15
        break
      case "month":
        count = 25
        break
    }
    
    // Common product names for mock data
    const products = [
      { name: "Paracetamol 500mg", price: 5.99 },
      { name: "Amoxicillin 250mg", price: 12.50 },
      { name: "Ibuprofen 400mg", price: 7.25 },
      { name: "Cetirizine 10mg", price: 8.75 },
      { name: "Omeprazole 20mg", price: 15.99 },
      { name: "Simvastatin 20mg", price: 22.50 },
      { name: "Salbutamol Inhaler", price: 18.99 },
      { name: "Metformin 500mg", price: 9.50 },
      { name: "Amlodipine 5mg", price: 11.25 },
      { name: "Lisinopril 10mg", price: 14.75 }
    ]
    
    // Customer names for mock data
    const customers = [
      { id: "cust1", name: "John Smith" },
      { id: "cust2", name: "Sarah Johnson" },
      { id: "cust3", name: "Michael Brown" },
      { id: "cust4", name: "Emily Davis" },
      { id: "cust5", name: "David Wilson" },
      { id: "cust6", name: "Lisa Thompson" },
      null // Represents a walk-in customer with no account
    ]
    
    // Payment methods
    const paymentMethods = ["Cash", "Credit Card", "Debit Card", "Insurance"]
    
    // Generate mock sales
    for (let i = 0; i < count; i++) {
      // Create a timestamp within the selected time range
      let saleDate = new Date(now)
      
      switch (timeFilter) {
        case "today":
          // Sales from today, spread throughout the day
          saleDate.setHours(now.getHours() - Math.floor(Math.random() * 12))
          saleDate.setMinutes(Math.floor(Math.random() * 60))
          break
        case "week":
          // Sales from the past week
          saleDate.setDate(now.getDate() - Math.floor(Math.random() * 7))
          saleDate.setHours(Math.floor(Math.random() * 12) + 8) // Between 8 AM and 8 PM
          break
        case "month":
          // Sales from the past month
          saleDate.setDate(now.getDate() - Math.floor(Math.random() * 30))
          saleDate.setHours(Math.floor(Math.random() * 12) + 8) // Between 8 AM and 8 PM
          break
      }
      
      // Generate 1-5 items for this sale
      const itemCount = Math.floor(Math.random() * 5) + 1
      const items: SaleItem[] = []
      let saleTotal = 0
      
      for (let j = 0; j < itemCount; j++) {
        const product = products[Math.floor(Math.random() * products.length)]
        const quantity = Math.floor(Math.random() * 3) + 1
        const discount = Math.random() < 0.3 ? Math.floor(Math.random() * 20) : 0 // 30% chance of discount
        
        const itemPrice = product.price * quantity * (1 - discount / 100)
        saleTotal += itemPrice
        
        items.push({
          id: `item-${i}-${j}`,
          name: product.name,
          quantity,
          price: product.price,
          discount
        })
      }
      
      // Randomly select if this sale has prescriptions or controlled drugs
      const hasPrescription = Math.random() < 0.4 // 40% chance
      const hasControlledDrugs = hasPrescription && Math.random() < 0.3 // 30% chance if prescription
      
      // Create the sale object
      mockSales.push({
        id: `sale-${Date.now()}-${i}`,
        timestamp: saleDate.toISOString(),
        customer: customers[Math.floor(Math.random() * customers.length)],
        items,
        total: parseFloat(saleTotal.toFixed(2)),
        paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
        hasPrescription,
        hasControlledDrugs
      })
    }
    
    // Sort by timestamp, most recent first
    return mockSales.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
  }
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Recent Sales
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex items-center justify-between mb-4">
          <Tabs defaultValue="today" onValueChange={(value) => setTimeFilter(value as any)}>
            <TabsList>
              <TabsTrigger value="today">Today</TabsTrigger>
              <TabsTrigger value="week">This Week</TabsTrigger>
              <TabsTrigger value="month">This Month</TabsTrigger>
            </TabsList>
          </Tabs>
          
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCcw className="h-4 w-4 mr-1" />
            Refresh
          </Button>
        </div>
        
        <ScrollArea className="flex-1">
          {isLoading ? (
            <div className="flex items-center justify-center h-40">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : sales && sales.length > 0 ? (
            <div className="space-y-3">
              {sales.map((sale) => (
                <Card key={sale.id} className="overflow-hidden">
                  <CardContent className="p-0">
                    <div 
                      className="p-4 cursor-pointer hover:bg-accent transition-colors"
                      onClick={() => toggleSaleExpansion(sale.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col">
                            <div className="font-medium">
                              {format(new Date(sale.timestamp), "h:mm a")}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {format(new Date(sale.timestamp), "MMM d, yyyy")}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            {sale.customer ? (
                              <Badge variant="outline" className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {sale.customer.name}
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-muted-foreground">Walk-in</Badge>
                            )}
                            
                            {sale.hasPrescription && (
                              <Badge variant="secondary" className="text-xs">Rx</Badge>
                            )}
                            
                            {sale.hasControlledDrugs && (
                              <Badge variant="destructive" className="text-xs">C</Badge>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="font-bold">${sale.total.toFixed(2)}</div>
                            <div className="text-xs text-muted-foreground">{sale.paymentMethod}</div>
                          </div>
                          
                          <div>
                            {expandedSale === sale.id ? (
                              <ChevronUp className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Expanded sale details */}
                    {expandedSale === sale.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="border-t"
                      >
                        <div className="p-4 space-y-3">
                          <div className="text-sm font-medium">Items</div>
                          
                          <div className="space-y-2">
                            {sale.items.map((item) => (
                              <div key={item.id} className="flex items-center justify-between text-sm">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium">{item.name}</span>
                                    <span className="text-xs text-muted-foreground">x{item.quantity}</span>
                                  </div>
                                  {item.discount > 0 && (
                                    <div className="text-xs text-green-600">{item.discount}% discount applied</div>
                                  )}
                                </div>
                                <div className="text-right">
                                  ${(item.price * item.quantity * (1 - item.discount / 100)).toFixed(2)}
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          <div className="flex justify-between pt-2 border-t text-sm font-medium">
                            <span>Total</span>
                            <span>${sale.total.toFixed(2)}</span>
                          </div>
                          
                          <div className="flex justify-end pt-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="flex items-center gap-1"
                              onClick={() => handleRepeatSale(sale)}
                            >
                              <FileText className="h-3 w-3" />
                              Repeat Sale
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-center">
              <DollarSign className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-muted-foreground">No sales found for this period</p>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
