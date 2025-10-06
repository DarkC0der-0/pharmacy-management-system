import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from "next-auth/next"
import { jsPDF } from 'jspdf'
import fs from 'fs'
import path from 'path'
// Import directly from local file
import { generateReportData as getReportData } from '@/lib/reports'
import { ReportData, isSalesReport, isInventoryReport, isPrescriptionReport, isCustomerReport } from '@/types/reports'

export async function GET(request: NextRequest) {
  try {
    // Get query parameters
    const searchParams = request.nextUrl.searchParams
    const reportType = searchParams.get('type') || 'sales'
    const days = parseInt(searchParams.get('days') || '7', 10)
    const fromDate = searchParams.get('fromDate') || ''
    const toDate = searchParams.get('toDate') || ''
    const download = searchParams.get('download') === 'true'
    
    console.log('Report request:', { reportType, days, fromDate, toDate, download })
    
    // Get the report data first
    const reportData = await getReportData(reportType, fromDate, toDate)
    console.log('Generated report data with type:', reportData.type)
    
    // If download is requested, return as a downloadable PDF file
    if (download) {
      console.log('Generating PDF report for download')
      try {
        // Create a PDF document directly in the API route
        const doc = new jsPDF();
        
        // Add a title
        doc.setFontSize(16);
        doc.text(`${reportType.toUpperCase()} REPORT`, 105, 20, { align: 'center' });
        
        // Add some basic content
        doc.setFontSize(12);
        doc.text(`Report generated on: ${new Date().toLocaleDateString()}`, 20, 30);
        doc.text(`Report type: ${reportType}`, 20, 40);
        doc.text(`Date range: ${fromDate || 'last'} to ${toDate || 'today'}`, 20, 50);
        
        // Add report data summary
        doc.text('Report Summary:', 20, 70);
        
        // Use type guards to safely access report-specific properties
        if (isSalesReport(reportData)) {
          doc.text(`Total Sales: $${reportData.totalSales?.toLocaleString() || 0}`, 30, 80);
          doc.text(`Total Profit: $${reportData.totalProfit?.toLocaleString() || 0}`, 30, 90);
          doc.text(`Growth: ${reportData.salesGrowth || 0}%`, 30, 100);
        } else if (isInventoryReport(reportData)) {
          doc.text(`Inventory Value: $${reportData.inventoryValue?.toLocaleString() || 0}`, 30, 80);
          doc.text(`Low Stock Items: ${reportData.lowStockItems || 0}`, 30, 90);
          doc.text(`Turnover Rate: ${reportData.turnoverRate || 0}`, 30, 100);
        } else if (isPrescriptionReport(reportData)) {
          doc.text(`Total Prescriptions: ${reportData.totalPrescriptions?.toLocaleString() || 0}`, 30, 80);
          doc.text(`New Prescriptions: ${reportData.totalNewPrescriptions?.toLocaleString() || 0}`, 30, 90);
          doc.text(`Refills: ${reportData.totalRefills?.toLocaleString() || 0}`, 30, 100);
        } else if (isCustomerReport(reportData)) {
          doc.text(`Total Customers: ${reportData.totalCustomers?.toLocaleString() || 0}`, 30, 80);
          doc.text(`New Customers: ${reportData.totalNewCustomers?.toLocaleString() || 0}`, 30, 90);
          doc.text(`Returning Customers: ${reportData.totalReturningCustomers?.toLocaleString() || 0}`, 30, 100);
        }
        
        // Add footer
        doc.setFontSize(10);
        doc.text('Pharmacy Management System', 105, 280, { align: 'center' });
        
        // Save PDF to a temporary file
        const tempFilePath = path.join(process.cwd(), `temp-${reportType}-report.pdf`);
        fs.writeFileSync(tempFilePath, Buffer.from(doc.output('arraybuffer')));
        
        // Read the file back to ensure it's a valid PDF
        const pdfBuffer = fs.readFileSync(tempFilePath);
        
        // Clean up the temporary file
        try {
          fs.unlinkSync(tempFilePath);
        } catch (err) {
          console.error('Error deleting temporary file:', err);
        }
        
        console.log('PDF generated successfully, size:', pdfBuffer.length);
        
        // Return the PDF as a downloadable file with correct headers
        return new Response(pdfBuffer, {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${reportType}-report-${new Date().toISOString().split('T')[0]}.pdf"`,
            'Content-Length': String(pdfBuffer.length),
            'Cache-Control': 'no-cache'
          }
        });
      } catch (error) {
        console.error('Error generating PDF:', error)
        return NextResponse.json({ error: 'Failed to generate PDF report', details: String(error) }, { status: 500 })
      }
    }
    
    // Otherwise return JSON data
    return NextResponse.json(reportData)
  } catch (error) {
    console.error('Error in report generation:', error)
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 })
  }
}

