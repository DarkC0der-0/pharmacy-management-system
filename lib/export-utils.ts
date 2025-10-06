/**
 * Utility functions for exporting data from the Pharmacy Management System
 */

import { 
  SalesReport, InventoryReport, PrescriptionReport, CustomerReport, ReportData,
  SalesDataPoint, InventoryDataPoint, PrescriptionDataPoint, CustomerDataPoint,
  Product, Category, ExpiringItem, Doctor, DemographicGroup,
  isSalesReport, isInventoryReport, isPrescriptionReport, isCustomerReport
} from "../types/reports";

/**
 * Convert report data to CSV format
 */
export function reportToCSV(reportData: ReportData): string {
  if (isSalesReport(reportData)) {
    return salesReportToCSV(reportData);
  } else if (isInventoryReport(reportData)) {
    return inventoryReportToCSV(reportData);
  } else if (isPrescriptionReport(reportData)) {
    return prescriptionReportToCSV(reportData);
  } else if (isCustomerReport(reportData)) {
    return customerReportToCSV(reportData);
  }
  return '';
}

/**
 * Convert sales report data to CSV format
 */
function salesReportToCSV(reportData: SalesReport): string {
  let csv = 'Date,Sales,Profit\n';
  
  // Add time series data
  if (reportData.salesData) {
    reportData.salesData.forEach((item: SalesDataPoint) => {
      csv += `${item.date},${item.sales},${item.profit}\n`;
    });
  }
  
  // Add summary section
  csv += '\nSummary\n';
  csv += `Total Sales,${reportData.totalSales || 0}\n`;
  csv += `Total Profit,${reportData.totalProfit || 0}\n`;
  csv += `Profit Margin,${reportData.profitMargin ? (reportData.profitMargin * 100).toFixed(1) : 0}%\n`;
  csv += `Growth,${reportData.growth ? (reportData.growth * 100).toFixed(1) : 0}%\n`;
  
  // Add top products
  if (reportData.topProducts && reportData.topProducts.length > 0) {
    csv += '\nTop Products\n';
    csv += 'Product,Revenue\n';
    reportData.topProducts.forEach((product: Product) => {
      csv += `${product.name},${product.revenue || 0}\n`;
    });
  }
  
  // Add categories
  if (reportData.categories && reportData.categories.length > 0) {
    csv += '\nCategories\n';
    csv += 'Category,Revenue\n';
    reportData.categories.forEach((category: Category) => {
      csv += `${category.name},${category.revenue || 0}\n`;
    });
  }
  
  return csv;
}

/**
 * Convert inventory report data to CSV format
 */
function inventoryReportToCSV(reportData: InventoryReport): string {
  let csv = 'Date,In Stock,Low Stock,Value\n';
  
  // Add time series data
  if (reportData.inventoryData) {
    reportData.inventoryData.forEach((item: InventoryDataPoint) => {
      csv += `${item.date},${item.inStock},${item.lowStock},${item.value}\n`;
    });
  }
  
  // Add summary section
  csv += '\nSummary\n';
  csv += `Total Inventory Value,${reportData.inventoryValue || 0}\n`;
  csv += `Total Products,${reportData.totalProducts || 0}\n`;
  csv += `Low Stock Items,${reportData.lowStockItems || 0}\n`;
  csv += `Out of Stock Items,${reportData.outOfStockItems || 0}\n`;
  
  // Add top products
  if (reportData.topProducts && reportData.topProducts.length > 0) {
    csv += '\nTop Products by Value\n';
    csv += 'Product,Value\n';
    reportData.topProducts.forEach((product: Product) => {
      csv += `${product.name},${product.value || 0}\n`;
    });
  }
  
  // Add expiring items
  if (reportData.expiringItems && reportData.expiringItems.length > 0) {
    csv += '\nExpiring Items\n';
    csv += 'Product,Days Left\n';
    reportData.expiringItems.forEach((item: ExpiringItem) => {
      csv += `${item.name},${item.daysLeft}\n`;
    });
  }
  
  return csv;
}

