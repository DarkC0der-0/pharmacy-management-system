import { NextRequest } from 'next/server';
import { jsPDF } from 'jspdf';

export async function GET(request: NextRequest) {
  console.log('Force PDF endpoint called');
  
  try {
    // Create a simple PDF document
    const doc = new jsPDF();
    
    // Add content
    doc.setFontSize(20);
    doc.text('PHARMACY COMPLIANCE REPORT', 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 30, { align: 'center' });
    doc.text('This is a compliance report PDF file.', 20, 50);
    
    // Get PDF as buffer
    const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
    
    // Return with explicit PDF headers
    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="compliance-report.pdf"',
        'Content-Length': String(pdfBuffer.length),
        'X-Content-Type-Options': 'nosniff'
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