/**
 * Generates report data based on type and date range
 */
export async function generateReportData(reportType: string, fromDate: string, toDate: string) {
  // Calculate date range
  let days = 30 // Default to 30 days
  
  if (fromDate && toDate) {
    const from = new Date(fromDate)
    const to = new Date(toDate)
    
    // Calculate days between dates
    const diffTime = Math.abs(to.getTime() - from.getTime())
    days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
  }
  
  // Generate data based on report type
  let reportData: any = {}
  
  switch (reportType) {
    case 'sales':
      reportData = generateSalesReport(days, fromDate, toDate)
      break
    case 'inventory':
      reportData = generateInventoryReport(days, fromDate, toDate)
      break
    case 'prescriptions':
      reportData = generatePrescriptionReport(days, fromDate, toDate)
      break
    case 'customers':
      reportData = generateCustomerReport(days, fromDate, toDate)
      break
    default:
      reportData = generateSalesReport(days, fromDate, toDate)
  }
  
  return reportData
}

/**
 * Generates a sales report
 */
function generateSalesReport(days: number, fromDate?: string, toDate?: string): any {
  // Generate sales data for the specified period
  const salesData = generateTimeSeriesData(days, fromDate, toDate, (date, i, totalDays) => {
    // Base values
    const baseSales = 12000
    
    // Create weekly patterns (weekends have lower sales)
    const dayOfWeek = date.getDay()
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
    const weekendFactor = isWeekend ? 0.7 : 1.0
    
    // Add seasonality (higher sales in winter months)
    const month = date.getMonth()
    const seasonalFactor = (month >= 10 || month <= 1) ? 1.2 : 
                          (month >= 5 && month <= 7) ? 0.9 : 1.0
    
    // Add some randomness
    const randomFactor = 0.85 + Math.random() * 0.3
    
    // Create an upward trend over time
    const trendFactor = 1 + (i * 0.005)
    
    // Calculate final sales and profit
    const sales = Math.round(baseSales * weekendFactor * randomFactor * trendFactor * seasonalFactor)
    const profit = Math.round(sales * 0.3) // 30% profit margin
    
    return {
      date: date.toISOString().split('T')[0],
      sales,
      profit
    }
  })
  
  // Generate top products data
  const topProducts = [
    { name: "Amoxicillin 500mg", quantity: 1245, revenue: 24900 },
    { name: "Lisinopril 10mg", quantity: 980, revenue: 19600 },
    { name: "Metformin 500mg", quantity: 876, revenue: 17520 },
    { name: "Atorvastatin 20mg", quantity: 754, revenue: 15080 },
    { name: "Sertraline 50mg", quantity: 612, revenue: 12240 },
  ]
  
  // Generate categories data
  const categories = [
    { name: "Antibiotics", revenue: 42500, count: 2145 },
    { name: "Cardiovascular", revenue: 38700, count: 1890 },
    { name: "Diabetes", revenue: 29800, count: 1450 },
    { name: "Pain Management", revenue: 25600, count: 1320 },
    { name: "Mental Health", revenue: 22400, count: 1100 },
  ]
  
  // Calculate total sales and profit
  const totalSales = salesData.reduce((sum: number, day: any) => sum + day.sales, 0)
  const totalProfit = salesData.reduce((sum: number, day: any) => sum + day.profit, 0)
  
  // Calculate growth percentages
  const previousPeriodSales = totalSales * 0.85 // Simulating 15% growth
  const previousPeriodProfit = totalProfit * 0.82 // Simulating 18% growth
  const salesGrowth = Math.round(((totalSales - previousPeriodSales) / previousPeriodSales) * 100)
  const profitGrowth = Math.round(((totalProfit - previousPeriodProfit) / previousPeriodProfit) * 100)
  
  return {
    type: 'sales',
    salesData,
    topProducts,
    categories,
    customerStats: {
      total: 3842,
      new: 127,
      returning: 3715,
    },
    inventoryValue: 387500,
    totalSales,
    totalProfit,
    salesGrowth,
    profitGrowth
  }
}

