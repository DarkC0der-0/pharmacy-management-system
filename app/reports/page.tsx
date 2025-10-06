"use client"

import { useState, useEffect, AwaitedReactNode, JSXElementConstructor, Key, ReactElement, ReactNode, ReactPortal } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { reportToCSV, downloadCSV } from "@/lib/export-utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"
import { Download, TrendingUp, DollarSign, Package, Users } from "lucide-react"
import { ComparisonMetric } from "@/components/reports/comparison-metric"
import { ReportData, isSalesReport, isInventoryReport, isPrescriptionReport, isCustomerReport, SalesReport, InventoryReport, PrescriptionReport, CustomerReport } from "@/types/reports";
import { SafeData, SafeDataDisplay } from "@/components/reports/safe-data-display"
import { safeNumber, safeNumberFormat, safeCurrency, safePercent, calculateChange, getChangeColor, safeArrayLength, safeNestedValue } from "@/lib/report-utils"

// Using imported types from reports.ts

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"]

// This function is now imported from report-utils

// Utility function to get growth indicator based on percentage change
const getGrowthIndicator = (change: number) => {
  if (change > 0) {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
        <polyline points="17 6 23 6 23 12"></polyline>
      </svg>
    )
  } else if (change < 0) {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500">
        <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
        <polyline points="17 18 23 18 23 12"></polyline>
      </svg>
    )
  } else {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500">
        <line x1="5" y1="12" x2="19" y2="12"></line>
      </svg>
    )
  }
}

