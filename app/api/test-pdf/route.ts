import { NextRequest } from 'next/server';
import { jsPDF } from 'jspdf';
import fs from 'fs';
import path from 'path';

export async function GET(request: NextRequest) {
  try {
    // Create a simple PDF document
    const doc = new jsPDF();
    
    // Add some content
    doc.setFontSize(16);
    doc.text('TEST PDF DOCUMENT', 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.text('Hello, this is a test PDF!', 20, 40);
    doc.text('Generated at: ' + new Date().toISOString(), 20, 50);
    doc.text('This is a test of the PDF generation functionality.', 20, 60);
    doc.text('If you can read this, PDF generation is working correctly.', 20, 70);
    
    // Save PDF to a temporary file
    const tempFilePath = path.join(process.cwd(), 'temp-test.pdf');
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
    
    // Return the PDF as a downloadable file
    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="test-pdf-${new Date().toISOString().split('T')[0]}.pdf"`,
        'Content-Length': String(pdfBuffer.length),
        'Cache-Control': 'no-cache'
      }
    });
  } catch (error) {
    console.error('Error generating test PDF:', error);
    return new Response(JSON.stringify({ error: 'Failed to generate test PDF', details: String(error) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