/**
 * Generates an inventory report
 */
function generateInventoryReport(days: number, fromDate?: string, toDate?: string): any {
  // Generate inventory data for the specified period
  const inventoryData = generateTimeSeriesData(days, fromDate, toDate, (date, i, totalDays) => {
    // Base values
    const baseStock = 5000
    const baseValue = 350000
    
    // Create patterns (stock decreases over time until restocking)
    const restockCycle = 7 // restock every 7 days
    const dayInCycle = i % restockCycle
    const stockFactor = 1 - (dayInCycle * 0.03) // stock decreases by ~3% each day
    
    // Add some randomness
    const randomFactor = 0.95 + Math.random() * 0.1
    
    // Calculate values
    const inStock = Math.round(baseStock * stockFactor * randomFactor)
    const lowStock = Math.round(inStock * 0.15)
    const value = Math.round(baseValue * stockFactor * randomFactor)
    const expiringItems = Math.round(inStock * 0.02 * (0.5 + Math.random())) // ~2% of items expiring soon
    
    return {
      date: date.toISOString().split('T')[0],
      inStock,
      lowStock,
      value,
      expiringItems
    }
  })
  
  // Generate top products data
  const topProducts = [
    { name: "Amoxicillin 500mg", quantity: 1245, value: 24900 },
    { name: "Lisinopril 10mg", quantity: 980, value: 19600 },
    { name: "Metformin 500mg", quantity: 876, value: 17520 },
    { name: "Atorvastatin 20mg", quantity: 754, value: 15080 },
    { name: "Sertraline 50mg", quantity: 612, value: 12240 },
  ]
  
  // Generate inventory categories data
  const categories = [
    { name: "Antibiotics", count: 1875 },
    { name: "Cardiovascular", count: 1540 },
    { name: "Diabetes", count: 980 },
    { name: "Pain Management", count: 1230 },
    { name: "Mental Health", count: 890 },
  ]
  
  // Generate top expiring products
  const topExpiringProducts = [
    { name: "Insulin Glargine", quantity: 45, daysToExpiry: 30 },
    { name: "Epinephrine Injection", quantity: 38, daysToExpiry: 45 },
    { name: "Amoxicillin Suspension", quantity: 32, daysToExpiry: 60 },
    { name: "Hydrocortisone Cream", quantity: 28, daysToExpiry: 75 },
    { name: "Flu Vaccine", quantity: 25, daysToExpiry: 90 },
  ]
  
  // Calculate inventory metrics
  const currentInventory = inventoryData[inventoryData.length - 1]
  const firstInventory = inventoryData[0]

  const inventoryGrowth = Math.round(((currentInventory.value - firstInventory.value) / firstInventory.value) * 100)
  const stockGrowth = Math.round(((currentInventory.inStock - firstInventory.inStock) / firstInventory.inStock) * 100)
  
  // Calculate turnover rate (COGS / Average Inventory Value)
  // For simulation, we'll use a formula based on the inventory data
  const costOfGoodsSold = 125000 // Simulated COGS for the period
  const avgInventoryValue = inventoryData.reduce((sum, day) => sum + day.value, 0) / inventoryData.length
  const turnoverRate = Number((costOfGoodsSold / avgInventoryValue).toFixed(2))

  // Calculate low stock items - use actual count instead of hardcoded value
  const lowStockItems = Math.round(currentInventory.lowStock)
  const outOfStockItems = 5
  
  return {
    type: 'inventory',
    inventoryData,
    topProducts,
    topExpiringProducts,
    categories,
    currentStock: currentInventory.inStock,
    inventoryValue: currentInventory.value,
    turnoverRate,
    expiringItems: topExpiringProducts.map(item => ({
      name: item.name,
      daysLeft: item.daysToExpiry,
      quantity: item.quantity
    })),
    lowStockItems,
    outOfStockItems,
    inventoryGrowth,
    stockGrowth
  }
}

