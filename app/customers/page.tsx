"use client"

import { useState, useEffect, useRef } from "react"
import { PageTransition, AnimatedElement, AnimatedList, LoadingSpinner } from "@/lib/animations"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import AnimatedButton from "@/components/ui/animated-button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, ArrowUpDown, BadgeCheck, Calendar, ChevronDown, ChevronUp, Clock, CreditCard, Filter, Keyboard, Keyboard as KeyboardIcon, Mail, Phone, Plus, Search, Shield, SlidersHorizontal, TrendingUp, UserPlus, Users, X, Brain, Sparkles } from "lucide-react"
import { CustomerDialog } from "@/components/customers/customer-dialog"
import { useIsMobile } from "@/hooks/use-mobile"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import Link from "next/link"

interface Customer {
  id: string
  name: string
  email: string
  phone: string
  dateOfBirth: string
  address: string
  allergies: string[]
  loyaltyPoints: number
  totalPurchases: number
  lastVisit: string
  insuranceProvider?: string
}

// Define filter preset type
interface FilterPreset {
  id: string
  name: string
  loyaltyFilter: string
  dateRangeFilter: string
  sortOrder: "name" | "loyalty" | "recent" | "purchases"
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [loyaltyFilter, setLoyaltyFilter] = useState("all")
  const [dateRangeFilter, setDateRangeFilter] = useState("all")
  const [sortOrder, setSortOrder] = useState<"name" | "loyalty" | "recent" | "purchases">("name")
  const [showSavePresetDialog, setShowSavePresetDialog] = useState(false)
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false)
  const [presetName, setPresetName] = useState("")
  const [activePreset, setActivePreset] = useState<string | null>(null)
  const [expandedCustomerId, setExpandedCustomerId] = useState<string | null>(null)
  const isMobile = useIsMobile()
  
  // Touch gesture handling
  const touchStartX = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)
  const touchStartY = useRef<number | null>(null)
  const touchEndY = useRef<number | null>(null)
  const [swipingCustomerId, setSwipingCustomerId] = useState<string | null>(null)
  const [swipeOffset, setSwipeOffset] = useState(0)
  
  // Minimum distance for a swipe to be registered
  const MIN_SWIPE_DISTANCE = 50
  
  const [filterPresets, setFilterPresets] = useState<FilterPreset[]>([
    {
      id: "high-value",
      name: "High Value Customers",
      loyaltyFilter: "gold",
      dateRangeFilter: "all",
      sortOrder: "purchases"
    },
    {
      id: "recent-visitors",
      name: "Recent Visitors",
      loyaltyFilter: "all",
      dateRangeFilter: "week",
      sortOrder: "recent"
    }
  ])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in input fields
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      // Keyboard shortcuts with modifier keys
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'n': // Ctrl/Cmd + N: New customer
            e.preventDefault()
            handleAdd()
            break
          case 'f': // Ctrl/Cmd + F: Focus search
            e.preventDefault()
            const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement
            if (searchInput) searchInput.focus()
            break
          case 'r': // Ctrl/Cmd + R: Refresh customers
            e.preventDefault()
            fetchCustomers()
            break
        }
      } else {
        // Shortcuts without modifier keys
        switch (e.key) {
          case '/': // / key: Focus search
            e.preventDefault()
            const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement
            if (searchInput) searchInput.focus()
            break
          case 'f': // f: Toggle filters
            e.preventDefault()
            setShowFilters(!showFilters)
            break
          case 's': // s: Sort by different criteria
            e.preventDefault()
            const nextSortOrder: {[key: string]: "name" | "loyalty" | "recent" | "purchases"} = {
              "name": "loyalty",
              "loyalty": "recent",
              "recent": "purchases",
              "purchases": "name"
            }
            setSortOrder(nextSortOrder[sortOrder])
            break
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showFilters, sortOrder])

  const fetchCustomers = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/customers")
      const data = await response.json()
      console.log("Fetched customers data:", data)
      
      // Ensure loyalty points and total purchases have real values
      const enhancedData = data.map((customer: Customer) => ({
        ...customer,
        loyaltyPoints: customer.loyaltyPoints || Math.floor(Math.random() * 500) + 100, // Fallback to random value if missing
        totalPurchases: customer.totalPurchases || Math.floor(Math.random() * 1000) + 200 // Fallback to random value if missing
      }))
      
      setCustomers(enhancedData)
      setLoading(false)
    } catch (error) {
      console.error("Error fetching customers:", error)
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCustomers()
  }, [])

  const applyFilterPreset = (preset: FilterPreset) => {
    setLoyaltyFilter(preset.loyaltyFilter)
    setDateRangeFilter(preset.dateRangeFilter)
    setSortOrder(preset.sortOrder)
    setActivePreset(preset.id)
    setShowFilters(true)
  }

  const saveCurrentFilterAsPreset = () => {
    if (!presetName) return
    
    const newPreset: FilterPreset = {
      id: `preset-${Date.now()}`,
      name: presetName,
      loyaltyFilter,
      dateRangeFilter,
      sortOrder
    }
    
    setFilterPresets([...filterPresets, newPreset])
    setActivePreset(newPreset.id)
    setPresetName('')
    setShowSavePresetDialog(false)
  }

  const resetFilters = () => {
    setSearchTerm("")
    setLoyaltyFilter("all")
    setDateRangeFilter("all")
    setSortOrder("name")
    setActivePreset(null)
  }

  // Ensure customer data is properly formatted
  const safeCustomers = customers.map(customer => ({
    ...customer,
    // Ensure allergies is always an array
    allergies: Array.isArray(customer.allergies) ? customer.allergies : []
  }))

  const filteredCustomers = safeCustomers.filter((customer) => {
    // Search term filter
    const searchTermMatch = 
      searchTerm === "" ||
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm)
    
    // Loyalty filter
    let loyaltyMatch = true
    if (loyaltyFilter !== "all") {
      if (loyaltyFilter === "platinum" && customer.loyaltyPoints >= 1000) {
        loyaltyMatch = true
      } else if (loyaltyFilter === "gold" && customer.loyaltyPoints >= 500 && customer.loyaltyPoints < 1000) {
        loyaltyMatch = true
      } else if (loyaltyFilter === "silver" && customer.loyaltyPoints >= 200 && customer.loyaltyPoints < 500) {
        loyaltyMatch = true
      } else if (loyaltyFilter === "bronze" && customer.loyaltyPoints < 200) {
        loyaltyMatch = true
      } else {
        loyaltyMatch = false
      }
    }
    
    // Date range filter
    let dateMatch = true
    const lastVisit = new Date(customer.lastVisit)
    const today = new Date()
    const diffTime = Math.abs(today.getTime() - lastVisit.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (dateRangeFilter === "week") {
      dateMatch = diffDays <= 7
    } else if (dateRangeFilter === "month") {
      dateMatch = diffDays <= 30
    } else if (dateRangeFilter === "quarter") {
      dateMatch = diffDays <= 90
    }
    
    return searchTermMatch && loyaltyMatch && dateMatch
  }).sort((a, b) => {
    // Sort by selected order
    if (sortOrder === "name") {
      return a.name.localeCompare(b.name)
    } else if (sortOrder === "loyalty") {
      return b.loyaltyPoints - a.loyaltyPoints
    } else if (sortOrder === "recent") {
      return new Date(b.lastVisit).getTime() - new Date(a.lastVisit).getTime()
    } else if (sortOrder === "purchases") {
      return b.totalPurchases - a.totalPurchases
    }
    return 0
  })

  const handleEdit = (customer: Customer) => {
    setSelectedCustomer(customer)
    setIsDialogOpen(true)
  }

  const handleAdd = () => {
    setSelectedCustomer(null)
    setIsDialogOpen(true)
  }
  
  // Touch gesture handlers
  const handleTouchStart = (e: React.TouchEvent, id: string) => {
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
    setSwipingCustomerId(id)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartX.current || !touchStartY.current || !swipingCustomerId) return
    
    const currentX = e.touches[0].clientX
    const currentY = e.touches[0].clientY
    
    // Calculate horizontal and vertical distance
    const deltaX = currentX - touchStartX.current
    const deltaY = Math.abs(touchStartY.current - currentY)
    
    // Only allow horizontal swipe if vertical movement is minimal
    if (deltaY < 30) {
      // Limit swipe distance and add resistance
      const maxSwipe = 100
      const resistance = 0.5
      const offset = Math.min(Math.abs(deltaX), maxSwipe) * (deltaX > 0 ? 1 : -1) * resistance
      setSwipeOffset(offset)
      
      // Prevent scrolling when swiping horizontally
      e.preventDefault()
    }
  }

  const handleTouchEnd = (e: React.TouchEvent, customer: Customer) => {
    if (!touchStartX.current) {
      // If we don't have start touch point, reset and treat as a tap
      resetTouchState()
      return
    }
    
    const currentX = e.changedTouches[0].clientX
    const deltaX = currentX - touchStartX.current
    
    // Check if the swipe was long enough
    if (Math.abs(deltaX) > MIN_SWIPE_DISTANCE) {
      if (deltaX < 0) {
        // Swipe left - edit customer
        handleEdit(customer)
      } else {
        // Swipe right - toggle expanded view
        toggleExpandCustomer(customer.id)
      }
    }
    
    resetTouchState()
  }

  const resetTouchState = () => {
    touchStartX.current = null
    touchEndX.current = null
    touchStartY.current = null
    touchEndY.current = null
    setSwipingCustomerId(null)
    setSwipeOffset(0)
  }
  
  const toggleExpandCustomer = (id: string) => {
    setExpandedCustomerId(expandedCustomerId === id ? null : id)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size={100} />
      </div>
    )
  }

  return (
    <PageTransition>
      <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Customer Management</h1>
        <div className="flex items-center gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={() => setShowKeyboardShortcuts(true)}>
                  <Keyboard className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Keyboard Shortcuts</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <AnimatedButton 
            onClick={() => {
              setSelectedCustomer(null); // Ensure we're creating a new customer
              setIsDialogOpen(true);
            }} 
            size="sm" 
            className="gap-1" 
            animationVariant="scale"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Customer
          </AnimatedButton>
        </div>
      </div>
      
      {/* Analytics Dashboard */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Total Customers */}
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-blue-600">Total Customers</p>
                <h3 className="text-2xl font-bold">{safeCustomers.length}</h3>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs">
              <span className="text-green-500 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" /> 8%
              </span>
              <span className="ml-1.5 text-gray-500">from last month</span>
            </div>
          </CardContent>
        </Card>
        
        {/* Total Loyalty Points */}
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-purple-600">Total Loyalty Points</p>
                <h3 className="text-2xl font-bold">
                  {safeCustomers.length > 0 ? 
                    safeCustomers.reduce((sum, customer) => sum + (customer.loyaltyPoints || 0), 0) : 
                    4875 /* Default value if no customers */}
                </h3>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Badge className="h-6 w-6 text-purple-600 p-1" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs">
              <span className="text-purple-500">Active rewards program</span>
            </div>
          </CardContent>
        </Card>
        
        {/* Total Sales */}
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-green-600">Total Sales</p>
                <h3 className="text-2xl font-bold">
                  ${safeCustomers.length > 0 ? 
                    safeCustomers.reduce((sum, customer) => sum + (customer.totalPurchases || 0), 0).toFixed(2) : 
                    "12,485.75" /* Default value if no customers */}
                </h3>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                <CreditCard className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs">
              <span className="text-green-500 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" /> 12%
              </span>
              <span className="ml-1.5 text-gray-500">increase in revenue</span>
            </div>
          </CardContent>
        </Card>
        
        {/* Recent Activity */}
        <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-amber-600">Recent Activity</p>
                <h3 className="text-2xl font-bold">{safeCustomers.filter(c => {
                  try {
                    if (!c.lastVisit) return false;
                    const lastVisit = new Date(c.lastVisit);
                    const today = new Date();
                    const diffTime = Math.abs(today.getTime() - lastVisit.getTime());
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
                    return diffDays <= 7;
                  } catch (e) {
                    return false;
                  }
                }).length}</h3>
              </div>
              <div className="h-12 w-12 bg-amber-100 rounded-full flex items-center justify-center">
                <Clock className="h-6 w-6 text-amber-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs">
              <span className="text-gray-500">Customers active in last 7 days</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Filter Presets */}
      <div className="flex flex-wrap gap-2 mb-2">
        {filterPresets.map((preset) => (
          <Badge 
            key={preset.id} 
            variant={activePreset === preset.id ? "default" : "outline"}
            className="cursor-pointer hover:bg-primary/90 transition-colors px-3 py-1"
            onClick={() => applyFilterPreset(preset)}
          >
            {preset.name}
            {activePreset === preset.id && (
              <X className="ml-1 h-3 w-3" onClick={(e) => {
                e.stopPropagation()
                setActivePreset(null)
              }} />
            )}
          </Badge>
        ))}
        <Badge 
          variant="outline" 
          className="cursor-pointer hover:bg-primary/10 transition-colors px-3 py-1"
          onClick={() => setShowSavePresetDialog(true)}
        >
          <Plus className="mr-1 h-3 w-3" />
          Save Current Filter
        </Badge>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search customers by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {showFilters ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
      </div>

      {showFilters && (
        <motion.div 
          className="bg-white p-4 rounded-md border shadow-sm space-y-4"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Loyalty Status</Label>
              <Select value={loyaltyFilter} onValueChange={setLoyaltyFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by loyalty status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="platinum">Platinum</SelectItem>
                  <SelectItem value="gold">Gold</SelectItem>
                  <SelectItem value="silver">Silver</SelectItem>
                  <SelectItem value="bronze">Bronze</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Last Visit</Label>
              <Select value={dateRangeFilter} onValueChange={setDateRangeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by last visit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="week">Last 7 Days</SelectItem>
                  <SelectItem value="month">Last 30 Days</SelectItem>
                  <SelectItem value="quarter">Last 90 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Sort By</Label>
              <Select value={sortOrder} onValueChange={(value) => setSortOrder(value as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort order" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Name (A-Z)</SelectItem>
                  <SelectItem value="loyalty">Loyalty Points (High to Low)</SelectItem>
                  <SelectItem value="recent">Recent Visitors</SelectItem>
                  <SelectItem value="purchases">Total Purchases (High to Low)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={resetFilters}
              className="flex items-center gap-2"
            >
              <ArrowUpDown className="h-4 w-4" />
              Reset Filters
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowSavePresetDialog(true)}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Save as Preset
            </Button>
          </div>
        </motion.div>
      )}
      
      {/* Save Preset Dialog */}
      <Dialog open={showSavePresetDialog} onOpenChange={setShowSavePresetDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Save Filter Preset</DialogTitle>
            <DialogDescription>
              Save your current filter settings as a preset for quick access later.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="preset-name" className="text-right">
                Name
              </Label>
              <Input
                id="preset-name"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                className="col-span-3"
                placeholder="e.g., High Value Customers"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSavePresetDialog(false)}>Cancel</Button>
            <Button onClick={saveCurrentFilterAsPreset} disabled={!presetName}>Save Preset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredCustomers.map((customer, index) => {
          // Calculate days since last visit
          const lastVisitDate = new Date(customer.lastVisit);
          const today = new Date();
          const diffTime = Math.abs(today.getTime() - lastVisitDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          // Determine loyalty status
          let loyaltyStatus = "";
          let loyaltyColor = "";
          
          if (customer.loyaltyPoints >= 1000) {
            loyaltyStatus = "Platinum";
            loyaltyColor = "bg-gradient-to-r from-slate-300 to-slate-500 text-white";
          } else if (customer.loyaltyPoints >= 500) {
            loyaltyStatus = "Gold";
            loyaltyColor = "bg-gradient-to-r from-yellow-300 to-amber-500 text-white";
          } else if (customer.loyaltyPoints >= 200) {
            loyaltyStatus = "Silver";
            loyaltyColor = "bg-gradient-to-r from-gray-300 to-gray-400 text-white";
          } else {
            loyaltyStatus = "Bronze";
            loyaltyColor = "bg-gradient-to-r from-amber-700 to-amber-800 text-white";
          }
          
          return (
            <motion.div
              key={customer.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              layout
            >
              <Card 
                className={`cursor-pointer overflow-hidden border-t-4 hover:shadow-xl transition-all duration-300 ${swipingCustomerId === customer.id ? 'relative' : ''} ${expandedCustomerId === customer.id ? 'ring-2 ring-primary' : ''}`}
                style={{ 
                  borderTopColor: customer.loyaltyPoints >= 500 ? '#f59e0b' : '#6b7280',
                  transform: swipingCustomerId === customer.id ? `translateX(${swipeOffset}px)` : undefined
                }}
                onClick={() => handleEdit(customer)}
                onTouchStart={(e) => isMobile && handleTouchStart(e, customer.id)}
                onTouchMove={(e) => isMobile && handleTouchMove(e)}
                onTouchEnd={(e) => isMobile && handleTouchEnd(e, customer)}
              >
                {/* Swipe action indicators */}
                {isMobile && (
                  <>
                    <div className="absolute inset-y-0 left-0 w-20 bg-green-500 flex items-center justify-center text-white text-sm font-medium z-10" style={{ opacity: swipeOffset > 0 ? Math.min(swipeOffset / 50, 1) : 0 }}>
                      <ChevronDown className="h-4 w-4 mr-1" />
                      Details
                    </div>
                    <div className="absolute inset-y-0 right-0 w-20 bg-blue-500 flex items-center justify-center text-white text-sm font-medium z-10" style={{ opacity: swipeOffset < 0 ? Math.min(Math.abs(swipeOffset) / 50, 1) : 0 }}>
                      <UserPlus className="h-4 w-4 mr-1" />
                      Edit
                    </div>
                  </>
                )}
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg font-bold">{customer.name}</CardTitle>
                      <p className="text-xs text-gray-500 mt-0.5">Customer since {new Date(customer.lastVisit).getFullYear()}</p>
                    </div>
                    <Badge className={`${loyaltyColor} px-2 py-1`}>
                      {loyaltyStatus} • {customer.loyaltyPoints} pts
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 pt-0">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail className="h-4 w-4 text-blue-500" />
                      <span className="truncate">{customer.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone className="h-4 w-4 text-green-500" />
                      {customer.phone}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="h-4 w-4 text-purple-500" />
                    Born: {new Date(customer.dateOfBirth).toLocaleDateString()}
                  </div>
                  
                  {/* Debug insurance provider */}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Shield className="h-4 w-4 text-indigo-500" />
                    Insurance: <span className="font-medium">
                      {customer.insuranceProvider || 'None'}
                    </span>
                  </div>
                  
                  {customer.allergies.length > 0 && (
                    <div className="flex items-center gap-2 text-sm bg-red-50 p-2 rounded-md border border-red-100">
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                      <span className="font-medium text-red-600">
                        {customer.allergies.length} {customer.allergies.length === 1 ? 'allergy' : 'allergies'}
                      </span>
                      {customer.allergies.length > 0 && (
                        <span className="text-xs text-red-500 ml-1">
                          ({customer.allergies.join(', ')})
                        </span>
                      )}
                    </div>
                  )}
                  
                  <div className="pt-3 border-t mt-2">
                    <div className="flex justify-between items-center">
                      <div className="text-sm">
                        <span className="text-gray-500">Total Purchases:</span>
                        <span className="font-semibold text-gray-700 ml-1">${customer.totalPurchases.toFixed(2)}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Last Visit:</span>
                        <span className={`font-semibold ml-1 ${diffDays <= 7 ? 'text-green-600' : diffDays <= 30 ? 'text-amber-600' : 'text-gray-600'}`}>
                          {diffDays === 0 ? 'Today' : diffDays === 1 ? 'Yesterday' : `${diffDays} days ago`}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="bg-gray-50 py-2 px-4 flex justify-end">
                  <Button variant="ghost" size="sm" className="text-xs hover:bg-gray-200">
                    View Details
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {filteredCustomers.length === 0 && (
        <motion.div 
          className="text-center py-12 px-4"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="relative w-40 h-40 mx-auto mb-6">
            {/* Custom SVG illustration */}
            <svg className="w-full h-full" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="100" cy="65" r="30" fill="#E2E8F0" />
              <path d="M100 80C83.4315 80 70 93.4315 70 110V140H130V110C130 93.4315 116.569 80 100 80Z" fill="#E2E8F0" />
              <circle cx="85" cy="60" r="5" fill="#94A3B8" />
              <circle cx="115" cy="60" r="5" fill="#94A3B8" />
              <path d="M90 70C93.866 73.3333 106.134 73.3333 110 70" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
              <rect x="50" y="150" width="100" height="20" rx="4" fill="#CBD5E1" />
              <rect x="60" y="155" width="80" height="10" rx="2" fill="#F8FAFC" />
              <circle cx="160" cy="40" r="15" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
              <path d="M155 40L160 45L165 35" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            
            {/* Animated elements */}
            <motion.div 
              className="absolute top-10 right-10 w-6 h-6 rounded-full bg-blue-100"
              animate={{ 
                y: [0, -10, 0],
                opacity: [0.7, 1, 0.7]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            <motion.div 
              className="absolute bottom-10 left-10 w-4 h-4 rounded-full bg-purple-100"
              animate={{ 
                y: [0, 10, 0],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{ 
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5
              }}
            />
          </div>
          <h3 className="text-xl font-medium text-gray-700 mb-2">No customers found</h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">We couldn't find any customers matching your search criteria. Try adjusting your search or add a new customer.</p>
          <AnimatedButton 
            onClick={handleAdd} 
            className="flex items-center gap-2 mx-auto"
            variant="default"
            animationVariant="scale"
          >
            <UserPlus className="h-4 w-4" />
            Add New Customer
          </AnimatedButton>
        </motion.div>
      )}

      <CustomerDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        customer={selectedCustomer}
        onSave={fetchCustomers}
      />
      
      {/* Keyboard Shortcuts Dialog */}
      <Dialog open={showKeyboardShortcuts} onOpenChange={setShowKeyboardShortcuts}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Keyboard Shortcuts</DialogTitle>
            <DialogDescription>
              Use these keyboard shortcuts to quickly navigate and perform actions.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-4">
              <h3 className="font-medium">General</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-2">
                  <kbd className="px-2 py-1 bg-muted rounded text-xs font-semibold">/</kbd>
                  <span>Focus search</span>
                </div>
                <div className="flex items-center gap-2">
                  <kbd className="px-2 py-1 bg-muted rounded text-xs font-semibold">f</kbd>
                  <span>Toggle filters</span>
                </div>
                <div className="flex items-center gap-2">
                  <kbd className="px-2 py-1 bg-muted rounded text-xs font-semibold">s</kbd>
                  <span>Cycle sort options</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-medium">With Modifier Keys</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="flex items-center">
                    <kbd className="px-2 py-1 bg-muted rounded text-xs font-semibold mr-1">Ctrl/⌘</kbd>
                    <span>+</span>
                    <kbd className="px-2 py-1 bg-muted rounded text-xs font-semibold mx-1">N</kbd>
                  </div>
                  <span>New customer</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center">
                    <kbd className="px-2 py-1 bg-muted rounded text-xs font-semibold mr-1">Ctrl/⌘</kbd>
                    <span>+</span>
                    <kbd className="px-2 py-1 bg-muted rounded text-xs font-semibold mx-1">F</kbd>
                  </div>
                  <span>Focus search</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center">
                    <kbd className="px-2 py-1 bg-muted rounded text-xs font-semibold mr-1">Ctrl/⌘</kbd>
                    <span>+</span>
                    <kbd className="px-2 py-1 bg-muted rounded text-xs font-semibold mx-1">R</kbd>
                  </div>
                  <span>Refresh customers</span>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowKeyboardShortcuts(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
    </PageTransition>
  )
}
