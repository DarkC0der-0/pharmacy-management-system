/**
 * PDF Generator for Pharmacy Management System Reports
 */
import PDFDocument from 'pdfkit/js/pdfkit.standalone';
import { ReportData, SalesReport, InventoryReport, PrescriptionReport, CustomerReport } from '@/types/reports';
import { isSalesReport, isInventoryReport, isPrescriptionReport, isCustomerReport } from '@/types/reports';

/**
 * Generate a PDF buffer from report data
 */
export async function generateReportPdf(reportData: ReportData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      // Create a document with minimal options to avoid font loading issues
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
        autoFirstPage: true
      });

      // Collect the PDF data chunks
      const chunks: Buffer[] = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Add report header
      addReportHeader(doc, reportData);
      
      // Add report content based on type
      if (isSalesReport(reportData)) {
        addSalesReportContent(doc, reportData);
      } else if (isInventoryReport(reportData)) {
        addInventoryReportContent(doc, reportData);
      } else if (isPrescriptionReport(reportData)) {
        addPrescriptionReportContent(doc, reportData);
      } else if (isCustomerReport(reportData)) {
        addCustomerReportContent(doc, reportData);
      }

      // Add footer with page numbers
      addFooter(doc);

      // Finalize the PDF and end the stream
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Add report header to the PDF
 */
function addReportHeader(doc: PDFKit.PDFDocument, reportData: ReportData) {
  // Skip logo for now as it can cause issues in serverless environments
  // We'll use text header instead
  doc.fontSize(10)
     .font('Helvetica')
     .text('Pharmacy Management System', 50, 45);

  
  // Add title
  doc.fontSize(24)
     .font('Helvetica-Bold')
     .text(`${reportData.type.charAt(0).toUpperCase() + reportData.type.slice(1)} Report`, 110, 50);
  
  // Add date
  const today = new Date();
  doc.fontSize(10)
     .font('Helvetica')
     .text(`Generated on: ${today.toLocaleDateString()} at ${today.toLocaleTimeString()}`, 110, 80);
  
  // Add horizontal line
  doc.moveTo(50, 100)
     .lineTo(550, 100)
     .stroke();
  
  doc.moveDown(2);
}

/**
 * Add sales report content to the PDF
 */
function addSalesReportContent(doc: PDFKit.PDFDocument, reportData: SalesReport) {
  doc.fontSize(16)
     .font('Helvetica-Bold')
     .text('Sales Overview', { align: 'center' })
     .moveDown(1);
  
  // Add key metrics
  doc.fontSize(12)
     .font('Helvetica-Bold')
     .text('Key Metrics:')
     .moveDown(0.5);
  
  doc.fontSize(10)
     .font('Helvetica')
     .text(`Total Sales: $${reportData.totalSales.toLocaleString()}`, { indent: 20 })
     .text(`Total Profit: $${reportData.totalProfit.toLocaleString()}`, { indent: 20 })
     .text(`Profit Margin: ${reportData.profitMargin.toFixed(2)}%`, { indent: 20 })
     .text(`Sales Growth: ${reportData.salesGrowth.toFixed(2)}%`, { indent: 20 })
     .moveDown(1);
  
  // Add top products
  doc.fontSize(12)
     .font('Helvetica-Bold')
     .text('Top Products:')
     .moveDown(0.5);
  
  // Create a table for top products
  const productTableTop = doc.y;
  doc.fontSize(9);
  
  // Table headers
  doc.font('Helvetica-Bold')
     .text('Product Name', 50, productTableTop, { width: 200 })
     .text('Quantity', 250, productTableTop, { width: 100 })
     .text('Revenue', 350, productTableTop, { width: 100 })
     .moveDown(0.5);
  
  // Table rows
  let yPos = doc.y;
  doc.font('Helvetica');
  
  reportData.topProducts.forEach((product, index) => {
    doc.text(product.name, 50, yPos, { width: 200 })
       .text(product.quantity?.toString() || '0', 250, yPos, { width: 100 })
       .text(`$${product.revenue?.toLocaleString() || '0'}`, 350, yPos, { width: 100 });
    
    yPos += 20;
    
    // Check if we need a new page
    if (yPos > 700) {
      doc.addPage();
      yPos = 50;
    }
  });
  
  doc.moveDown(2);
  
  // Add categories breakdown
  if (reportData.categories && reportData.categories.length > 0) {
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('Sales by Category:')
       .moveDown(0.5);
    
    // Create a table for categories
    const categoryTableTop = doc.y;
    doc.fontSize(9);
    
    // Table headers
    doc.font('Helvetica-Bold')
       .text('Category', 50, categoryTableTop, { width: 200 })
       .text('Revenue', 250, categoryTableTop, { width: 100 })
       .text('Count', 350, categoryTableTop, { width: 100 })
       .moveDown(0.5);
    
    // Table rows
    yPos = doc.y;
    doc.font('Helvetica');
    
    reportData.categories.forEach((category, index) => {
      doc.text(category.name, 50, yPos, { width: 200 })
         .text(`$${category.revenue?.toLocaleString() || '0'}`, 250, yPos, { width: 100 })
         .text(category.count?.toString() || '0', 350, yPos, { width: 100 });
      
      yPos += 20;
      
      // Check if we need a new page
      if (yPos > 700) {
        doc.addPage();
        yPos = 50;
      }
    });
  }
}