export default function ReportsPage() {
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [comparisonData, setComparisonData] = useState<ReportData | null>(null)
  const [dateRange, setDateRange] = useState({ from: "", to: "" })
  const [comparisonDateRange, setComparisonDateRange] = useState({ from: "", to: "" })
  const [reportType, setReportType] = useState("sales")
  const [loading, setLoading] = useState(true)
  const [comparisonMode, setComparisonMode] = useState(false)
  const [dataFetched, setDataFetched] = useState(false)
  const { toast } = useToast()

  // Initialize loading state to false when component mounts
  useEffect(() => {
    setLoading(false)
  }, [])

  // Don't auto-fetch on initial load or type change
  // Let user explicitly click the Generate Report button

  const fetchReportData = async () => {
    console.log("fetchReportData called with:", { reportType, dateRange });
    
    if (!dateRange.from || !dateRange.to) {
      console.log("Missing date range, showing toast");
      toast({
        title: "Date range required",
        description: "Please select both start and end dates",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setDataFetched(false);
    console.log("Setting loading state:", { loading: true, dataFetched: false });

    try {
      // Calculate days between dates for the API
      const start = new Date(dateRange.from);
      const end = new Date(dateRange.to);
      const daysDiff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      console.log("Calculated days difference:", daysDiff);

      // Build API URL to match our new endpoint
      const apiUrl = `/api/reports/generate?type=${reportType}&days=${daysDiff}&fromDate=${dateRange.from}&toDate=${dateRange.to}`;
      console.log("Fetching from API URL:", apiUrl);
      
      const response = await fetch(apiUrl);
      console.log("API response status:", response.status, response.statusText);
      
      if (!response.ok) {
        throw new Error(`Error fetching report data: ${response.statusText}`);
      }
      
      // Get the raw data from the API
      const rawData = await response.json();
      console.log('Report data received:', rawData);
      
      // Validate and normalize the data before setting it
      if (!rawData || typeof rawData !== 'object') {
        throw new Error('Invalid report data received');
      }
      
      console.log("Report data type:", rawData.reportType);
      console.log("Report data structure:", Object.keys(rawData));
      
      // Set the report data and update state
      setReportData(rawData);
      setDataFetched(true);
      console.log("Updated state with report data, dataFetched=true");
      
    } catch (error) {
      console.error("Error fetching report data:", error);
      toast({
        title: "Error",
        description: "Failed to fetch report data. Please try again.",
        variant: "destructive",
      });
      // Set an empty report to prevent UI errors
      setReportData(null);
    } finally {
      setLoading(false);
      console.log("Finished loading, isLoading=false");
    }
  }

  const fetchComparisonData = async () => {
    if (!comparisonDateRange.from || !comparisonDateRange.to) {
      toast({
        title: "Missing dates",
        description: "Please select both from and to dates for comparison.",
        variant: "destructive",
      })
      return
    }
    
    try {
      setLoading(true);
      setDataFetched(true); // Set dataFetched to true as soon as we start fetching
      
      // Calculate days between comparison dates for the API
      const compStart = new Date(comparisonDateRange.from);
      const compEnd = new Date(comparisonDateRange.to);
      const compDaysDiff = Math.ceil((compEnd.getTime() - compStart.getTime()) / (1000 * 60 * 60 * 24));
      console.log("Calculated comparison days difference:", compDaysDiff);
      
      // Build API URL to match our new endpoint for comparison data
      const apiUrl = `/api/reports/generate?type=${reportType}&days=${compDaysDiff}&fromDate=${comparisonDateRange.from}&toDate=${comparisonDateRange.to}`;
      console.log("Fetching comparison data from API URL:", apiUrl);
      
      const response = await fetch(apiUrl)
      if (!response.ok) {
        throw new Error(`Error fetching comparison data: ${response.statusText}`)
      }
      
      // Get the raw comparison data
      const rawData = await response.json()
      
      // Validate the data before setting it
      if (!rawData || typeof rawData !== 'object') {
        throw new Error('Invalid comparison data received')
      }
      
      // Set the validated comparison data
      setComparisonData(rawData)
      
      // Show success message with formatted dates
      const formatDate = (dateStr: string | number | Date) => {
        try {
          return new Date(dateStr).toLocaleDateString()
        } catch (e) {
          return dateStr
        }
      }
      
      toast({
        title: "Comparison Data Loaded",
        description: `Comparing ${formatDate(dateRange.from)} - ${formatDate(dateRange.to)} with ${formatDate(comparisonDateRange.from)} - ${formatDate(comparisonDateRange.to)}`,
      })
    } catch (error) {
      console.error("Failed to fetch comparison data:", error)
      // Clear any existing comparison data on error
      setComparisonData(null)
      
      toast({
        title: "Error",
        description: "Failed to fetch comparison data. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false);
    }
  }

  const generateReport = async () => {
    console.log("generateReport called with:", { reportType, dateRange });
    
    if (!dateRange.from || !dateRange.to) {
      console.log("Missing date range, showing toast");
      toast({
        title: "Missing dates",
        description: "Please select both from and to dates for the report.",
        variant: "destructive",
      });
      return;
    }
    
    // First fetch the report data to display in the UI
    setLoading(true);
    console.log("Setting loading state to true");
    
    try {
      // Calculate days between dates for the API
      const start = new Date(dateRange.from);
      const end = new Date(dateRange.to);
      const daysDiff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      console.log("Calculated days difference:", daysDiff);
      
      // Build API URL to match our new endpoint
      const apiUrl = `/api/reports/generate?type=${reportType}&days=${daysDiff}&fromDate=${dateRange.from}&toDate=${dateRange.to}`;
      console.log("Fetching from API URL:", apiUrl);
      
      const response = await fetch(apiUrl);
      console.log("API response status:", response.status, response.statusText);
      
      if (!response.ok) {
        throw new Error(`Error fetching report data: ${response.statusText}`);
      }
      
      // Get the raw data from the API
      const rawData = await response.json();
      console.log('Report data received:', rawData);
      console.log("Report data type:", rawData.reportType);
      console.log("Report data structure:", Object.keys(rawData));
      
      // Set the validated report data
      setReportData(rawData);
      setDataFetched(true);
      console.log("Updated state with report data, dataFetched=true");
      
      // Then generate the downloadable report
      const downloadUrl = `/api/reports/generate?type=${reportType}&days=${daysDiff}&fromDate=${dateRange.from}&toDate=${dateRange.to}&download=true`;
      console.log("Downloading from API URL:", downloadUrl);
      
      const pdfResponse = await fetch(downloadUrl);
      console.log("Download API response status:", pdfResponse.status, pdfResponse.statusText);
      
      if (!pdfResponse.ok) {
        throw new Error(`Error generating downloadable report: ${pdfResponse.statusText}`);
      }
      
      const blob = await pdfResponse.blob();
      console.log("Received blob data for download", { size: blob.size, type: blob.type });
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${reportType}-report-${new Date().toISOString().split("T")[0]}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Success",
        description: "Report generated and data loaded successfully.",
      });
      console.log("Report download complete");
    } catch (error) {
      console.error("Error generating report:", error);
      toast({
        title: "Error",
        description: "Failed to generate report. Please try again.",
        variant: "destructive",
      });
      setReportData(null);
    } finally {
      setLoading(false);
      console.log("Finished report generation, loading=false");
    }
  }

  // Add null-safe versions of the type guards
  const isSalesReportSafe = (report: ReportData | null): report is SalesReport => {
    return report !== null && report.type === 'sales';
  }
  
  const isInventoryReportSafe = (report: ReportData | null): report is InventoryReport => {
    return report !== null && report.type === 'inventory';
  }
  
  const isPrescriptionReportSafe = (report: ReportData | null): report is PrescriptionReport => {
    return report !== null && report.type === 'prescriptions';
  }
  
  const isCustomerReportSafe = (report: ReportData | null): report is CustomerReport => {
    return report !== null && report.type === 'customers';
  }

  // Only show loading state when actively fetching data after user has requested a report
  if (loading && dataFetched) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <motion.h1 
            className="text-3xl font-bold"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            Reports & Analytics
          </motion.h1>
        </div>
        
        {/* Loading skeleton */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="h-[120px] rounded-lg bg-gray-100 animate-pulse"
            />
          ))}
        </div>
        
        <div className="grid gap-6 md:grid-cols-2">
          {[...Array(2)].map((_, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="h-[350px] rounded-lg bg-gray-100 animate-pulse"
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <motion.div 
        className="flex justify-between items-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.h1 
          className="text-3xl font-bold"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          Reports & Analytics
        </motion.h1>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Button 
            onClick={generateReport} 
            disabled={loading} 
            className="flex items-center gap-2 relative overflow-hidden group"
          >
            <motion.div
              className="absolute inset-0 bg-primary/10 w-0 group-hover:w-full transition-all duration-300"
              initial={{ width: 0 }}
              whileHover={{ width: '100%' }}
            />
            <motion.div 
              className="relative z-10 flex items-center gap-2"
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.95 }}
            >
              <Download className="h-4 w-4" />
              Generate Report
            </motion.div>
          </Button>
        </motion.div>
      </motion.div>

      {/* Report Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card className="border-2 border-primary/10 hover:border-primary/20 transition-all duration-300 shadow-sm hover:shadow">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-white">
            <CardTitle className="flex items-center gap-2">
              <motion.div
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 1, delay: 1.2 }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 0 1-9 9m9-9a9 9 0 0 0-9-9m9 9H3m9 9a9 9 0 0 1-9-9m9 9c-2.3 0-4.3-4.1-5-9m5 9c2.3 0 4.3-4.1 5-9m0-9a9 9 0 0 0-9 9m9-9c2.3 0 4.3 4.1 5 9m-5-9c-2.3 0-4.3 4.1-5 9"/>
                </svg>
              </motion.div>
              Report Configuration
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-4 pt-4">
            {/* Main controls */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
              >
                <Label htmlFor="reportType" className="text-sm font-medium mb-1.5 block">Report Type</Label>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger className="w-full border-gray-300 focus:ring-primary focus:border-primary">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sales">Sales Report</SelectItem>
                    <SelectItem value="inventory">Inventory Report</SelectItem>
                    <SelectItem value="prescriptions">Prescription Report</SelectItem>
                    <SelectItem value="customers">Customer Report</SelectItem>
                  </SelectContent>
                </Select>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.4 }}
              >
                <Label htmlFor="from" className="text-sm font-medium mb-1.5 block">From Date</Label>
                <Input
                  id="from"
                  type="date"
                  value={dateRange.from}
                  onChange={(e) => setDateRange((prev) => ({ ...prev, from: e.target.value }))}
                  className="border-gray-300 focus:ring-primary focus:border-primary"
                />
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.5 }}
              >
                <Label htmlFor="to" className="text-sm font-medium mb-1.5 block">To Date</Label>
                <Input
                  id="to"
                  type="date"
                  value={dateRange.to}
                  onChange={(e) => setDateRange((prev) => ({ ...prev, to: e.target.value }))}
                  className="border-gray-300 focus:ring-primary focus:border-primary"
                />
              </motion.div>
              
              <motion.div 
                className="flex items-end"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.6 }}
              >
                <motion.div className="w-full"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button 
                    onClick={fetchReportData} 
                    className="w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary"
                  >
                    <motion.span
                      initial={{ opacity: 1 }}
                      whileTap={{ opacity: 0.7 }}
                      className="flex items-center justify-center gap-2"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 12a9 9 0 0 1-9 9m9-9a9 9 0 0 0-9-9m9 9H3"/>
                      </svg>
                      Generate Report
                    </motion.span>
                  </Button>
                </motion.div>
              </motion.div>
            </div>
            
            {/* Comparison mode toggle */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.7 }}
              className="flex items-center justify-between border-t pt-4"
            >
              <div className="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3v18h18"/>
                  <path d="m19 9-5 5-4-4-3 3"/>
                </svg>
                <Label className="font-medium">Enable Comparison Mode</Label>
              </div>
              <div className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 bg-primary/20 hover:bg-primary/30 cursor-pointer"
                onClick={() => {
                  // Toggle comparison mode
                  const newMode = !comparisonMode;
                  setComparisonMode(newMode);
                  
                  // If turning off comparison mode, clear comparison data
                  if (!newMode) {
                    setComparisonData(null);
                  }
                }}
              >
                <span className={`${comparisonMode ? "translate-x-6 bg-primary" : "translate-x-1 bg-gray-400"} inline-block h-4 w-4 rounded-full transition-transform will-change-transform`} />
              </div>
            </motion.div>
            
            {/* Comparison date range */}
            {comparisonMode && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t pt-4"
              >
                <div>
                  <Label htmlFor="comparisonFrom" className="text-sm font-medium mb-1.5 block text-primary">Comparison From Date</Label>
                  <Input
                    id="comparisonFrom"
                    type="date"
                    value={comparisonDateRange.from}
                    onChange={(e) => setComparisonDateRange((prev) => ({ ...prev, from: e.target.value }))}
                    className="border-primary/30 focus:ring-primary focus:border-primary"
                  />
                </div>
                
                <div>
                  <Label htmlFor="comparisonTo" className="text-sm font-medium mb-1.5 block text-primary">Comparison To Date</Label>
                  <Input
                    id="comparisonTo"
                    type="date"
                    value={comparisonDateRange.to}
                    onChange={(e) => setComparisonDateRange((prev) => ({ ...prev, to: e.target.value }))}
                    className="border-primary/30 focus:ring-primary focus:border-primary"
                  />
                </div>
                
                <div className="flex items-end">
                  <Button 
                    onClick={fetchComparisonData} 
                    className="w-full bg-primary/20 hover:bg-primary/30 text-primary hover:text-primary/80"
                    disabled={!comparisonDateRange.from || !comparisonDateRange.to}
                  >
                    <span className="flex items-center justify-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 3v18h18"/>
                        <path d="m19 9-5 5-4-4-3 3"/>
                      </svg>
                      Fetch Comparison Data
                    </span>
                  </Button>
                </div>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Comparison Banner - Only shown when comparison mode is active and comparison data exists */}
      {comparisonMode && comparisonData && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.5 }}
          className="mb-4"
        >
          <Card className="border-2 border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500">
                  <path d="M3 3v18h18"/>
                  <path d="m19 9-5 5-4-4-3 3"/>
                </svg>
                Comparison Mode Active
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground mb-2">
                Comparing data from {dateRange.from} to {dateRange.to} with {comparisonDateRange.from} to {comparisonDateRange.to}
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* Comparison metrics will be added here based on report type */}
                {isSalesReportSafe(reportData) && comparisonData && isSalesReportSafe(comparisonData) && (
                  <>
                    <ComparisonMetric 
                      title="Total Sales" 
                      current={reportData.totalSales || 0} 
                      previous={comparisonData.totalSales || 0} 
                      format="currency" 
                    />
                    <ComparisonMetric 
                      title="Growth" 
                      current={reportData.salesGrowth || 0} 
                      previous={comparisonData.salesGrowth || 0} 
                      format="percent" 
                    />
                    <ComparisonMetric 
                      title="Average Sale" 
                      current={(reportData.totalSales || 0) / (safeArrayLength(reportData.salesData || []) || 1)} 
                      previous={(comparisonData.totalSales || 0) / (safeArrayLength(comparisonData.salesData || []) || 1)} 
                      format="currency" 
                    />
                  </>
                )}
                {isInventoryReportSafe(reportData) && comparisonData && isInventoryReportSafe(comparisonData) && (
                  <>
                    <ComparisonMetric 
                      title="Inventory Value" 
                      current={safeNumber(reportData.inventoryValue)} 
                      previous={safeNumber(comparisonData.inventoryValue)} 
                      format="currency" 
                    />
                    <ComparisonMetric 
                      title="Turnover Rate" 
                      current={safeNumber(reportData.turnoverRate)} 
                      previous={safeNumber(comparisonData.turnoverRate)} 
                      format="decimal" 
                    />
                    <ComparisonMetric 
                      title="Low Stock Items" 
                      current={safeArrayLength(Array.isArray(reportData.lowStockItems) ? reportData.lowStockItems : [])} 
                      previous={safeArrayLength(Array.isArray(comparisonData.lowStockItems) ? comparisonData.lowStockItems : [])} 
                      format="number" 
                      invertColors={true}
                    />
                    <ComparisonMetric 
                      title="Expiring Soon" 
                      current={safeArrayLength(Array.isArray(reportData.expiringItems) ? reportData.expiringItems : [])} 
                      previous={safeArrayLength(Array.isArray(comparisonData.expiringItems) ? comparisonData.expiringItems : [])} 
                      format="number" 
                      invertColors={true}
                    />
                  </>
                )}
                {isPrescriptionReportSafe(reportData) && comparisonData && isPrescriptionReportSafe(comparisonData) && (
                  <>
                    <ComparisonMetric 
                      title="Total Prescriptions" 
                      current={safeNumber(reportData.totalPrescriptions)} 
                      previous={safeNumber(comparisonData.totalPrescriptions)} 
                      format="number" 
                    />
                    <ComparisonMetric 
                      title="Refills" 
                      current={safeNumber(reportData.totalRefills)} 
                      previous={safeNumber(comparisonData.totalRefills)} 
                      format="number" 
                    />
                    <ComparisonMetric 
                      title="New Prescriptions" 
                      current={safeNumber(reportData.totalNewPrescriptions)} 
                      previous={safeNumber(comparisonData.totalNewPrescriptions)} 
                      format="number" 
                    />
                    <ComparisonMetric 
                      title="Refill Rate" 
                      current={(safeNumber(reportData.totalRefills) / safeNumber(reportData.totalPrescriptions)) * 100} 
                      previous={(safeNumber(comparisonData.totalRefills) / safeNumber(comparisonData.totalPrescriptions)) * 100} 
                      format="percent" 
                    />
                  </>
                )}
                {isCustomerReportSafe(reportData) && comparisonData && isCustomerReportSafe(comparisonData) && (
                  <>
                    <ComparisonMetric 
                      title="Total Customers" 
                      current={safeNestedValue(reportData, "totalCustomers", 0)} 
                      previous={safeNestedValue(comparisonData, "totalCustomers", 0)} 
                      format="number" 
                    />
                    <ComparisonMetric 
                      title="Returning Customers" 
                      current={safeNestedValue(reportData, "totalReturningCustomers", 0)} 
                      previous={safeNestedValue(comparisonData, "totalReturningCustomers", 0)} 
                      format="number" 
                    />
                    <ComparisonMetric 
                      title="Retention Rate" 
                      current={safeNestedValue(reportData, "retentionRate", 0)} 
                      previous={safeNestedValue(comparisonData, "retentionRate", 0)} 
                      format="percent" 
                    />
                    <ComparisonMetric 
                      title="Total Visits" 
                      current={safeNestedValue(reportData, "totalVisits", 0)} 
                      previous={safeNestedValue(comparisonData, "totalVisits", 0)} 
                      format="number" 
                    />
                  </>
                )}
              </div>

      </CardContent>
    </Card>
  </motion.div>
)}

      {/* Initial state - show when no data has been fetched yet */}
      {!dataFetched && !loading && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="mb-4 rounded-full bg-primary/10 p-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect>
              <line x1="3" x2="21" y1="9" y2="9"></line>
              <line x1="9" x2="9" y1="21" y2="9"></line>
            </svg>
          </div>
          <h3 className="mb-2 text-xl font-semibold">No Report Data</h3>
          <p className="mb-6 text-muted-foreground max-w-md">
            Select your report parameters and click "Generate Report" to view your data and analytics.
          </p>
        </div>
      )}
      {/* Key Metrics - Only show when data is fetched */}
      {dataFetched && reportData && (
        <div className="grid gap-4 md:grid-cols-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
          >
            <Card className="border-l-4 border-l-blue-500 hover:shadow-md transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {isSalesReportSafe(reportData) && "Total Sales"}
                {isInventoryReportSafe(reportData) && "Inventory Value"}
                {isPrescriptionReportSafe(reportData) && "Total Prescriptions"}
                {isCustomerReportSafe(reportData) && "Total Customers"}
              </CardTitle>
              <motion.div
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: 0, delay: 0.5 }}
              >
                <DollarSign className="h-4 w-4 text-blue-500" />
              </motion.div>
            </CardHeader>
            <CardContent>
              <motion.div 
                className="text-2xl font-bold"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                {isSalesReportSafe(reportData) && <SafeData data={reportData} path="totalSales" format="currency" fallback="$0" />}
                {isInventoryReportSafe(reportData) && <SafeData data={reportData} path="inventoryValue" format="currency" fallback="$0" />}
                {isPrescriptionReportSafe(reportData) && <SafeData data={reportData} path="totalPrescriptions" format="number" fallback="0" />}
                {isCustomerReportSafe(reportData) && <SafeData data={reportData} path="totalCustomers" format="number" fallback="0" />}
              </motion.div>
              <motion.p 
                className="text-xs text-muted-foreground flex items-center gap-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                  <polyline points="17 6 23 6 23 12"></polyline>
                </svg>
                {isSalesReportSafe(reportData) && `+${reportData.growth || 0}% from last month`}
                {isInventoryReportSafe(reportData) && `${reportData.lowStockItems || 0} items low in stock`}
                {isPrescriptionReportSafe(reportData) && `+${reportData.newPrescriptions || 0} new this month`}
                {isCustomerReportSafe(reportData) && `${reportData.totalNewCustomers || 0} new this month`}
              </motion.p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Second Metric Card - Dynamic based on report type */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.2 }}
          whileHover={{ y: -5, transition: { duration: 0.2 } }}
        >
          <Card className="border-l-4 border-l-green-500 hover:shadow-md transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {isSalesReportSafe(reportData) && "Total Profit"}
                {isInventoryReportSafe(reportData) && "Inventory Turnover"}
                {isPrescriptionReportSafe(reportData) && "Total Refills"}
                {isCustomerReportSafe(reportData) && "Returning Customers"}
              </CardTitle>
              <motion.div
                initial={{ scale: 1, rotate: 0 }}
                animate={{ scale: [1, 1.2, 1], rotate: [0, 10, 0] }}
                transition={{ duration: 1.5, repeat: 0, delay: 0.7 }}
              >
                <TrendingUp className="h-4 w-4 text-green-500" />
              </motion.div>
            </CardHeader>
            <CardContent>
              <motion.div 
                className="text-2xl font-bold"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
              >
                {isSalesReportSafe(reportData) && <SafeData data={reportData} path="totalProfit" format="currency" fallback="$0" />}
                {isInventoryReportSafe(reportData) && <SafeData data={reportData} path="stockGrowth" format="decimal" decimals={1} fallback="0" />}
                {isPrescriptionReportSafe(reportData) && <SafeData data={reportData} path="totalRefills" format="number" fallback="0" />}
                {isCustomerReportSafe(reportData) && <SafeData data={reportData} path="totalReturningCustomers" format="number" fallback="0" />}
              </motion.div>
              <motion.p 
                className="text-xs text-muted-foreground flex items-center gap-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                  <polyline points="17 6 23 6 23 12"></polyline>
                </svg>
                {isSalesReportSafe(reportData) && `+${reportData.growth || 0}% from last month`}
                {isInventoryReportSafe(reportData) && `Times per year`}
                {isPrescriptionReportSafe(reportData) && `${((reportData.refills || 0) / (reportData.totalPrescriptions || 1) * 100).toFixed(1)}% refill rate`}
                {isCustomerReportSafe(reportData) && `${reportData.retentionRate || 0}% retention rate`}
              </motion.p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Third Metric Card - Dynamic based on report type */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.3 }}
          whileHover={{ y: -5, transition: { duration: 0.2 } }}
        >
          <Card className="border-l-4 border-l-purple-500 hover:shadow-md transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {isSalesReportSafe(reportData) && "Average Order Value"}
                {isInventoryReportSafe(reportData) && "Expiring Items"}
                {isPrescriptionReportSafe(reportData) && "New Prescriptions"}
                {isCustomerReportSafe(reportData) && "Total Visits"}
              </CardTitle>
              <motion.div
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: 0, delay: 0.9 }}
              >
                <Package className="h-4 w-4 text-purple-500" />
              </motion.div>
            </CardHeader>
            <CardContent>
              <motion.div 
                className="text-2xl font-bold"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                {isSalesReportSafe(reportData) && (
                  <SafeDataDisplay 
                    value={safeNumber(reportData.totalSales) / Math.max(1, safeArrayLength(reportData.salesData || []))} 
                    format="currency" 
                    decimals={2}
                    fallback="$0"
                  />
                )}
                {isInventoryReportSafe(reportData) && (
                  <SafeDataDisplay 
                    value={safeArrayLength(reportData.expiringItems)} 
                    format="number" 
                    fallback="0"
                  />
                )}
                {isPrescriptionReportSafe(reportData) && (
                  <SafeDataDisplay 
                    value={safeNumber(reportData.newPrescriptions || 0)} 
                    format="number"
                    fallback="0"
                  />
                )}
                {isCustomerReportSafe(reportData) && (
                  <SafeDataDisplay 
                    value={safeNumber(reportData.totalVisits || 0)} 
                    format="number"
                    fallback="0"
                  />
                )}
              </motion.div>
              <motion.p 
                className="text-xs text-muted-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
              >
                {isSalesReportSafe(reportData) && "Per transaction"}
                {isInventoryReportSafe(reportData) && "Items expiring soon"}
                {isPrescriptionReportSafe(reportData) && "First-time prescriptions"}
                {isCustomerReportSafe(reportData) && "Customer interactions"}
              </motion.p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Fourth Metric Card - Dynamic based on report type */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.4 }}
          whileHover={{ y: -5, transition: { duration: 0.2 } }}
        >
          <Card className="border-l-4 border-l-amber-500 hover:shadow-md transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {isSalesReportSafe(reportData) && "Top Product Revenue"}
                {isInventoryReportSafe(reportData) && "Top Product Value"}
                {isPrescriptionReportSafe(reportData) && "Top Medication"}
                {isCustomerReportSafe(reportData) && "Top Customer Spend"}
              </CardTitle>
              <motion.div
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: 0, delay: 1.1 }}
              >
                <Users className="h-4 w-4 text-amber-500" />
              </motion.div>
            </CardHeader>
            <CardContent>
              <motion.div 
                className="text-2xl font-bold"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
              >
                {isSalesReportSafe(reportData) && (
                  <SafeData 
                    data={safeNestedValue(reportData, 'topProducts.0.name', 'No products available')} 
                    fallback="No products available" 
                  />
                )}
                {isInventoryReportSafe(reportData) && (
                  <SafeData 
                    data={safeNestedValue(reportData, 'topProducts.0.name', 'No products available')} 
                    fallback="No products available" 
                  />
                )}
                {isPrescriptionReportSafe(reportData) && (
                  <SafeData 
                    data={safeNestedValue(reportData, 'topPrescribedMeds.0.name', 'No medications available')} 
                    fallback="No medications available" 
                  />
                )}
                {isCustomerReportSafe(reportData) && (
                  <SafeData 
                    data={
                      safeArrayLength(reportData.topCustomersBySpend) > 0 
                        ? safeNestedValue(
                            reportData.topCustomersBySpend || [], 
                            '0.name',
                            'No customer data'
                          )
                        : undefined
                    } 
                    fallback="No customer data available" 
                  />
                )}
              </motion.div>
              <motion.p 
                className="text-xs text-muted-foreground flex items-center gap-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                  <polyline points="17 6 23 6 23 12"></polyline>
                </svg>
                {isSalesReportSafe(reportData) && (
                  <SafeDataDisplay 
                    value={safeNestedValue(reportData, "topProducts[0].revenue", 0)} 
                    format="currency"
                    fallback="$0"
                  />
                )}
                {isInventoryReportSafe(reportData) && (
                  <SafeDataDisplay 
                    value={safeNestedValue(reportData, "topProducts[0].value", 0)} 
                    format="currency"
                    fallback="$0"
                  />
                )}
                {isPrescriptionReportSafe(reportData) && (
                  <SafeDataDisplay 
                    value={safeNestedValue(reportData, "topPrescribedMeds[0].count", 0)} 
                    format="number"
                    fallback="0"
                  />
                )}
                {isCustomerReportSafe(reportData) && (
                  <>
                    <SafeDataDisplay 
                      value={
                        safeArrayLength(reportData.topCustomersBySpend) > 0 
                          ? safeNestedValue(
                              reportData.topCustomersBySpend || [], 
                              '0.totalSpend',
                              0
                            ) 
                          : 0
                      } 
                      format="currency"
                      fallback="$0"
                    />
                    {' total spend'}
                  </>
                )}
              </motion.p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
      )}

      {/* Charts - Only show when data is fetched */}
      {dataFetched && reportData && (
        <div className="grid gap-6 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          whileHover={{ y: -5, transition: { duration: 0.2 } }}
        >
          <Card className="overflow-hidden border-2 border-primary/5 hover:border-primary/20 transition-all duration-300 shadow-sm hover:shadow">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-white">
              <CardTitle className="flex items-center gap-2">
                <motion.div
                  initial={{ rotate: 0 }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, delay: 1.5 }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                    <polyline points="17 6 23 6 23 12"></polyline>
                  </svg>
                </motion.div>
                {isSalesReportSafe(reportData) && "Sales Trend"}
                {isInventoryReportSafe(reportData) && "Inventory Trend"}
                {isPrescriptionReportSafe(reportData) && "Prescription Trend"}
                {isCustomerReportSafe(reportData) && "Customer Trend"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.5 }}
              >
                {isSalesReportSafe(reportData) && safeArrayLength(reportData.salesData || []) > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={reportData.salesData || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="sales" stroke="#8884d8" strokeWidth={2} />
                      <Line type="monotone" dataKey="profit" stroke="#82ca9d" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : isSalesReportSafe(reportData) && (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No sales data available for the selected period
                  </div>
                )}
                {isInventoryReportSafe(reportData) && safeArrayLength(reportData.inventoryData || []) > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={reportData.inventoryData || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="inStock" name="In Stock" stroke="#8884d8" strokeWidth={2} />
                      <Line type="monotone" dataKey="lowStock" name="Low Stock" stroke="#ff8042" strokeWidth={2} />
                      <Line type="monotone" dataKey="value" name="Value" stroke="#82ca9d" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : isInventoryReportSafe(reportData) && (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No inventory data available for the selected period
                  </div>
                )}
                {isPrescriptionReportSafe(reportData) && safeArrayLength(reportData.prescriptionData || []) > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={reportData.prescriptionData || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="count" name="Total" stroke="#8884d8" strokeWidth={2} />
                      <Line type="monotone" dataKey="refills" name="Refills" stroke="#82ca9d" strokeWidth={2} />
                      <Line type="monotone" dataKey="newPrescriptions" name="New" stroke="#ff8042" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : isPrescriptionReportSafe(reportData) && (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No prescription data available for the selected period
                  </div>
                )}
                {isCustomerReportSafe(reportData) && safeArrayLength(reportData.customerData || []) > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={reportData.customerData || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="totalVisits" name="Visits" stroke="#8884d8" strokeWidth={2} />
                      <Line type="monotone" dataKey="newCustomers" name="New" stroke="#82ca9d" strokeWidth={2} />
                      <Line type="monotone" dataKey="returningCustomers" name="Returning" stroke="#ff8042" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : isCustomerReportSafe(reportData) && (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No customer data available for the selected period
                  </div>
                )}
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          whileHover={{ y: -5, transition: { duration: 0.2 } }}
        >
          <Card className="overflow-hidden border-2 border-primary/5 hover:border-primary/20 transition-all duration-300 shadow-sm hover:shadow">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-white">
              <CardTitle className="flex items-center gap-2">
                <motion.div
                  initial={{ rotate: 0 }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, delay: 1.7 }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="10" width="4" height="10"></rect>
                    <rect x="10" y="4" width="4" height="16"></rect>
                    <rect x="18" y="8" width="4" height="12"></rect>
                  </svg>
                </motion.div>
                {isSalesReportSafe(reportData) && "Top Products"}
                {isInventoryReportSafe(reportData) && "Top Products by Value"}
                {isPrescriptionReportSafe(reportData) && "Top Medications"}
                {isCustomerReportSafe(reportData) && "Customer Demographics"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.5 }}
              >
                {isSalesReportSafe(reportData) && safeArrayLength(reportData.topProducts || []) > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={reportData.topProducts || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="revenue" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : isSalesReportSafe(reportData) && (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No product data available
                  </div>
                )}
                {isInventoryReportSafe(reportData) && safeArrayLength(reportData.topProducts || []) > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={reportData.topProducts || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : isInventoryReportSafe(reportData) && (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No product data available
                  </div>
                )}
                {isPrescriptionReportSafe(reportData) && safeArrayLength(reportData.topPrescribedMeds || []) > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={reportData.topPrescribedMeds || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : isPrescriptionReportSafe(reportData) && (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No medication data available
                  </div>
                )}
                {isCustomerReportSafe(reportData) && safeArrayLength(reportData.demographics?.age || []) > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={reportData.demographics?.age || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="group" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="percentage" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : isCustomerReportSafe(reportData) && (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No demographic data available
                  </div>
                )}
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
      )}

      {/* Detailed View Section - Only show when data is fetched */}
      {dataFetched && reportData && (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.5 }}
        className="mt-8"
      >
        <Card className="overflow-hidden border-2 border-primary/5 hover:border-primary/20 transition-all duration-300 shadow-sm hover:shadow">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-white">
            <CardTitle className="flex items-center gap-2">
              <motion.div
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 1, delay: 1.9 }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
              </motion.div>
              {isSalesReportSafe(reportData) && "Detailed Sales Analysis"}
              {isInventoryReportSafe(reportData) && "Detailed Inventory Analysis"}
              {isPrescriptionReportSafe(reportData) && "Detailed Prescription Analysis"}
              {isCustomerReportSafe(reportData) && "Detailed Customer Analysis"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {isSalesReportSafe(reportData) && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Sales Performance</h3>
                  <p className="text-muted-foreground mb-4">
                    Total sales for the selected period reached ${reportData.totalSales?.toLocaleString() || '0'} with a profit margin of 
                    {reportData.profitMargin ? (reportData.profitMargin * 100).toFixed(1) : '0'}%.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg bg-slate-50">
                      <h4 className="font-medium mb-2">Top Selling Categories</h4>
                      <ul className="space-y-2">
                        {Array.isArray(reportData.categories) && reportData.categories.length > 0 ? reportData.categories.map((category, i) => (
                          <li key={i} className="flex justify-between">
                            <span>{category.name}</span>
                            <span className="font-medium">${category.revenue?.toLocaleString()}</span>
                          </li>
                        )) : (
                          <li className="text-muted-foreground text-center">No category data available</li>
                        )}
                      </ul>
                    </div>
                    <div className="p-4 border rounded-lg bg-slate-50">
                      <h4 className="font-medium mb-2">Sales Growth</h4>
                      <div className="flex items-center">
                        <span className="text-2xl font-bold">
                          {reportData.salesGrowth ? reportData.salesGrowth.toFixed(1) : '0'}%
                        </span>
                        {reportData.salesGrowth && reportData.salesGrowth > 0 ? (
                          <svg className="w-5 h-5 text-green-500 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5 text-red-500 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                          </svg>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        Compared to previous period
                      </p>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Sales Recommendations</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Focus on promoting top-selling products to maximize revenue</li>
                    <li>Consider special promotions for slower-moving inventory</li>
                    <li>Analyze peak sales periods to optimize staffing</li>
                    <li>Review pricing strategy for products with lower profit margins</li>
                  </ul>
                </div>
              </div>
            )}

            {isInventoryReportSafe(reportData) && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Inventory Status</h3>
                  <p className="text-muted-foreground mb-4">
                    Current inventory value is ${reportData.inventoryValue?.toLocaleString() || '0'} with 
                    {reportData.lowStockItems || 0} items running low on stock.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg bg-slate-50">
                      <h4 className="font-medium mb-2">Inventory Distribution</h4>
                      <ul className="space-y-2">
                        {Array.isArray(reportData.categories) && reportData.categories.length > 0 ? reportData.categories.map((category, i) => (
                          <li key={i} className="flex justify-between">
                            <span>{category.name}</span>
                            <span className="font-medium">{category.count} items</span>
                          </li>
                        )) : (
                          <li className="text-muted-foreground text-center">No category data available</li>
                        )}
                      </ul>
                    </div>
                    <div className="p-4 border rounded-lg bg-slate-50">
                      <h4 className="font-medium mb-2">Expiring Soon</h4>
                      <ul className="space-y-2">
                        {reportData.expiringItems?.map((item, i) => (
                          <li key={i} className="flex justify-between">
                            <span>{item.name}</span>
                            <span className="font-medium text-amber-600">{item.daysLeft} days</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Inventory Recommendations</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Reorder items that are below minimum stock levels</li>
                    <li>Consider discounting products approaching expiration date</li>
                    <li>Review slow-moving inventory for potential clearance</li>
                    <li>Optimize storage based on product turnover rates</li>
                  </ul>
                </div>
              </div>
            )}

            {isPrescriptionReportSafe(reportData) && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Prescription Analytics</h3>
                  <p className="text-muted-foreground mb-4">
                    Processed {reportData.totalPrescriptions || 0} prescriptions with 
                    {reportData.totalNewPrescriptions || 0} new prescriptions and {reportData.totalRefills || 0} refills.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg bg-slate-50">
                      <h4 className="font-medium mb-2">Prescribing Doctors</h4>
                      <ul className="space-y-2">
                        {Array.isArray(reportData.topDoctors) && reportData.topDoctors.length > 0 ? reportData.topDoctors.map((doctor: any, i: number) => (
                          <li key={i} className="flex justify-between">
                            <span>{doctor.name}</span>
                            <span className="font-medium">{doctor.count} prescriptions</span>
                          </li>
                        )) : (
                          <li className="text-muted-foreground text-center">No doctor data available</li>
                        )}
                      </ul>
                    </div>
                    <div className="p-4 border rounded-lg bg-slate-50">
                      <h4 className="font-medium mb-2">Insurance Breakdown</h4>
                      <ul className="space-y-2">
                        {Array.isArray(reportData.insuranceBreakdown) && reportData.insuranceBreakdown.length > 0 ? reportData.insuranceBreakdown.map((insurance: any, i: number) => (
                          <li key={i} className="flex justify-between">
                            <span>{insurance.name}</span>
                            <span className="font-medium">{insurance.percentage}%</span>
                          </li>
                        )) : (
                          <li className="text-muted-foreground text-center">No insurance data available</li>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Prescription Recommendations</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Follow up with patients due for refills</li>
                    <li>Monitor controlled substance prescriptions for compliance</li>
                    <li>Analyze prescription patterns for inventory planning</li>
                    <li>Review insurance claim rejection rates</li>
                  </ul>
                </div>
              </div>
            )}

            {isCustomerReportSafe(reportData) && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Customer Insights</h3>
                  <p className="text-muted-foreground mb-4">
                    Served {reportData.totalCustomers?.toLocaleString() || 0} customers with {' '}
                    {reportData.totalNewCustomers?.toLocaleString() || 0} new customers and a retention rate of {' '}
                    {reportData.retentionRate?.toFixed(1) || '0'}%.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg bg-slate-50">
                      <h4 className="font-medium mb-2">Customer Demographics</h4>
                      <ul className="space-y-2">
                        {Array.isArray(reportData.demographics?.gender) && reportData.demographics?.gender.length > 0 ? reportData.demographics.gender.map((gender, i) => (
                          <li key={i} className="flex justify-between">
                            <span>{gender.group}</span>
                            <span className="font-medium">{gender.percentage}%</span>
                          </li>
                        )) : (
                          <li className="text-muted-foreground text-center">No demographic data available</li>
                        )}
                      </ul>
                    </div>
                    <div className="p-4 border rounded-lg bg-slate-50">
                      <h4 className="font-medium mb-2">Visit Frequency</h4>
                      <ul className="space-y-2">
                        {Array.isArray(reportData.visitFrequency) && reportData.visitFrequency.length > 0 ? reportData.visitFrequency.map((frequency: { group: string | number | bigint | boolean | ReactElement<any, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<AwaitedReactNode> | null | undefined; percentage: string | number | bigint | boolean | ReactElement<any, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<AwaitedReactNode> | null | undefined }, i: Key | null | undefined) => (
                          <li key={i} className="flex justify-between">
                            <span>{frequency.group}</span>
                            <span className="font-medium">{frequency.percentage}%</span>
                          </li>
                        )) : (
                          <li className="text-muted-foreground text-center">No visit frequency data available</li>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Customer Recommendations</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Implement loyalty program for frequent customers</li>
                    <li>Follow up with customers who haven't visited recently</li>
                    <li>Collect feedback to improve customer satisfaction</li>
                    <li>Analyze customer purchase patterns for targeted marketing</li>
                  </ul>
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <Button
                variant="outline"
                size="sm"
                className="ml-auto flex items-center gap-1"
                onClick={() => {
                  if (reportData) {
                    const csvContent = reportToCSV(reportData);
                    // Convert string dates to Date objects for the filename
                    const fromDate = dateRange.from ? new Date(dateRange.from) : new Date();
                    const toDate = dateRange.to ? new Date(dateRange.to) : new Date();
                    const fileName = `${reportData.type}-report-${fromDate.toISOString().split('T')[0]}-to-${toDate.toISOString().split('T')[0]}.csv`;
                    downloadCSV(csvContent, fileName);
                    toast({
                      title: "Export successful",
                      description: `${reportData.type.charAt(0).toUpperCase() + reportData.type.slice(1)} report has been downloaded.`,
                    })
                  } else {
                    toast({
                      title: "Export failed",
                      description: "No report data available to export.",
                      variant: "destructive",
                    })
                  }
                }}
              >
                <Download className="h-4 w-4" />
                Export
              </Button>
              <Button
                onClick={() => {
                  // Print functionality
                  window.print()
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
                  <polyline points="6 9 6 2 18 2 18 9"></polyline>
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                  <rect x="6" y="14" width="12" height="8"></rect>
                </svg>
                Print Report
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
      )}
    </div>
  )
}
