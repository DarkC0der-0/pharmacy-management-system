import { 
  ReportData, 
  SalesReport, 
  InventoryReport, 
  PrescriptionReport, 
  CustomerReport,
  isSalesReport,
  isInventoryReport,
  isPrescriptionReport,
  isCustomerReport,
  Demographics
} from "@/types/reports";

/**
 * Normalizes report data to ensure all properties have valid values
 * This prevents UI errors when displaying data
 */
export function normalizeReportData(report: ReportData | null): ReportData {
  if (!report) {
    return createEmptyReport();
  }

  if (isSalesReport(report)) {
    return normalizeSalesReport(report);
  } else if (isInventoryReport(report)) {
    return normalizeInventoryReport(report);
  } else if (isPrescriptionReport(report)) {
    return normalizePrescriptionReport(report);
  } else if (isCustomerReport(report)) {
    return normalizeCustomerReport(report);
  }

  return report;
}

/**
 * Creates an empty report with default values
 */
function createEmptyReport(): ReportData {
  return {
    type: 'sales',
    salesData: [],
    totalSales: 0,
    totalProfit: 0,
    profitMargin: 0,
    growth: 0,
    topProducts: [],
    categories: [],
    profit: 0
  };
}

/**
 * Normalizes sales report data
 */
function normalizeSalesReport(report: SalesReport): SalesReport {
  return {
    ...report,
    type: 'sales',
    salesData: report.salesData || [],
    totalSales: ensureNumber(report.totalSales),
    growth: ensureNumber(report.growth),
    topProducts: report.topProducts || [],
    profit: ensureNumber(report.profit)
  };
}

/**
 * Normalizes inventory report data
 */
function normalizeInventoryReport(report: InventoryReport): InventoryReport {
  return {
    ...report,
    type: 'inventory',
    inventoryValue: ensureNumber(report.inventoryValue),
    lowStockItems: ensureNumber(report.lowStockItems),
    outOfStockItems: ensureNumber(report.outOfStockItems),
    totalProducts: ensureNumber(report.totalProducts),
    expiringItems: report.expiringItems || [],
    topProducts: report.topProducts || [],
    categories: report.categories || [],
    turnoverRate: ensureNumber(report.turnoverRate),
    inventoryData: report.inventoryData || []
  };
}

/**
 * Normalizes prescription report data
 */
function normalizePrescriptionReport(report: PrescriptionReport): PrescriptionReport {
  return {
    ...report,
    type: 'prescriptions',
    totalPrescriptions: ensureNumber(report.totalPrescriptions),
    refills: ensureNumber(report.refills),
    newPrescriptions: ensureNumber(report.newPrescriptions),
    avgProcessingTime: ensureNumber(report.avgProcessingTime),
    topPrescribedMeds: report.topPrescribedMeds || [],
    prescriptionData: report.prescriptionData || [],
    topDoctors: report.topDoctors || [],
    insuranceBreakdown: report.insuranceBreakdown || []
  };
}

/**
 * Normalizes customer report data
 */
function normalizeCustomerReport(report: CustomerReport): CustomerReport {
  return {
    ...report,
    type: 'customers',
    customerData: report.customerData || [],
    demographics: {
        age: report.demographics?.age || [],
        gender: report.demographics?.gender || [],
        location: []
    },
    visitFrequency: report.visitFrequency || [],
    customerStats: {
      totalCustomers: ensureNumber(report.customerStats?.totalCustomers),
      newCustomers: ensureNumber(report.customerStats?.newCustomers),
      returningCustomers: ensureNumber(report.customerStats?.returningCustomers),
      satisfactionScore: ensureNumber(report.customerStats?.satisfactionScore)
    }
  };
}

/**
 * Ensures a value is a valid number
 */
export function ensureNumber(value: any): number {
  if (value === null || value === undefined || isNaN(Number(value))) {
    return 0;
  }
  return Number(value);
}

/**
 * Formats a number as currency
 */
export function formatCurrency(value: number): string {
  return `$${ensureNumber(value).toLocaleString()}`;
}

/**
 * Formats a number as percentage
 */
export function formatPercent(value: number): string {
  return `${ensureNumber(value).toFixed(1)}%`;
}

/**
 * Formats a number as decimal
 */
export function formatDecimal(value: number, decimals: number = 1): string {
  return ensureNumber(value).toFixed(decimals);
}

/**
 * Calculates percentage change between two values
 */
export function calculatePercentChange(current: number, previous: number): number {
  const curr = ensureNumber(current);
  const prev = ensureNumber(previous);
  
  if (prev === 0) {
    return curr > 0 ? 100 : 0;
  }
  
  return ((curr - prev) / prev) * 100;
}

/**
 * Determines if the change is positive, negative, or neutral
 */
export function getChangeDirection(current: number, previous: number): 'positive' | 'negative' | 'neutral' {
  const change = calculatePercentChange(current, previous);
  
  if (change > 0) return 'positive';
  if (change < 0) return 'negative';
  return 'neutral';
}
