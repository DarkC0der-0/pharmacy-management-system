/**
 * PDF Generator for Pharmacy Management System Reports using jsPDF
 */
import { jsPDF } from 'jspdf';
import { ReportData, SalesReport, InventoryReport, PrescriptionReport, CustomerReport } from '@/types/reports';

// Import type guards
import { isSalesReport, isInventoryReport, isPrescriptionReport, isCustomerReport } from '@/types/reports';

/**
 * Generate a PDF buffer from report data
 */
export async function generateReportPdf(reportData: ReportData): Promise<Buffer> {
  try {
    // Create a simple PDF document with just text for testing
    const doc = new jsPDF();
    
    // Add a simple title
    doc.setFontSize(16);
    doc.text(`${reportData.type.toUpperCase()} REPORT`, 105, 20, { align: 'center' });
    
    // Add some basic content
    doc.setFontSize(12);
    doc.text(`Report generated on: ${new Date().toLocaleDateString()}`, 20, 30);
    doc.text(`Report type: ${reportData.type}`, 20, 40);
    
    // Add a simple table with data
    doc.text('Report Summary:', 20, 60);
    
    if (isSalesReport(reportData)) {
      doc.text(`Total Sales: $${reportData.totalSales}`, 30, 70);
      doc.text(`Total Profit: $${reportData.totalProfit}`, 30, 80);
      doc.text(`Growth: ${reportData.salesGrowth}%`, 30, 90);
    } else if (isInventoryReport(reportData)) {
      doc.text(`Inventory Value: $${reportData.inventoryValue}`, 30, 70);
      doc.text(`Low Stock Items: ${reportData.lowStockItems}`, 30, 80);
      doc.text(`Turnover Rate: ${reportData.turnoverRate}`, 30, 90);
    } else if (isPrescriptionReport(reportData)) {
      doc.text(`Total Prescriptions: ${reportData.totalPrescriptions}`, 30, 70);
      doc.text(`New Prescriptions: ${reportData.totalNewPrescriptions}`, 30, 80);
      doc.text(`Refills: ${reportData.totalRefills}`, 30, 90);
    } else if (isCustomerReport(reportData)) {
      doc.text(`Total Customers: ${reportData.totalCustomers}`, 30, 70);
      doc.text(`New Customers: ${reportData.totalNewCustomers}`, 30, 80);
      doc.text(`Returning Customers: ${reportData.totalReturningCustomers}`, 30, 90);
    }
    
    // Add footer
    doc.setFontSize(10);
    doc.text('Pharmacy Management System', 105, 280, { align: 'center' });
    
    // Get PDF as array buffer
    const pdfArrayBuffer = doc.output('arraybuffer');
    
    // Convert to Buffer
    const buffer = Buffer.from(pdfArrayBuffer);
    
    console.log('PDF generated successfully, buffer size:', buffer.length);
    return buffer;
  } catch (error) {
    console.error('Error generating PDF document:', error);
    throw error;
  }
}

/**
 * Add header to the PDF
 */
function addHeader(doc: jsPDF, reportData: ReportData) {
  // Add title
  doc.setFontSize(22);
  doc.text(`${reportData.type.charAt(0).toUpperCase() + reportData.type.slice(1)} Report`, 105, 20, { align: 'center' });
  
  // Add date range - use current date if not available
  doc.setFontSize(12);
  const dateRange = `Period: ${new Date().toLocaleDateString()}`;
  doc.text(dateRange, 105, 30, { align: 'center' });
  
  // Add generation date
  const today = new Date().toLocaleDateString();
  doc.setFontSize(10);
  doc.text(`Generated on: ${today}`, 105, 40, { align: 'center' });
  
  // Add divider
  doc.setLineWidth(0.5);
  doc.line(20, 45, 190, 45);
}

/**
 * Add sales report content
 */