/**
 * Add inventory report content to the PDF
 */
function addInventoryReportContent(doc: PDFKit.PDFDocument, reportData: InventoryReport) {
  doc.fontSize(16)
     .font('Helvetica-Bold')
     .text('Inventory Overview', { align: 'center' })
     .moveDown(1);
  
  // Add key metrics
  doc.fontSize(12)
     .font('Helvetica-Bold')
     .text('Key Metrics:')
     .moveDown(0.5);
  
  doc.fontSize(10)
     .font('Helvetica')
     .text(`Inventory Value: $${reportData.inventoryValue.toLocaleString()}`, { indent: 20 })
     .text(`Total Products: ${reportData.totalProducts}`, { indent: 20 })
     .text(`Low Stock Items: ${reportData.lowStockItems}`, { indent: 20 })
     .text(`Out of Stock Items: ${reportData.outOfStockItems}`, { indent: 20 })
     .text(`Turnover Rate: ${reportData.turnoverRate?.toFixed(2) || 'N/A'}`, { indent: 20 })
     .moveDown(1);
  
  // Add top products
  doc.fontSize(12)
     .font('Helvetica-Bold')
     .text('Top Products by Value:')
     .moveDown(0.5);
  
  // Create a table for top products
  const productTableTop = doc.y;
  doc.fontSize(9);
  
  // Table headers
  doc.font('Helvetica-Bold')
     .text('Product Name', 50, productTableTop, { width: 200 })
     .text('Quantity', 250, productTableTop, { width: 100 })
     .text('Value', 350, productTableTop, { width: 100 })
     .moveDown(0.5);
  
  // Table rows
  let yPos = doc.y;
  doc.font('Helvetica');
  
  reportData.topProducts.forEach((product, index) => {
    doc.text(product.name, 50, yPos, { width: 200 })
       .text(product.quantity?.toString() || '0', 250, yPos, { width: 100 })
       .text(`$${product.value?.toLocaleString() || '0'}`, 350, yPos, { width: 100 });
    
    yPos += 20;
    
    // Check if we need a new page
    if (yPos > 700) {
      doc.addPage();
      yPos = 50;
    }
  });
  
  doc.moveDown(2);
  
  // Add expiring items
  if (reportData.expiringItems && reportData.expiringItems.length > 0) {
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('Expiring Items:')
       .moveDown(0.5);
    
    // Create a table for expiring items
    const expiringTableTop = doc.y;
    doc.fontSize(9);
    
    // Table headers
    doc.font('Helvetica-Bold')
       .text('Product Name', 50, expiringTableTop, { width: 200 })
       .text('Days Left', 250, expiringTableTop, { width: 100 })
       .text('Quantity', 350, expiringTableTop, { width: 100 })
       .moveDown(0.5);
    
    // Table rows
    yPos = doc.y;
    doc.font('Helvetica');
    
    reportData.expiringItems.forEach((item, index) => {
      doc.text(item.name, 50, yPos, { width: 200 })
         .text(item.daysLeft.toString(), 250, yPos, { width: 100 })
         .text(item.quantity?.toString() || 'N/A', 350, yPos, { width: 100 });
      
      yPos += 20;
      
      // Check if we need a new page
      if (yPos > 700) {
        doc.addPage();
        yPos = 50;
      }
    });
  }
  
  // Add categories breakdown if available
  if (reportData.categories && reportData.categories.length > 0) {
    doc.addPage();
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('Inventory by Category:')
       .moveDown(0.5);
    
    // Create a table for categories
    const categoryTableTop = doc.y;
    doc.fontSize(9);
    
    // Table headers
    doc.font('Helvetica-Bold')
       .text('Category', 50, categoryTableTop, { width: 200 })
       .text('Count', 250, categoryTableTop, { width: 100 })
       .moveDown(0.5);
    
    // Table rows
    yPos = doc.y;
    doc.font('Helvetica');
    
    reportData.categories.forEach((category, index) => {
      doc.text(category.name, 50, yPos, { width: 200 })
         .text(category.count?.toString() || '0', 250, yPos, { width: 100 });
      
      yPos += 20;
    });
  }
}

