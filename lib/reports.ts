/**
 * Report data generation module for Pharmacy Management System
 */
import { ReportData } from '@/types/reports';
import { normalizeReportData } from './report-normalizer';

/**
 * Generate report data based on type and date range
 */
export async function generateReportData(reportType: string, fromDate?: string, toDate?: string): Promise<ReportData> {
  // Get the raw report data from the API route's internal function
  // We're importing it from the route file to avoid duplicating the mock data generation logic
  let reportData;
  
  try {
    // Import the route module dynamically to avoid circular dependencies
    const routeModule = await import('@/app/api/reports/generate/route');
    
    // Access the internal generateReportData function if it exists
    if (typeof routeModule.generateReportData === 'function') {
      reportData = await routeModule.generateReportData(reportType, fromDate || '', toDate || '');
    } else {
      console.error('generateReportData function not found in route module');
      throw new Error('Report generation function not available');
    }
  } catch (error) {
    console.error('Error importing report generation function:', error);
    
    // Fallback to direct implementation if import fails
    reportData = await generateFallbackReportData(reportType, fromDate, toDate);
  }
  
  // Normalize the data to ensure all properties have valid values
  return normalizeReportData(reportData);
}

/**
 * Fallback report data generation when dynamic import fails
 */
async function generateFallbackReportData(reportType: string, fromDate?: string, toDate?: string): Promise<ReportData> {
  // Calculate date range
  const days = calculateDaysBetween(fromDate, toDate) || 30;
  
  // Generate empty report structure based on type
  switch (reportType) {
    case 'sales':
      return {
        type: 'sales',
        salesData: [],
        totalSales: 0,
        totalProfit: 0,
        profitMargin: 0,
        growth: 0,
        topProducts: [],
        categories: [],
        profit: 0,
        salesGrowth: 0,
        profitGrowth: 0
      };
    case 'inventory':
      return {
        type: 'inventory',
        inventoryData: [],
        inventoryValue: 0,
        lowStockItems: 0,
        outOfStockItems: 0,
        totalProducts: 0,
        expiringItems: [],
        topProducts: [],
        categories: [],
        turnoverRate: 0
      };
    case 'prescriptions':
      return {
        type: 'prescriptions',
        prescriptionData: [],
        totalPrescriptions: 0,
        totalNewPrescriptions: 0,
        totalRefills: 0,
        newPrescriptions: 0,
        refills: 0,
        avgProcessingTime: 0,
        topPrescribedMeds: [],
        topDoctors: [],
        insuranceBreakdown: [],
      };
    case 'customers':
      return {
        type: 'customers',
        customerData: [],
        totalCustomers: 0,
        totalNewCustomers: 0,
        totalReturningCustomers: 0,
        customerGrowth: 0,
        retentionRate: 0,
        topCustomersBySpend: [],
        demographics: {
          age: [],
          gender: [],
          location: []
        },
        visitFrequency: [],
        insuranceBreakdown: [],
        averageSpend: 0,
        newCustomers: 0,
        totalVisits: 0
      };
    default:
      return {
        type: 'sales',
        salesData: [],
        totalSales: 0,
        totalProfit: 0,
        profitMargin: 0,
        growth: 0,
        topProducts: [],
        categories: [],
        profit: 0,
        salesGrowth: 0,
        profitGrowth: 0
      };
  }
}

/**
 * Calculate days between two date strings
 */
function calculateDaysBetween(fromDate?: string, toDate?: string): number | null {
  if (!fromDate || !toDate) {
    return null;
  }
  
  const from = new Date(fromDate);
  const to = new Date(toDate);
  
  // Check if dates are valid
  if (isNaN(from.getTime()) || isNaN(to.getTime())) {
    return null;
  }
  
  // Calculate days between dates
  const diffTime = Math.abs(to.getTime() - from.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}