function addSalesContent(doc: jsPDF, reportData: SalesReport) {
  let y = 55;
  
  // Add key metrics
  doc.setFontSize(16);
  doc.text('Key Metrics', 20, y);
  y += 10;
  
  doc.setFontSize(12);
  doc.text(`Total Sales: $${reportData.totalSales.toFixed(2)}`, 25, y);
  y += 8;
  doc.text(`Total Profit: $${reportData.totalProfit.toFixed(2)}`, 25, y);
  y += 8;
  doc.text(`Profit Margin: ${reportData.profitMargin.toFixed(2)}%`, 25, y);
  y += 8;
  doc.text(`Growth: ${reportData.growth.toFixed(2)}%`, 25, y);
  y += 8;
  
  // Add top products table
  y += 10;
  doc.setFontSize(16);
  doc.text('Top Products', 20, y);
  y += 10;
  
  // Table header
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Product Name', 25, y);
  doc.text('Revenue', 120, y);
  doc.text('Units Sold', 160, y);
  y += 8;
  
  // Table content
  doc.setFont('helvetica', 'normal');
  if (reportData.topProducts && reportData.topProducts.length > 0) {
    reportData.topProducts.forEach(product => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(product.name || 'Unknown', 25, y);
      doc.text(`$${product.revenue?.toFixed(2) || '0.00'}`, 120, y);
      doc.text(`${product.count || 0}`, 160, y);
      y += 8;
    });
  } else {
    doc.text('No product data available', 25, y);
  }
}

/**
 * Add inventory report content
 */
function addInventoryContent(doc: jsPDF, reportData: InventoryReport) {
  let y = 55;
  
  // Add key metrics
  doc.setFontSize(16);
  doc.text('Key Metrics', 20, y);
  y += 10;
  
  doc.setFontSize(12);
  doc.text(`Total Inventory Value: $${reportData.inventoryValue.toFixed(2)}`, 25, y);
  y += 8;
  doc.text(`Total Products: ${reportData.totalProducts}`, 25, y);
  y += 8;
  doc.text(`Low Stock Items: ${reportData.lowStockItems}`, 25, y);
  y += 8;
  doc.text(`Out of Stock Items: ${reportData.outOfStockItems}`, 25, y);
  y += 8;
  
  // Only add turnover rate if it exists and is a number
  if (typeof reportData.turnoverRate === 'number') {
    doc.text(`Turnover Rate: ${reportData.turnoverRate.toFixed(2)}`, 25, y);
    y += 8;
  }
  
  // Add expiring items table
  y += 10;
  doc.setFontSize(16);
  doc.text('Expiring Items', 20, y);
  y += 10;
  
  // Table header
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Product Name', 25, y);
  doc.text('Days Left', 120, y);
  doc.text('Quantity', 160, y);
  y += 8;
  
  // Table content
  doc.setFont('helvetica', 'normal');
  if (reportData.expiringItems && reportData.expiringItems.length > 0) {
    reportData.expiringItems.forEach((item) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(item.name || 'Unknown', 25, y);
      doc.text(`${item.daysLeft || 0}`, 120, y);
      doc.text(`${item.quantity || 0}`, 160, y);
      y += 8;
    });
  } else {
    doc.text('No expiring items available', 25, y);
  }
}

/**
 * Add prescription report content
 */
function addPrescriptionContent(doc: jsPDF, reportData: PrescriptionReport) {
  let y = 55;
  
  // Add key metrics
  doc.setFontSize(16);
  doc.text('Key Metrics', 20, y);
  y += 10;
  
  doc.setFontSize(12);
  doc.text(`Total Prescriptions: ${reportData.totalPrescriptions}`, 25, y);
  y += 8;
  doc.text(`New Prescriptions: ${reportData.totalNewPrescriptions}`, 25, y);
  y += 8;
  doc.text(`Refills: ${reportData.totalRefills}`, 25, y);
  y += 8;
  doc.text(`Average Processing Time: ${reportData.avgProcessingTime.toFixed(2)} minutes`, 25, y);
  y += 8;
  
  // Calculate refill rate if not directly available
  const refillRate = reportData.totalRefills && reportData.totalPrescriptions ? 
    ((reportData.totalRefills / reportData.totalPrescriptions) * 100).toFixed(2) : '0.00';
  doc.text(`Refill Rate: ${refillRate}%`, 25, y);
  y += 8;
  
  // Add top prescribed medications table
  y += 10;
  doc.setFontSize(16);
  doc.text('Top Prescribed Medications', 20, y);
  y += 10;
  
  // Table header
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Medication Name', 25, y);
  doc.text('Count', 160, y);
  y += 8;
  
  // Table content
  doc.setFont('helvetica', 'normal');
  if (reportData.topPrescribedMeds && reportData.topPrescribedMeds.length > 0) {
    reportData.topPrescribedMeds.forEach(med => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(med.name || 'Unknown', 25, y);
      doc.text(`${med.count || 0}`, 160, y);
      y += 8;
    });
  } else {
    doc.text('No medication data available', 25, y);
  }
  
  // Add top prescribing doctors table
  y += 15;
  doc.setFontSize(16);
  doc.text('Top Prescribing Doctors', 20, y);
  y += 10;
  
  // Table header
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Doctor Name', 25, y);
  doc.text('Count', 160, y);
  y += 8;
  
  // Table content
  doc.setFont('helvetica', 'normal');
  if (reportData.topDoctors && reportData.topDoctors.length > 0) {
    reportData.topDoctors.forEach((doctor) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(doctor.name || 'Unknown', 25, y);
      doc.text(`${doctor.count || 0}`, 160, y);
      y += 8;
    });
  } else {
    doc.text('No doctor data available', 25, y);
  }
}

