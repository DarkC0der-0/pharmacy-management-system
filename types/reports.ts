/**
 * Type definitions for reports in the Pharmacy Management System
 */

// Common data point interfaces
export interface SalesDataPoint {
  date: string;
  sales: number;
  profit: number;
}

export interface InventoryDataPoint {
  date: string;
  inStock: number;
  lowStock: number;
  value: number;
}

export interface PrescriptionDataPoint {
  date: string;
  count: number;
  refills: number;
  newPrescriptions: number;
}

export interface CustomerDataPoint {
  date: string;
  totalVisits: number;
  newCustomers: number;
  returningCustomers: number;
  totalSpend?: number;
  name?: string;
}

// Product and category interfaces
export interface Product {
  name: string;
  revenue?: number;
  value?: number;
  count?: number;
  quantity?: number;
  percentChange?: number;
}

export interface Category {
  name: string;
  revenue?: number;
  count?: number;
  percentage?: number;
}

export interface ExpiringItem {
  name: string;
  daysLeft: number;
  quantity?: number;
}

export interface Doctor {
  name: string;
  count: number;
  specialty?: string;
}

export interface Insurance {
  provider: string;
  percentage: number;
  name?: string;
}

export interface DemographicGroup {
  group: string;
  percentage: number;
}

export interface CustomerStats {
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  satisfactionScore: number;
}

export interface Demographics {
  location: never[];
  age: DemographicGroup[];
  gender: DemographicGroup[];
}

// Report type interfaces
export interface SalesReport {
  profit: any;
  type: 'sales';
  salesData: SalesDataPoint[];
  totalSales: number;
  totalProfit: number;
  profitMargin: number;
  growth: number;
  salesGrowth: number;
  profitGrowth: number;
  topProducts: Product[];
  categories: Category[];
}

export interface InventoryReport {
  turnoverRate: any;
  type: 'inventory';
  inventoryData: InventoryDataPoint[];
  inventoryValue: number;
  totalProducts: number;
  lowStockItems: number;
  outOfStockItems: number;
  topProducts: Product[];
  categories: Category[];
  expiringItems: ExpiringItem[];
}

export interface PrescriptionReport {
  type: 'prescriptions';
  prescriptionData: PrescriptionDataPoint[];
  totalPrescriptions: number;
  newPrescriptions: number;
  totalNewPrescriptions: number;
  refills: number;
  totalRefills: number;
  avgProcessingTime: number;
  topPrescribedMeds: Product[];
  topDoctors: Doctor[];
  insuranceBreakdown: Insurance[];
}

export interface CustomerReport {
  insuranceBreakdown: any;
  averageSpend: any;
  newCustomers: any;
  type: 'customers';
  customerData: CustomerDataPoint[];
  topCustomersBySpend: { id: number; name: string; totalSpend: number; visits: number }[];
  demographics: Demographics;
  totalCustomers: number;
  totalNewCustomers: number;
  totalReturningCustomers: number;
  totalVisits: number;
  customerGrowth: number;
  retentionRate: number;
  visitFrequency: DemographicGroup[];
}

// Union type for all report types
export type ReportData = SalesReport | InventoryReport | PrescriptionReport | CustomerReport;

// Type guards
export function isSalesReport(report: ReportData): report is SalesReport {
  return report.type === 'sales';
}

export function isInventoryReport(report: ReportData): report is InventoryReport {
  return report.type === 'inventory';
}

export function isPrescriptionReport(report: ReportData): report is PrescriptionReport {
  return report.type === 'prescriptions';
}

export function isCustomerReport(report: ReportData): report is CustomerReport {
  return report.type === 'customers';
}
