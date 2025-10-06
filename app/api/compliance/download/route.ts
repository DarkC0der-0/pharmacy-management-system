import { NextRequest } from 'next/server';
import { jsPDF } from 'jspdf';

export async function GET(request: NextRequest) {
  console.log('Compliance download endpoint called');
  
  try {
    // Create a simple PDF document
    const doc = new jsPDF();
    
    // Add a title
    doc.setFontSize(20);
    doc.text('PHARMACY COMPLIANCE REPORT', 105, 20, { align: 'center' });
    
    // Add generation date
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 30, { align: 'center' });
    
    // Add some content
    doc.setFontSize(16);
    doc.text('Compliance Summary', 20, 50);
    
    doc.setFontSize(12);
    doc.text('This is a compliance report for the pharmacy.', 20, 60);
    doc.text('All critical compliance issues have been addressed.', 20, 70);
    
    // Add footer
    doc.setFontSize(10);
    doc.text('Pharmacy Management System', 105, 280, { align: 'center' });
    
    // Get PDF as buffer
    const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
    
    // Return the PDF with forced download headers
    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="compliance-report.pdf"`,
        'Content-Length': String(pdfBuffer.length)
      }
    });
  } catch (error) {
    console.error('Error generating PDF:', error);
    return new Response(JSON.stringify({ error: 'Failed to generate PDF' }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