/**
 * Add customer report content
 */
function addCustomerContent(doc: jsPDF, reportData: CustomerReport) {
  let y = 55;
  
  // Add key metrics
  doc.setFontSize(16);
  doc.text('Key Metrics', 20, y);
  y += 10;
  
  doc.setFontSize(12);
  doc.text(`Total Customers: ${reportData.totalCustomers}`, 25, y);
  y += 8;
  doc.text(`New Customers: ${reportData.totalNewCustomers}`, 25, y);
  y += 8;
  doc.text(`Returning Customers: ${reportData.totalReturningCustomers}`, 25, y);
  y += 8;
  doc.text(`Customer Growth: ${reportData.customerGrowth.toFixed(2)}%`, 25, y);
  y += 8;
  doc.text(`Retention Rate: ${reportData.retentionRate.toFixed(2)}%`, 25, y);
  y += 15;
  
  // Add top customers table
  doc.setFontSize(16);
  doc.text('Top Customers by Spend', 20, y);
  y += 10;
  
  // Table header
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Customer Name', 25, y);
  doc.text('Total Spend', 120, y);
  doc.text('Visits', 160, y);
  y += 8;
  
  // Table content
  doc.setFont('helvetica', 'normal');
  if (reportData.topCustomersBySpend && reportData.topCustomersBySpend.length > 0) {
    reportData.topCustomersBySpend.forEach(customer => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(customer.name || 'Unknown', 25, y);
      doc.text(`$${customer.totalSpend.toFixed(2)}`, 120, y);
      doc.text(`${customer.visits}`, 160, y);
      y += 8;
    });
  } else {
    doc.text('No customer data available', 25, y);
  }
  
  // Add demographics section if available
  if (reportData.demographics) {
    y += 15;
    doc.setFontSize(16);
    doc.text('Demographics', 20, y);
    y += 10;
    
    // Age demographics
    if (reportData.demographics.age && reportData.demographics.age.length > 0) {
      doc.setFontSize(14);
      doc.text('Age Groups', 25, y);
      y += 8;
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('Age Group', 25, y);
      doc.text('Percentage', 120, y);
      y += 8;
      
      doc.setFont('helvetica', 'normal');
      reportData.demographics.age.forEach(group => {
        doc.text(group.group || 'Unknown', 25, y);
        doc.text(`${group.percentage.toFixed(2)}%`, 120, y);
        y += 8;
      });
    }
    
    // Gender demographics
    if (reportData.demographics.gender && reportData.demographics.gender.length > 0) {
      y += 10;
      doc.setFontSize(14);
      doc.text('Gender Distribution', 25, y);
      y += 8;
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('Gender', 25, y);
      doc.text('Percentage', 120, y);
      y += 8;
      
      doc.setFont('helvetica', 'normal');
      reportData.demographics.gender.forEach(group => {
        doc.text(group.group || 'Unknown', 25, y);
        doc.text(`${group.percentage.toFixed(2)}%`, 120, y);
        y += 8;
      });
    }
  }
}

/**
 * Add footer to the PDF
 */
function addFooter(doc: jsPDF) {
  const pageCount = doc.getNumberOfPages();
  
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    
    // Add page number
    doc.setFontSize(10);
    doc.text(`Page ${i} of ${pageCount}`, 105, 290, { align: 'center' });
    
    // Add copyright
    doc.setFontSize(8);
    doc.text('© Pharmacy Management System', 105, 295, { align: 'center' });
  }
}