/**
 * Convert prescription report data to CSV format
 */
function prescriptionReportToCSV(reportData: PrescriptionReport): string {
  let csv = 'Date,Total,Refills,New Prescriptions\n';
  
  // Add time series data
  if (reportData.prescriptionData) {
    reportData.prescriptionData.forEach((item: PrescriptionDataPoint) => {
      csv += `${item.date},${item.count},${item.refills},${item.newPrescriptions}\n`;
    });
  }
  
  // Add summary section
  csv += '\nSummary\n';
  csv += `Total Prescriptions,${reportData.totalPrescriptions || 0}\n`;
  csv += `New Prescriptions,${reportData.newPrescriptions || 0}\n`;
  csv += `Refills,${reportData.refills || 0}\n`;
  csv += `Average Processing Time,${reportData.avgProcessingTime || 0} minutes\n`;
  
  // Add top prescribed medications
  if (reportData.topPrescribedMeds && reportData.topPrescribedMeds.length > 0) {
    csv += '\nTop Prescribed Medications\n';
    csv += 'Medication,Count\n';
    reportData.topPrescribedMeds.forEach((med: Product) => {
      csv += `${med.name},${med.count || 0}\n`;
    });
  }
  
  // Add top doctors
  if (reportData.topDoctors && reportData.topDoctors.length > 0) {
    csv += '\nTop Prescribing Doctors\n';
    csv += 'Doctor,Count\n';
    reportData.topDoctors.forEach((doctor: Doctor) => {
      csv += `${doctor.name},${doctor.count}\n`;
    });
  }
  
  return csv;
}

/**
 * Convert customer report data to CSV format
 */
function customerReportToCSV(reportData: CustomerReport): string {
  let csv = 'Date,Total Visits,New Customers,Returning Customers\n';
  
  // Add time series data
  if (reportData.customerData) {
    reportData.customerData.forEach((item: CustomerDataPoint) => {
      csv += `${item.date},${item.totalVisits},${item.newCustomers},${item.returningCustomers}\n`;
    });
  }
  
  // Add summary section
  csv += '\nSummary\n';
  if (reportData.customerStats) {
    csv += `Total Customers,${reportData.customerStats.totalCustomers || 0}\n`;
    csv += `New Customers,${reportData.customerStats.newCustomers || 0}\n`;
    csv += `Returning Customers,${reportData.customerStats.returningCustomers || 0}\n`;
    csv += `Satisfaction Score,${reportData.customerStats.satisfactionScore?.toFixed(1) || 0}/5\n`;
  }
  
  // Add demographics - age
  if (reportData.demographics?.age && reportData.demographics.age.length > 0) {
    csv += '\nAge Demographics\n';
    csv += 'Age Group,Percentage\n';
    reportData.demographics.age.forEach((item: DemographicGroup) => {
      csv += `${item.group},${item.percentage}%\n`;
    });
  }
  
  // Add demographics - gender
  if (reportData.demographics?.gender && reportData.demographics.gender.length > 0) {
    csv += '\nGender Demographics\n';
    csv += 'Gender,Percentage\n';
    reportData.demographics.gender.forEach((item: DemographicGroup) => {
      csv += `${item.group},${item.percentage}%\n`;
    });
  }
  
  // Add visit frequency
  if (reportData.visitFrequency && reportData.visitFrequency.length > 0) {
    csv += '\nVisit Frequency\n';
    csv += 'Frequency,Percentage\n';
    reportData.visitFrequency.forEach((item: DemographicGroup) => {
      csv += `${item.group},${item.percentage}%\n`;
    });
  }
  
  return csv;
}

/**
 * Download CSV data as a file
 */
export function downloadCSV(csvContent: string, fileName: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  // Create a URL for the blob
  const url = URL.createObjectURL(blob);
  
  // Set link properties
  link.setAttribute('href', url);
  link.setAttribute('download', fileName);
  link.style.visibility = 'hidden';
  
  // Append to the document, click it, and remove it
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