/**
 * Generates a prescription report
 */
function generatePrescriptionReport(days: number, fromDate?: string, toDate?: string): any {
  // Generate prescription data for the specified period
  const prescriptionData = generateTimeSeriesData(days, fromDate, toDate, (date, i, totalDays) => {
    // Base values
    const baseCount = 120
    
    // Create weekly patterns (fewer prescriptions on weekends)
    const dayOfWeek = date.getDay()
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
    const weekendFactor = isWeekend ? 0.6 : 1.0
    
    // Add seasonality (more prescriptions during flu season)
    const month = date.getMonth()
    const seasonalFactor = (month >= 10 || month <= 2) ? 1.3 : 
                          (month >= 5 && month <= 7) ? 0.85 : 1.0
    
    // Add some randomness
    const randomFactor = 0.9 + Math.random() * 0.2
    
    // Calculate values
    const count = Math.round(baseCount * weekendFactor * randomFactor * seasonalFactor)
    const refills = Math.round(count * 0.65 * randomFactor) // ~65% are refills
    const newPrescriptions = count - refills
    
    return {
      date: date.toISOString().split('T')[0],
      count,
      refills,
      newPrescriptions
    }
  })
  
  // Generate top prescribed medications
  const topPrescribedMeds = [
    { name: "Lisinopril 10mg", count: 245, percentChange: 12 },
    { name: "Atorvastatin 20mg", count: 198, percentChange: 8 },
    { name: "Levothyroxine 50mcg", count: 176, percentChange: 15 },
    { name: "Metformin 500mg", count: 154, percentChange: -3 },
    { name: "Amlodipine 5mg", count: 132, percentChange: 5 },
  ]
  
  // Generate top prescribing doctors
  const topDoctors = [
    { name: "Dr. Sarah Johnson", count: 187, specialty: "Internal Medicine" },
    { name: "Dr. Michael Chen", count: 156, specialty: "Cardiology" },
    { name: "Dr. Emily Rodriguez", count: 134, specialty: "Family Medicine" },
    { name: "Dr. David Kim", count: 112, specialty: "Endocrinology" },
    { name: "Dr. Lisa Patel", count: 98, specialty: "Neurology" },
  ]
  
  // Generate insurance breakdown
  const insuranceBreakdown = [
    { name: "Medicare", count: 345, percentage: 32 },
    { name: "Blue Cross", count: 278, percentage: 26 },
    { name: "Aetna", count: 187, percentage: 17 },
    { name: "UnitedHealth", count: 156, percentage: 14 },
    { name: "Medicaid", count: 124, percentage: 11 },
  ]
  
  // Calculate prescription metrics
  const totalPrescriptions = prescriptionData.reduce((sum: number, day: any) => sum + day.count, 0)
  const totalRefills = prescriptionData.reduce((sum: number, day: any) => sum + day.refills, 0)
  const totalNewPrescriptions = prescriptionData.reduce((sum: number, day: any) => sum + day.newPrescriptions, 0)
  
  // Calculate growth
  const prescriptionGrowth = 8 // 8% growth
  const refillRate = Math.round((totalRefills / totalPrescriptions) * 100)
  
  return {
    type: 'prescriptions',
    prescriptionData,
    topPrescribedMeds,
    topDoctors,
    insuranceBreakdown,
    totalPrescriptions,
    totalRefills,
    totalNewPrescriptions,
    prescriptionGrowth,
    refillRate
  }
}

/**
 * Generates a customer report
 */
