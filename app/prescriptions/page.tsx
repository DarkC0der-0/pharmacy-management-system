"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence, useAnimation } from "framer-motion"
import { Search, Plus, Filter, ChevronDown, ChevronUp, RefreshCw, FileText, Printer, Download, Clock, CheckCircle, XCircle, Grid, List, SlidersHorizontal, X, CalendarIcon, Keyboard as KeyboardIcon, Upload } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { DateRangePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { PrescriptionDialog } from "@/components/prescriptions/prescription-dialog"
import { PrescriptionUploader } from "@/components/upload/prescription-uploader"
import { isWithinInterval, format, parseISO } from "date-fns"
import { DateRange } from "react-day-picker"
import { useIsMobile } from "@/hooks/use-mobile"

interface Medication {
  name: string
  dosage: string
  quantity: number
  instructions: string
}

interface Prescription {
  id: string
  prescriptionNumber: string
  customerName: string
  doctorName: string
  medications: Medication[]
  status: "PENDING" | "REVIEWED" | "APPROVED" | "REJECTED" | "FULFILLED"
  createdAt: string
  readyAt?: string
  dispensedAt?: string
  notes?: string
  insuranceProvider?: string
  insuranceNumber?: string
  priority?: "normal" | "urgent" | "stat"
}

const statusConfig = {
  PENDING: { color: "bg-yellow-500", icon: Clock, label: "Pending" },
  REVIEWED: { color: "bg-blue-300", icon: Search, label: "Reviewed" },
  APPROVED: { color: "bg-blue-500", icon: CheckCircle, label: "Approved" },
  REJECTED: { color: "bg-red-500", icon: XCircle, label: "Rejected" },
  FULFILLED: { color: "bg-green-500", icon: CheckCircle, label: "Fulfilled" },
}

// Define filter preset type
interface FilterPreset {
  id: string
  name: string
  statusFilter: string
  priorityFilter: string
  dateRange?: DateRange
  sortOrder: "newest" | "oldest" | "priority" | "name"
}

export default function PrescriptionsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null)
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [expandedPrescriptionId, setExpandedPrescriptionId] = useState<string | null>(null)
  const [selectedPrescriptions, setSelectedPrescriptions] = useState<string[]>([])
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [showFilters, setShowFilters] = useState(false)
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest" | "priority" | "name">("newest")
  const [showConfetti, setShowConfetti] = useState(false)
  const [showSavePresetDialog, setShowSavePresetDialog] = useState(false)
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false)
  const [presetName, setPresetName] = useState("")
  const [filterPresets, setFilterPresets] = useState<FilterPreset[]>([
    {
      id: "urgent-pending",
      name: "Urgent Pending",
      statusFilter: "PENDING",
      priorityFilter: "urgent",
      sortOrder: "newest"
    },
    {
      id: "today-fulfilled",
      name: "Today's Fulfilled",
      statusFilter: "FULFILLED",
      priorityFilter: "all",
      dateRange: {
        from: new Date(),
        to: new Date()
      },
      sortOrder: "newest"
    }
  ])
  const [activePreset, setActivePreset] = useState<string | null>(null)
  const controls = useAnimation()
  const isMobile = useIsMobile()
  
  // Touch gesture handling
  const touchStartX = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)
  const touchStartY = useRef<number | null>(null)
  const touchEndY = useRef<number | null>(null)
  const [swipingPrescriptionId, setSwipingPrescriptionId] = useState<string | null>(null)
  const [swipeOffset, setSwipeOffset] = useState(0)
  
  // Minimum distance for a swipe to be registered
  const MIN_SWIPE_DISTANCE = 50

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
          case 'n': // Ctrl/Cmd + N: New prescription
            e.preventDefault()
            handleAdd()
            break
          case 'f': // Ctrl/Cmd + F: Focus search
            e.preventDefault()
            const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement
            if (searchInput) searchInput.focus()
            break
          case 'r': // Ctrl/Cmd + R: Refresh prescriptions
            e.preventDefault()
            fetchPrescriptions()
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
          case 'Escape': // Escape: Clear selection
            if (selectedPrescriptions.length > 0) {
              e.preventDefault()
              setSelectedPrescriptions([])
            }
            break
          case 'g': // g: Toggle grid/list view
            e.preventDefault()
            setViewMode(viewMode === 'grid' ? 'list' : 'grid')
            break
          case 'f': // f: Toggle filters
            e.preventDefault()
            setShowFilters(!showFilters)
            break
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedPrescriptions, viewMode, showFilters])

  useEffect(() => {
    fetchPrescriptions()
  }, [])

  const fetchPrescriptions = async () => {
    try {
      setLoading(true)
      // Try to fetch from the main API endpoint first
      let response = await fetch('/api/prescriptions')
      
      // If there's an error, try the test dummy data endpoint
      if (!response.ok) {
        console.log('Falling back to test dummy data')
        response = await fetch('/api/test-dummy-data')
      }
      
      const data = await response.json()
      setPrescriptions(data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching prescriptions:', error)
      setLoading(false)
    }
  }

  const applyFilterPreset = (preset: FilterPreset) => {
    setStatusFilter(preset.statusFilter)
    setPriorityFilter(preset.priorityFilter)
    setDateRange(preset.dateRange)
    setSortOrder(preset.sortOrder)
    setActivePreset(preset.id)
    setShowFilters(true)
  }

  const saveCurrentFilterAsPreset = () => {
    if (!presetName) return
    
    const newPreset: FilterPreset = {
      id: `preset-${Date.now()}`,
      name: presetName,
      statusFilter,
      priorityFilter,
      dateRange,
      sortOrder
    }
    
    setFilterPresets([...filterPresets, newPreset])
    setActivePreset(newPreset.id)
    setPresetName('')
    setShowSavePresetDialog(false)
  }

  const filterPrescriptions = () => {
    // First filter the prescriptions
    const filtered = prescriptions.filter(prescription => {
      // Search term filter
      const searchTermMatch = searchTerm === "" || 
        prescription.prescriptionNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prescription.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prescription.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prescription.medications.some(med => med.name.toLowerCase().includes(searchTerm.toLowerCase()))
      
      // Status filter
      const statusMatch = statusFilter === "all" || prescription.status === statusFilter
      
      // Priority filter
      const priorityMatch = priorityFilter === "all" || prescription.priority === priorityFilter
      
      // Date range filter
      let dateMatch = true
      if (dateRange?.from && dateRange?.to) {
        const prescriptionDate = parseISO(prescription.createdAt)
        dateMatch = isWithinInterval(prescriptionDate, {
          start: dateRange.from,
          end: dateRange.to
        })
      }
      
      return searchTermMatch && statusMatch && priorityMatch && dateMatch
    })
    
    // Then sort the filtered prescriptions
    return filtered.sort((a, b) => {
      if (sortOrder === "newest") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      } else if (sortOrder === "oldest") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      } else if (sortOrder === "priority") {
        const priorityOrder = { stat: 0, urgent: 1, normal: 2, undefined: 3 }
        const aPriority = a.priority || "normal"
        const bPriority = b.priority || "normal"
        return priorityOrder[aPriority as keyof typeof priorityOrder] - priorityOrder[bPriority as keyof typeof priorityOrder]
      } else if (sortOrder === "name") {
        return a.customerName.localeCompare(b.customerName)
      }
      return 0
    })
  }

  const filteredPrescriptions = filterPrescriptions()

  const handleEdit = (prescription: Prescription) => {
    setSelectedPrescription(prescription)
    setIsDialogOpen(true)
  }

  const handleAdd = () => {
    setSelectedPrescription(null)
    setIsDialogOpen(true)
  }
  
  // Touch gesture handlers
  const handleTouchStart = (e: React.TouchEvent, id: string) => {
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
    setSwipingPrescriptionId(id)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartX.current || !touchStartY.current || !swipingPrescriptionId) return
    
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

  const handleTouchEnd = (e: React.TouchEvent, prescription: Prescription) => {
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
        // Swipe left - quick action (e.g., mark as fulfilled)
        handleStatusChange(prescription, "FULFILLED")
      } else {
        // Swipe right - expand details
        toggleExpandPrescription(prescription.id)
      }
    }
    
    resetTouchState()
  }

  const resetTouchState = () => {
    touchStartX.current = null
    touchEndX.current = null
    touchStartY.current = null
    touchEndY.current = null
    setSwipingPrescriptionId(null)
    setSwipeOffset(0)
  }
  
  const handleStatusChange = (prescription: Prescription, newStatus: "PENDING" | "REVIEWED" | "APPROVED" | "REJECTED" | "FULFILLED") => {
    // In a real app, this would call an API endpoint
    const updatedPrescriptions = prescriptions.map(p => {
      if (p.id === prescription.id) {
        return { ...p, status: newStatus }
      }
      return p
    })
    setPrescriptions(updatedPrescriptions)
  }
  
  const toggleExpandPrescription = (id: string) => {
    setExpandedPrescriptionId(expandedPrescriptionId === id ? null : id)
  }
  
  const toggleSelectPrescription = (id: string, event: React.MouseEvent) => {
    event.stopPropagation()
    setSelectedPrescriptions(prev => {
      if (prev.includes(id)) {
        return prev.filter(prescriptionId => prescriptionId !== id)
      } else {
        return [...prev, id]
      }
    })
  }
  
  const toggleAllPrescriptions = () => {
    if (selectedPrescriptions.length === filteredPrescriptions.length) {
      setSelectedPrescriptions([])
    } else {
      setSelectedPrescriptions(filteredPrescriptions.map(p => p.id))
    }
  }
  
  const resetFilters = () => {
    setSearchTerm("")
    setStatusFilter("all")
    setPriorityFilter("all")
    setDateRange(undefined)
    setShowFilters(false)
  }
  
  const handleBatchStatusChange = async (status: "PENDING" | "REVIEWED" | "APPROVED" | "REJECTED" | "FULFILLED") => {
    // In a real app, this would call an API endpoint to update multiple prescriptions
    const updatedPrescriptions = prescriptions.map(prescription => {
      if (selectedPrescriptions.includes(prescription.id)) {
        return { ...prescription, status }
      }
      return prescription
    })
    setPrescriptions(updatedPrescriptions)
    setSelectedPrescriptions([])
  }
  
  const exportSelectedPrescriptions = () => {
    // In a real app, this would generate a PDF or CSV export
    const selectedData = prescriptions.filter(p => selectedPrescriptions.includes(p.id))
    console.log("Exporting prescriptions:", selectedData)
    // Mock export success
    alert(`Exported ${selectedData.length} prescriptions successfully!`)
  }
  
  const printSelectedPrescriptions = () => {
    // In a real app, this would open a print dialog with formatted prescriptions
    console.log("Printing prescriptions")
    window.print()
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="h-8 w-64 bg-gray-200 animate-pulse rounded"></div>
          <div className="h-10 w-40 bg-gray-200 animate-pulse rounded"></div>
        </div>
        
        <div className="flex flex-col space-y-4">
          <div className="flex items-center space-x-4">
            <div className="h-10 w-full bg-gray-200 animate-pulse rounded"></div>
            <div className="h-10 w-32 bg-gray-200 animate-pulse rounded"></div>
          </div>
        </div>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array(6).fill(0).map((_, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div className="h-6 w-32 bg-gray-200 animate-pulse rounded"></div>
                <div className="h-6 w-24 bg-gray-200 animate-pulse rounded"></div>
              </div>
              <div className="space-y-2">
                <div className="h-5 w-40 bg-gray-200 animate-pulse rounded"></div>
                <div className="h-4 w-32 bg-gray-200 animate-pulse rounded"></div>
              </div>
              <div className="space-y-1">
                <div className="h-4 w-24 bg-gray-200 animate-pulse rounded"></div>
                <div className="h-3 w-full bg-gray-200 animate-pulse rounded"></div>
                <div className="h-3 w-full bg-gray-200 animate-pulse rounded"></div>
              </div>
              <div className="pt-2 border-t">
                <div className="h-12 w-full bg-gray-200 animate-pulse rounded mt-2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Prescription Management</h1>
        <div className="flex items-center gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}>
                  {viewMode === "grid" ? (
                    <Grid className="h-4 w-4" />
                  ) : (
                    <List className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Toggle {viewMode === "grid" ? "List" : "Grid"} View</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={() => setShowKeyboardShortcuts(true)}>
                  <KeyboardIcon className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Keyboard Shortcuts</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <Button onClick={handleAdd} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            New Prescription
          </Button>
        </div>
      </div>
      
      {/* Analytics Dashboard */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Total Prescriptions */}
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-blue-600">Total Prescriptions</p>
                <h3 className="text-2xl font-bold">{prescriptions.length}</h3>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs">
              <span className="text-green-500 flex items-center">
                <ChevronUp className="h-3 w-3 mr-1" /> 12%
              </span>
              <span className="ml-1.5 text-gray-500">from last month</span>
            </div>
          </CardContent>
        </Card>
        
        {/* Pending Prescriptions */}
        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-yellow-600">Pending</p>
                <h3 className="text-2xl font-bold">{prescriptions.filter(p => p.status === 'PENDING').length}</h3>
              </div>
              <div className="h-12 w-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs">
              <span className="text-gray-500">Requires attention</span>
            </div>
          </CardContent>
        </Card>
        
        {/* Fulfilled Prescriptions */}
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-green-600">Fulfilled</p>
                <h3 className="text-2xl font-bold">{prescriptions.filter(p => p.status === 'FULFILLED').length}</h3>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs">
              <span className="text-green-500 flex items-center">
                <ChevronUp className="h-3 w-3 mr-1" /> 8%
              </span>
              <span className="ml-1.5 text-gray-500">completion rate</span>
            </div>
          </CardContent>
        </Card>
        
        {/* Rejected Prescriptions */}
        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-red-600">Rejected</p>
                <h3 className="text-2xl font-bold">{prescriptions.filter(p => p.status === 'REJECTED').length}</h3>
              </div>
              <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs">
              <span className="text-gray-500">Review required</span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="flex flex-col space-y-4">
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
        
        <div className="flex items-center space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search by prescription number, customer, or doctor..."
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="REVIEWED">Reviewed</SelectItem>
                    <SelectItem value="APPROVED">Approved</SelectItem>
                    <SelectItem value="REJECTED">Rejected</SelectItem>
                    <SelectItem value="FULFILLED">Fulfilled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="stat">STAT</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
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
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="oldest">Oldest First</SelectItem>
                    <SelectItem value="priority">Priority (High to Low)</SelectItem>
                    <SelectItem value="name">Customer Name (A-Z)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Date Range</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange?.from ? (
                        dateRange.to ? (
                          <>
                            {format(dateRange.from, "LLL dd, y")} -{" "}
                            {format(dateRange.to, "LLL dd, y")}
                          </>
                        ) : (
                          format(dateRange.from, "LLL dd, y")
                        )
                      ) : (
                        <span>Pick a date range</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      initialFocus
                      mode="range"
                      defaultMonth={dateRange?.from}
                      selected={dateRange}
                      onSelect={setDateRange}
                      numberOfMonths={2}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("")
                  setStatusFilter("all")
                  setPriorityFilter("all")
                  setDateRange(undefined)
                  setSortOrder("newest")
                  setActivePreset(null)
                }}
                className="flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Reset Filters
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
                  placeholder="e.g., Urgent Pending Prescriptions"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowSavePresetDialog(false)}>Cancel</Button>
              <Button onClick={saveCurrentFilterAsPreset} disabled={!presetName}>Save Preset</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {selectedPrescriptions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center justify-between p-3 bg-muted rounded-md"
          >
            <div className="flex items-center gap-2">
              <Checkbox
                checked={selectedPrescriptions.length === filteredPrescriptions.length}
                onCheckedChange={toggleAllPrescriptions}
                id="select-all"
              />
              <Label htmlFor="select-all">
                {selectedPrescriptions.length} prescription{selectedPrescriptions.length !== 1 ? "s" : ""} selected
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={printSelectedPrescriptions}
                className="flex items-center gap-1"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={exportSelectedPrescriptions}
                className="flex items-center gap-1"
              >
                <Download className="h-3.5 w-3.5" />
                Export
              </Button>
              <Select
                className="h-9 px-3 py-1 text-sm border rounded-md"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    handleBatchStatusChange(e.target.value as "PENDING" | "REVIEWED" | "APPROVED" | "REJECTED" | "FULFILLED")
                    e.target.value = ""
                  }
                }}
              >
                <SelectItem value="" disabled>Change Status</SelectItem>
                <SelectItem value="PENDING">Mark as Pending</SelectItem>
                <SelectItem value="REVIEWED">Mark as Reviewed</SelectItem>
                <SelectItem value="APPROVED">Mark as Approved</SelectItem>
                <SelectItem value="REJECTED">Mark as Rejected</SelectItem>
                <SelectItem value="FULFILLED">Mark as Fulfilled</SelectItem>
              </Select>
            </div>
          </motion.div>
        )}
      </div>

      {viewMode === "grid" ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPrescriptions.map((prescription, index) => {
            const StatusIcon = statusConfig[prescription.status].icon
            const isExpanded = expandedPrescriptionId === prescription.id
            const isSelected = selectedPrescriptions.includes(prescription.id)
            const priorityBadge = prescription.priority === "urgent" ? (
              <Badge className="bg-orange-500 text-white">Urgent</Badge>
            ) : prescription.priority === "stat" ? (
              <Badge className="bg-red-500 text-white">STAT</Badge>
            ) : null
            
            return (
              <motion.div
                key={prescription.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                layout
              >
                <Card
                  className={`cursor-pointer hover:shadow-lg hover:scale-[1.01] transition-all duration-300 ${isSelected ? 'ring-2 ring-primary' : ''} ${swipingPrescriptionId === prescription.id ? 'relative overflow-hidden' : ''}`}
                  onTouchStart={(e) => isMobile && handleTouchStart(e, prescription.id)}
                  onTouchMove={(e) => isMobile && handleTouchMove(e)}
                  onTouchEnd={(e) => isMobile && handleTouchEnd(e, prescription)}
                  style={swipingPrescriptionId === prescription.id ? { transform: `translateX(${swipeOffset}px)` } : undefined}
                >
                  {/* Swipe action indicators */}
                  {isMobile && (
                    <>
                      <div className="absolute inset-y-0 left-0 w-20 bg-green-500 flex items-center justify-center text-white text-sm font-medium z-10" style={{ opacity: swipeOffset > 0 ? Math.min(swipeOffset / 50, 1) : 0 }}>
                        <ChevronDown className="h-4 w-4 mr-1" />
                        Expand
                      </div>
                      <div className="absolute inset-y-0 right-0 w-20 bg-blue-500 flex items-center justify-center text-white text-sm font-medium z-10" style={{ opacity: swipeOffset < 0 ? Math.min(Math.abs(swipeOffset) / 50, 1) : 0 }}>
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Fulfill
                      </div>
                    </>
                  )}
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={(checked) => {
                            toggleSelectPrescription(prescription.id, { stopPropagation: () => {} } as React.MouseEvent)
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="mr-1"
                        />
                        <CardTitle className="text-lg" onClick={() => handleEdit(prescription)}>#{prescription.prescriptionNumber}</CardTitle>
                      </div>
                      <div className="flex items-center gap-2">
                        {priorityBadge}
                        <Badge className={`${statusConfig[prescription.status].color} text-white`}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {statusConfig[prescription.status].label}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3" onClick={() => toggleExpandPrescription(prescription.id)}>
                    <div>
                      <p className="font-medium">{prescription.customerName}</p>
                      <p className="text-sm text-gray-600">Dr. {prescription.doctorName}</p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-sm font-medium">Medications:</p>
                      {prescription.medications.slice(0, isExpanded ? prescription.medications.length : 2).map((med, idx) => (
                        <p key={idx} className="text-sm text-gray-600">
                          {med.name} - {med.dosage} {isExpanded && `(${med.quantity})`}
                          {isExpanded && med.instructions && (
                            <span className="block text-xs italic ml-2 mt-0.5">{med.instructions}</span>
                          )}
                        </p>
                      ))}
                      {!isExpanded && prescription.medications.length > 2 && (
                        <p className="text-sm text-gray-500">+{prescription.medications.length - 2} more</p>
                      )}
                    </div>

                    {isExpanded && prescription.notes && (
                      <div className="space-y-1">
                        <p className="text-sm font-medium">Notes:</p>
                        <p className="text-sm text-gray-600">{prescription.notes}</p>
                      </div>
                    )}

                    {isExpanded && prescription.insuranceProvider && (
                      <div className="space-y-1">
                        <p className="text-sm font-medium">Insurance:</p>
                        <p className="text-sm text-gray-600">{prescription.insuranceProvider} - {prescription.insuranceNumber}</p>
                      </div>
                    )}

                    <div className="pt-2 border-t text-sm text-gray-500">
                      {/* Timeline visualization */}
                      <div className="relative pt-4 pb-2">
                        <div className="absolute left-0 top-0 h-full w-0.5 bg-gray-200"></div>
                        <div className="relative pl-6">
                          <div className="mb-3">
                            <div className="absolute left-0 rounded-full bg-green-500 p-1">
                              <div className="h-2 w-2 rounded-full"></div>
                            </div>
                            <p className="text-xs">Created: {format(new Date(prescription.createdAt), "MMM d, yyyy h:mm a")}</p>
                          </div>
                          
                          {prescription.readyAt && (
                            <div className="mb-3">
                              <div className="absolute left-0 rounded-full bg-blue-500 p-1">
                                <div className="h-2 w-2 rounded-full"></div>
                              </div>
                              <p className="text-xs">Approved: {format(new Date(prescription.readyAt), "MMM d, yyyy h:mm a")}</p>
                            </div>
                          )}
                          
                          {prescription.dispensedAt && (
                            <div>
                              <div className="absolute left-0 rounded-full bg-green-600 p-1">
                                <div className="h-2 w-2 rounded-full"></div>
                              </div>
                              <p className="text-xs">Fulfilled: {format(new Date(prescription.dispensedAt), "MMM d, yyyy h:mm a")}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-0 flex justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleExpandPrescription(prescription.id)
                      }}
                      className="text-xs flex items-center gap-1"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-3 w-3" />
                          Show Less
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3 w-3" />
                          Show More
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            )
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredPrescriptions.map((prescription, index) => {
            const StatusIcon = statusConfig[prescription.status].icon
            const isExpanded = expandedPrescriptionId === prescription.id
            const isSelected = selectedPrescriptions.includes(prescription.id)
            const priorityBadge = prescription.priority === "urgent" ? (
              <Badge className="bg-orange-500 text-white">Urgent</Badge>
            ) : prescription.priority === "stat" ? (
              <Badge className="bg-red-500 text-white">STAT</Badge>
            ) : null
            
            return (
              <motion.div
                key={prescription.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                layout
              >
                <Card 
                  className={`cursor-pointer hover:shadow-md hover:translate-x-1 transition-all duration-300 ${isSelected ? 'ring-2 ring-primary' : ''} ${swipingPrescriptionId === prescription.id ? 'relative overflow-hidden' : ''}`}
                  onTouchStart={(e) => isMobile && handleTouchStart(e, prescription.id)}
                  onTouchMove={(e) => isMobile && handleTouchMove(e)}
                  onTouchEnd={(e) => isMobile && handleTouchEnd(e, prescription)}
                  style={swipingPrescriptionId === prescription.id ? { transform: `translateX(${swipeOffset}px)` } : undefined}
                >
                  {/* Swipe action indicators */}
                  {isMobile && (
                    <>
                      <div className="absolute inset-y-0 left-0 w-20 bg-green-500 flex items-center justify-center text-white text-sm font-medium" style={{ opacity: swipeOffset > 0 ? Math.min(swipeOffset / 50, 1) : 0 }}>
                        <ChevronDown className="h-4 w-4 mr-1" />
                        Expand
                      </div>
                      <div className="absolute inset-y-0 right-0 w-20 bg-blue-500 flex items-center justify-center text-white text-sm font-medium" style={{ opacity: swipeOffset < 0 ? Math.min(Math.abs(swipeOffset) / 50, 1) : 0 }}>
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Fulfill
                      </div>
                    </>
                  )}
                  <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) => {
                          toggleSelectPrescription(prescription.id, { stopPropagation: () => {} } as React.MouseEvent)
                        }}
                        className="mr-1"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">#{prescription.prescriptionNumber}</h3>
                          <Badge className={`${statusConfig[prescription.status].color} text-white`}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {statusConfig[prescription.status].label}
                          </Badge>
                          {priorityBadge}
                        </div>
                        <p className="text-sm text-gray-600">{prescription.customerName} • Dr. {prescription.doctorName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-gray-500">{format(new Date(prescription.createdAt), "MMM d, yyyy")}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleExpandPrescription(prescription.id)}
                        className="text-xs flex items-center gap-1"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="h-3 w-3" />
                            Hide Details
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3 w-3" />
                            Show Details
                          </>
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(prescription)}
                        className="text-xs"
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                  
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 border-t pt-3">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="font-medium text-sm mb-2">Medications</h4>
                              <div className="space-y-2">
                                {prescription.medications.map((med, idx) => (
                                  <div key={idx} className="p-2 bg-muted rounded-md">
                                    <p className="font-medium text-sm">{med.name} - {med.dosage}</p>
                                    <p className="text-xs">Quantity: {med.quantity}</p>
                                    {med.instructions && <p className="text-xs italic mt-1">{med.instructions}</p>}
                                  </div>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <h4 className="font-medium text-sm mb-2">Timeline</h4>
                              <div className="relative pl-6 pb-2">
                                {/* Status Progress Bar */}
                                <div className="mb-6">
                                  <div className="flex justify-between mb-1 text-xs text-gray-500">
                                    <span>Created</span>
                                    <span>Reviewed</span>
                                    <span>Approved</span>
                                    <span>Fulfilled</span>
                                  </div>
                                  <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <motion.div 
                                      className={`absolute top-0 left-0 h-full ${prescription.status === 'REJECTED' ? 'bg-red-500' : 'bg-green-500'}`}
                                      initial={{ width: '25%' }}
                                      animate={{ 
                                        width: prescription.status === 'PENDING' ? '25%' : 
                                               prescription.status === 'REVIEWED' ? '50%' : 
                                               prescription.status === 'APPROVED' ? '75%' : 
                                               prescription.status === 'FULFILLED' ? '100%' : '25%' 
                                      }}
                                      transition={{ duration: 0.5, ease: "easeInOut" }}
                                    />
                                    {/* Status Markers */}
                                    <div className="absolute top-1/2 left-0 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-white bg-green-500"></div>
                                    <div className={`absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-white ${prescription.status === 'PENDING' ? 'bg-gray-300' : 'bg-green-500'}`}></div>
                                    <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-white ${['PENDING', 'REVIEWED'].includes(prescription.status) ? 'bg-gray-300' : prescription.status === 'REJECTED' ? 'bg-red-500' : 'bg-green-500'}`}></div>
                                    <div className={`absolute top-1/2 left-3/4 -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-white ${prescription.status === 'FULFILLED' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                    <div className={`absolute top-1/2 right-0 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-white ${prescription.status === 'FULFILLED' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                                  </div>
                                </div>
                                
                                {/* Timeline */}
                                <div className="absolute left-0 top-20 h-[calc(100%-5rem)] w-0.5 bg-gray-200"></div>
                                <div className="mb-3 mt-4">
                                  <div className="absolute left-0 rounded-full bg-green-500 p-1">
                                    <div className="h-2 w-2 rounded-full"></div>
                                  </div>
                                  <p className="text-xs">Created: {format(new Date(prescription.createdAt), "MMM d, yyyy h:mm a")}</p>
                                </div>
                                
                                {prescription.readyAt && (
                                  <motion.div 
                                    className="mb-3"
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3 }}
                                  >
                                    <div className="absolute left-0 rounded-full bg-blue-500 p-1">
                                      <div className="h-2 w-2 rounded-full"></div>
                                    </div>
                                    <p className="text-xs">Approved: {format(new Date(prescription.readyAt), "MMM d, yyyy h:mm a")}</p>
                                  </motion.div>
                                )}
                                
                                {prescription.dispensedAt && (
                                  <motion.div
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3 }}
                                  >
                                    <div className="absolute left-0 rounded-full bg-green-600 p-1">
                                      <div className="h-2 w-2 rounded-full"></div>
                                    </div>
                                    <p className="text-xs">Fulfilled: {format(new Date(prescription.dispensedAt), "MMM d, yyyy h:mm a")}</p>
                                  </motion.div>
                                )}
                              </div>
                              
                              {(prescription.notes || prescription.insuranceProvider) && (
                                <div className="mt-4 space-y-2">
                                  {prescription.insuranceProvider && (
                                    <div>
                                      <h4 className="font-medium text-sm">Insurance</h4>
                                      <p className="text-xs">{prescription.insuranceProvider} - {prescription.insuranceNumber}</p>
                                    </div>
                                  )}
                                  
                                  {prescription.notes && (
                                    <div>
                                      <h4 className="font-medium text-sm">Notes</h4>
                                      <p className="text-xs">{prescription.notes}</p>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              </motion.div>
            )
          })}
        </div>
      )}

      {filteredPrescriptions.length === 0 && (
        <motion.div 
          className="text-center py-12 px-4"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="relative w-40 h-40 mx-auto mb-6">
            {/* Custom SVG illustration */}
            <svg className="w-full h-full" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="40" y="40" width="120" height="150" rx="8" fill="#E2E8F0" />
              <rect x="60" y="70" width="80" height="10" rx="2" fill="#CBD5E1" />
              <rect x="60" y="90" width="80" height="10" rx="2" fill="#CBD5E1" />
              <rect x="60" y="110" width="40" height="10" rx="2" fill="#CBD5E1" />
              <rect x="60" y="140" width="80" height="30" rx="4" fill="#CBD5E1" />
              <circle cx="150" cy="50" r="30" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
              <path d="M140 50L150 60L160 40" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="30" cy="150" r="20" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
              <path d="M25 150H35M30 145V155" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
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
              className="absolute bottom-10 left-10 w-4 h-4 rounded-full bg-green-100"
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
          <h3 className="text-xl font-medium text-gray-700 mb-2">No prescriptions found</h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">We couldn't find any prescriptions matching your search criteria. Try adjusting your filters or create a new prescription.</p>
          <Button 
            onClick={handleAdd} 
            className="flex items-center gap-2 mx-auto"
            variant="default"
          >
            <Plus className="h-4 w-4" />
            Create New Prescription
          </Button>
        </motion.div>
      )}

      <PrescriptionDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        prescription={selectedPrescription}
        onSave={fetchPrescriptions}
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
                  <kbd className="px-2 py-1 bg-muted rounded text-xs font-semibold">g</kbd>
                  <span>Toggle grid/list view</span>
                </div>
                <div className="flex items-center gap-2">
                  <kbd className="px-2 py-1 bg-muted rounded text-xs font-semibold">f</kbd>
                  <span>Toggle filters</span>
                </div>
                <div className="flex items-center gap-2">
                  <kbd className="px-2 py-1 bg-muted rounded text-xs font-semibold">Esc</kbd>
                  <span>Clear selection</span>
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
                  <span>New prescription</span>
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
                  <span>Refresh prescriptions</span>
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
  )
}
