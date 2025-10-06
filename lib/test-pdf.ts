import { jsPDF } from 'jspdf';

/**
 * Generate a simple test PDF
 */
export function generateTestPdf(): Buffer {
  // Create a new document
  const doc = new jsPDF();
  
  // Add some content
  doc.text('Hello, this is a test PDF!', 20, 20);
  doc.text('Generated at: ' + new Date().toISOString(), 20, 30);
  
  // Get PDF as array buffer
  const pdfArrayBuffer = doc.output('arraybuffer');
  
  // Convert to Buffer
  return Buffer.from(pdfArrayBuffer);
}