/**
 * Add prescription report content to the PDF
 */
function addPrescriptionReportContent(doc: PDFKit.PDFDocument, reportData: PrescriptionReport) {
  doc.fontSize(16)
     .font('Helvetica-Bold')
     .text('Prescription Overview', { align: 'center' })
     .moveDown(1);
  
  // Add key metrics
  doc.fontSize(12)
     .font('Helvetica-Bold')
     .text('Key Metrics:')
     .moveDown(0.5);
  
  doc.fontSize(10)
     .font('Helvetica')
     .text(`Total Prescriptions: ${reportData.totalPrescriptions}`, { indent: 20 })
     .text(`New Prescriptions: ${reportData.totalNewPrescriptions || reportData.newPrescriptions || 0}`, { indent: 20 })
     .text(`Refills: ${reportData.totalRefills || reportData.refills || 0}`, { indent: 20 })
     .text(`Average Processing Time: ${reportData.avgProcessingTime} minutes`, { indent: 20 })
     .moveDown(1);
  
  // Add top prescribed medications
  doc.fontSize(12)
     .font('Helvetica-Bold')
     .text('Top Prescribed Medications:')
     .moveDown(0.5);
  
  // Create a table for top medications
  const medTableTop = doc.y;
  doc.fontSize(9);
  
  // Table headers
  doc.font('Helvetica-Bold')
     .text('Medication', 50, medTableTop, { width: 200 })
     .text('Count', 250, medTableTop, { width: 100 })
     .text('Change', 350, medTableTop, { width: 100 })
     .moveDown(0.5);
  
  // Table rows
  let yPos = doc.y;
  doc.font('Helvetica');
  
  if (reportData.topPrescribedMeds && reportData.topPrescribedMeds.length > 0) {
    reportData.topPrescribedMeds.forEach((med, index) => {
      const percentChange = med.percentChange !== undefined ? `${med.percentChange > 0 ? '+' : ''}${med.percentChange}%` : 'N/A';
      
      doc.text(med.name, 50, yPos, { width: 200 })
         .text(med.count?.toString() || '0', 250, yPos, { width: 100 })
         .text(percentChange, 350, yPos, { width: 100 });
      
      yPos += 20;
      
      // Check if we need a new page
      if (yPos > 700) {
        doc.addPage();
        yPos = 50;
      }
    });
  }
  
  doc.moveDown(2);
  
  // Add top doctors
  if (reportData.topDoctors && reportData.topDoctors.length > 0) {
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('Top Prescribing Doctors:')
       .moveDown(0.5);
    
    // Create a table for doctors
    const doctorTableTop = doc.y;
    doc.fontSize(9);
    
    // Table headers
    doc.font('Helvetica-Bold')
       .text('Doctor', 50, doctorTableTop, { width: 200 })
       .text('Prescriptions', 250, doctorTableTop, { width: 100 })
       .text('Specialty', 350, doctorTableTop, { width: 150 })
       .moveDown(0.5);
    
    // Table rows
    yPos = doc.y;
    doc.font('Helvetica');
    
    reportData.topDoctors.forEach((doctor, index) => {
      doc.text(doctor.name, 50, yPos, { width: 200 })
         .text(doctor.count.toString(), 250, yPos, { width: 100 })
         .text(doctor.specialty !== undefined ? doctor.specialty : 'N/A', 350, yPos, { width: 150 });
      
      yPos += 20;
      
      // Check if we need a new page
      if (yPos > 700) {
        doc.addPage();
        yPos = 50;
      }
    });
  }
  
  // Add insurance breakdown
  if (reportData.insuranceBreakdown && reportData.insuranceBreakdown.length > 0) {
    doc.addPage();
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('Insurance Breakdown:')
       .moveDown(0.5);
    
    // Create a table for insurance
    const insuranceTableTop = doc.y;
    doc.fontSize(9);
    
    // Table headers
    doc.font('Helvetica-Bold')
       .text('Insurance Provider', 50, insuranceTableTop, { width: 200 })
       .text('Percentage', 250, insuranceTableTop, { width: 100 })
       .moveDown(0.5);
    
    // Table rows
    yPos = doc.y;
    doc.font('Helvetica');
    
    reportData.insuranceBreakdown.forEach((insurance, index) => {
      const providerName = insurance.name !== undefined ? insurance.name : (insurance.provider || 'Unknown');
      
      doc.text(providerName, 50, yPos, { width: 200 })
         .text(`${insurance.percentage}%`, 250, yPos, { width: 100 });
      
      yPos += 20;
    });
  }
}