function generateCustomerReport(days: number, fromDate?: string, toDate?: string): any {
  // Generate customer data for the specified period
  const customerData = generateTimeSeriesData(days, fromDate, toDate, (date, i, totalDays) => {
    // Base values
    const baseNewCustomers = 15
    const baseReturningCustomers = 110
    
    // Create weekly patterns (more customers on weekdays)
    const dayOfWeek = date.getDay()
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
    const weekendFactor = isWeekend ? 1.2 : 0.95 // more new customers on weekends, fewer returning
    const weekendFactorReturning = isWeekend ? 0.8 : 1.05
    
    // Add seasonality
    const month = date.getMonth()
    const seasonalFactor = (month >= 10 || month <= 1) ? 1.1 : 
                          (month >= 5 && month <= 7) ? 0.95 : 1.0
    
    // Add some randomness
    const randomFactor = 0.9 + Math.random() * 0.2
    const randomFactorReturning = 0.85 + Math.random() * 0.3
    
    // Calculate values
    const newCustomers = Math.round(baseNewCustomers * weekendFactor * randomFactor * seasonalFactor)
    const returningCustomers = Math.round(baseReturningCustomers * weekendFactorReturning * randomFactorReturning * seasonalFactor)
    const totalVisits = newCustomers + returningCustomers
    
    return {
      date: date.toISOString().split('T')[0],
      newCustomers,
      returningCustomers,
      totalVisits
    }
  })
  
  // Generate top customers by spend
  const topCustomersBySpend = [
    { id: 1, name: "John Smith", totalSpend: 2450, visits: 12 },
    { id: 2, name: "Maria Garcia", totalSpend: 1980, visits: 8 },
    { id: 3, name: "Robert Johnson", totalSpend: 1760, visits: 6 },
    { id: 4, name: "Sarah Williams", totalSpend: 1540, visits: 9 },
    { id: 5, name: "David Lee", totalSpend: 1320, visits: 7 },
  ]
  
  // Calculate customer metrics
  const totalNewCustomers = customerData.reduce((sum: number, day: any) => sum + day.newCustomers, 0)
  const totalReturningCustomers = customerData.reduce((sum: number, day: any) => sum + day.returningCustomers, 0)
  const totalVisits = customerData.reduce((sum: number, day: any) => sum + day.totalVisits, 0)
  
  // Customer demographics
  const demographics = {
    age: [
      { group: "0-17", percentage: 8 },
      { group: "18-24", percentage: 12 },
      { group: "25-34", percentage: 15 },
      { group: "35-44", percentage: 18 },
      { group: "45-54", percentage: 20 },
      { group: "55-64", percentage: 15 },
      { group: "65+", percentage: 12 },
    ],
    gender: [
      { group: "Male", percentage: 46 },
      { group: "Female", percentage: 53 },
      { group: "Other", percentage: 1 },
    ]
  }
  
  // Calculate growth
  const customerGrowth = 7 // 7% growth
  const retentionRate = 82 // 82% retention
  
  return {
    type: 'customers',
    customerData,
    topCustomersBySpend,
    demographics,
    totalCustomers: 3842,
    totalNewCustomers,
    totalReturningCustomers,
    totalVisits,
    customerGrowth,
    retentionRate,
    visitFrequency: [
      { group: "Weekly", percentage: 35 },
      { group: "Monthly", percentage: 45 },
      { group: "Quarterly", percentage: 15 },
      { group: "Annually", percentage: 5 }
    ]
  }
}

/**
 * Generic function to generate time series data
 */
function generateTimeSeriesData<T>(days: number, fromDate: string | undefined, toDate: string | undefined, generator: (date: Date, index: number, totalDays: number) => T): T[] {
  const data: T[] = []
  
  // Determine start and end dates
  let startDate: Date
  let endDate: Date
  
  if (fromDate && toDate) {
    startDate = new Date(fromDate)
    endDate = new Date(toDate)
  } else {
    endDate = new Date()
    startDate = new Date(endDate)
    startDate.setDate(endDate.getDate() - days + 1)
  }
  
  // Generate data for each day
  let currentDate = new Date(startDate)
  let i = 0
  
  while (currentDate <= endDate) {
    data.push(generator(new Date(currentDate), i, days))
    currentDate.setDate(currentDate.getDate() + 1)
    i++
  }
  
  return data
}
