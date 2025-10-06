import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

type SalesDataPoint = {
  date: string;
  sales: number;
  profit: number;
}

type InventoryDataPoint = {
  date: string;
  stock: number;
  value: number;
  expiringItems: number;
}

type PrescriptionDataPoint = {
  date: string;
  count: number;
  refills: number;
  newPrescriptions: number;
}

type CustomerDataPoint = {
  date: string;
  newCustomers: number;
  returningCustomers: number;
  totalVisits: number;
}

export async function GET(request: Request) {
  try {
    // Temporarily disable authentication for testing
    // const session = await getServerSession(authOptions)
    // if (!session) {
    //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    // }
    
    // Parse query parameters
    const url = new URL(request.url)
    const reportType = url.searchParams.get('type') || 'sales'
    const fromDate = url.searchParams.get('from') || ''
    const toDate = url.searchParams.get('to') || ''
    
    // Calculate date range
    let days = 30 // Default to 30 days
    
    if (fromDate && toDate) {
      const from = new Date(fromDate)
      const to = new Date(toDate)
      
      // Validate dates
      if (isNaN(from.getTime()) || isNaN(to.getTime())) {
        return NextResponse.json({ error: "Invalid date format" }, { status: 400 })
      }
      
      // Calculate days between dates
      const diffTime = Math.abs(to.getTime() - from.getTime())
      days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
      
      // Limit to 365 days
      if (days > 365) {
        return NextResponse.json({ error: "Date range cannot exceed 1 year" }, { status: 400 })
      }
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
    
    return NextResponse.json(reportData)
  } catch (error) {
    console.error("Error fetching report data:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

/**
 * Generates a complete sales report
 * @param days Number of days to generate data for
 * @param fromDate Optional start date string
 * @param toDate Optional end date string
 * @returns Complete sales report data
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
  
  // Calculate total sales and profit
  const totalSales = salesData.reduce((sum: number, day: SalesDataPoint) => sum + day.sales, 0)
  const totalProfit = salesData.reduce((sum: number, day: SalesDataPoint) => sum + day.profit, 0)
  
  // Calculate growth percentages
  const previousPeriodSales = totalSales * 0.85 // Simulating 15% growth
  const previousPeriodProfit = totalProfit * 0.82 // Simulating 18% growth
  const salesGrowth = Math.round(((totalSales - previousPeriodSales) / previousPeriodSales) * 100)
  const profitGrowth = Math.round(((totalProfit - previousPeriodProfit) / previousPeriodProfit) * 100)
  
  return {
    salesData,
    topProducts,
    customerStats: {
      total: 3842,
      new: 127,
      returning: 3715,
    },
    inventoryValue: 387500,
    totalSales,
    totalProfit,
    salesGrowth,
    profitGrowth,
    reportType: 'sales'
  }
}

/**
 * Generates an inventory report
 * @param days Number of days to generate data for
 * @param fromDate Optional start date string
 * @param toDate Optional end date string
 * @returns Complete inventory report data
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
    const stock = Math.round(baseStock * stockFactor * randomFactor)
    const value = Math.round(baseValue * stockFactor * randomFactor)
    const expiringItems = Math.round(stock * 0.02 * (0.5 + Math.random())) // ~2% of items expiring soon
    
    return {
      date: date.toISOString().split('T')[0],
      stock,
      value,
      expiringItems
    }
  })
  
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
  const stockGrowth = Math.round(((currentInventory.stock - firstInventory.stock) / firstInventory.stock) * 100)
  
  // Calculate low stock items
  const lowStockItems = 23
  const outOfStockItems = 5
  
  return {
    inventoryData,
    topExpiringProducts,
    currentStock: currentInventory.stock,
    inventoryValue: currentInventory.value,
    expiringItems: currentInventory.expiringItems,
    lowStockItems,
    outOfStockItems,
    inventoryGrowth,
    stockGrowth,
    reportType: 'inventory'
  }
}

/**
 * Generates a prescription report
 * @param days Number of days to generate data for
 * @param fromDate Optional start date string
 * @param toDate Optional end date string
 * @returns Complete prescription report data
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
  
  // Calculate prescription metrics
  const totalPrescriptions = prescriptionData.reduce((sum: number, day: PrescriptionDataPoint) => sum + day.count, 0)
  const totalRefills = prescriptionData.reduce((sum: number, day: PrescriptionDataPoint) => sum + day.refills, 0)
  const totalNewPrescriptions = prescriptionData.reduce((sum: number, day: PrescriptionDataPoint) => sum + day.newPrescriptions, 0)
  
  // Calculate growth
  const prescriptionGrowth = 8 // 8% growth
  const refillRate = Math.round((totalRefills / totalPrescriptions) * 100)
  
  return {
    prescriptionData,
    topPrescribedMeds,
    totalPrescriptions,
    totalRefills,
    totalNewPrescriptions,
    prescriptionGrowth,
    refillRate,
    reportType: 'prescriptions'
  }
}

/**
 * Generates a customer report
 * @param days Number of days to generate data for
 * @param fromDate Optional start date string
 * @param toDate Optional end date string
 * @returns Complete customer report data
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
  
  // Calculate customer metrics
  const totalNewCustomers = customerData.reduce((sum: number, day: CustomerDataPoint) => sum + day.newCustomers, 0)
  const totalReturningCustomers = customerData.reduce((sum: number, day: CustomerDataPoint) => sum + day.returningCustomers, 0)
  const totalVisits = customerData.reduce((sum: number, day: CustomerDataPoint) => sum + day.totalVisits, 0)
  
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
    customerData,
    demographics,
    totalCustomers: 3842,
    totalNewCustomers,
    totalReturningCustomers,
    totalVisits,
    customerGrowth,
    retentionRate,
    reportType: 'customers'
  }
}

/**
 * Generic function to generate time series data
 * @param days Number of days to generate data for
 * @param fromDate Optional start date string
 * @param toDate Optional end date string
 * @param generator Function to generate data point for each date
 * @returns Array of data points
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