/**
 * Add customer report content to the PDF
 */
function addCustomerReportContent(doc: PDFKit.PDFDocument, reportData: CustomerReport) {
  doc.fontSize(16)
     .font('Helvetica-Bold')
     .text('Customer Overview', { align: 'center' })
     .moveDown(1);
  
  // Add key metrics
  doc.fontSize(12)
     .font('Helvetica-Bold')
     .text('Key Metrics:')
     .moveDown(0.5);
  
  doc.fontSize(10)
     .font('Helvetica')
     .text(`Total Customers: ${reportData.totalCustomers}`, { indent: 20 })
     .text(`New Customers: ${reportData.totalNewCustomers}`, { indent: 20 })
     .text(`Returning Customers: ${reportData.totalReturningCustomers}`, { indent: 20 })
     .text(`Total Visits: ${reportData.totalVisits}`, { indent: 20 })
     .text(`Customer Growth: ${reportData.customerGrowth}%`, { indent: 20 })
     .text(`Retention Rate: ${reportData.retentionRate}%`, { indent: 20 })
     .moveDown(1);
  
  // Add top customers
  if (reportData.topCustomersBySpend && reportData.topCustomersBySpend.length > 0) {
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('Top Customers by Spend:')
       .moveDown(0.5);
    
    // Create a table for top customers
    const customerTableTop = doc.y;
    doc.fontSize(9);
    
    // Table headers
    doc.font('Helvetica-Bold')
       .text('Customer', 50, customerTableTop, { width: 200 })
       .text('Total Spend', 250, customerTableTop, { width: 100 })
       .text('Visits', 350, customerTableTop, { width: 100 })
       .moveDown(0.5);
    
    // Table rows
    let yPos = doc.y;
    doc.font('Helvetica');
    
    reportData.topCustomersBySpend.forEach((customer, index) => {
      doc.text(customer.name, 50, yPos, { width: 200 })
         .text(`$${customer.totalSpend.toLocaleString()}`, 250, yPos, { width: 100 })
         .text(customer.visits.toString(), 350, yPos, { width: 100 });
      
      yPos += 20;
      
      // Check if we need a new page
      if (yPos > 700) {
        doc.addPage();
        yPos = 50;
      }
    });
  }
  
  doc.moveDown(2);
  
  // Add demographics if available
  if (reportData.demographics) {
    doc.addPage();
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('Customer Demographics:')
       .moveDown(0.5);
    
    // Age demographics
    if (reportData.demographics.age && reportData.demographics.age.length > 0) {
      doc.fontSize(10)
         .font('Helvetica-Bold')
         .text('Age Distribution:')
         .moveDown(0.5);
      
      // Create a table for age demographics
      const ageTableTop = doc.y;
      doc.fontSize(9);
      
      // Table headers
      doc.font('Helvetica-Bold')
         .text('Age Group', 50, ageTableTop, { width: 200 })
         .text('Percentage', 250, ageTableTop, { width: 100 })
         .moveDown(0.5);
      
      // Table rows
      let yPos = doc.y;
      doc.font('Helvetica');
      
      reportData.demographics.age.forEach((ageGroup, index) => {
        doc.text(ageGroup.group, 50, yPos, { width: 200 })
           .text(`${ageGroup.percentage}%`, 250, yPos, { width: 100 });
        
        yPos += 20;
      });
      
      doc.moveDown(1);
    }
    
    // Gender demographics
    if (reportData.demographics.gender && reportData.demographics.gender.length > 0) {
      doc.fontSize(10)
         .font('Helvetica-Bold')
         .text('Gender Distribution:')
         .moveDown(0.5);
      
      // Create a table for gender demographics
      const genderTableTop = doc.y;
      doc.fontSize(9);
      
      // Table headers
      doc.font('Helvetica-Bold')
         .text('Gender', 50, genderTableTop, { width: 200 })
         .text('Percentage', 250, genderTableTop, { width: 100 })
         .moveDown(0.5);
      
      // Table rows
      let yPos = doc.y;
      doc.font('Helvetica');
      
      reportData.demographics.gender.forEach((genderGroup, index) => {
        doc.text(genderGroup.group, 50, yPos, { width: 200 })
           .text(`${genderGroup.percentage}%`, 250, yPos, { width: 100 });
        
        yPos += 20;
      });
    }
  }
  
  // Add visit frequency if available
  if (reportData.visitFrequency && reportData.visitFrequency.length > 0) {
    doc.addPage();
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('Visit Frequency:')
       .moveDown(0.5);
    
    // Create a table for visit frequency
    const visitTableTop = doc.y;
    doc.fontSize(9);
    
    // Table headers
    doc.font('Helvetica-Bold')
       .text('Frequency', 50, visitTableTop, { width: 200 })
       .text('Percentage', 250, visitTableTop, { width: 100 })
       .moveDown(0.5);
    
    // Table rows
    let yPos = doc.y;
    doc.font('Helvetica');
    
    reportData.visitFrequency.forEach((frequency, index) => {
      doc.text(frequency.group, 50, yPos, { width: 200 })
         .text(`${frequency.percentage}%`, 250, yPos, { width: 100 });
      
      yPos += 20;
    });
  }
}

/**
 * Add footer with page numbers to the PDF
 */
function addFooter(doc: PDFKit.PDFDocument) {
  const totalPages = doc.bufferedPageRange().count;
  
  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(i);
    
    // Add page number
    doc.fontSize(8)
       .font('Helvetica')
       .text(
         `Page ${i + 1} of ${totalPages}`,
         50,
         doc.page.height - 50,
         { align: 'center', width: doc.page.width - 100 }
       );
    
    // Add footer line
    doc.moveTo(50, doc.page.height - 60)
       .lineTo(doc.page.width - 50, doc.page.height - 60)
       .stroke();
    
    // Add copyright
    doc.fontSize(8)
       .font('Helvetica')
       .text(
         'Pharmacy Management System © 2025',
         50,
         doc.page.height - 40,
         { align: 'center', width: doc.page.width - 100 }
       );
  }
}
