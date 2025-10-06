import { NextRequest, NextResponse } from 'next/server';
import { jsPDF } from 'jspdf';

// Define compliance item type
interface ComplianceItem {
  id: string;
  title: string;
  description: string;
  status: 'compliant' | 'warning' | 'critical';
  lastChecked: string;
  nextDue: string;
  progress: number;
}

export async function GET(request: NextRequest) {
  console.log('Compliance PDF endpoint called with params:', request.nextUrl.searchParams.toString());
  try {
    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const download = searchParams.get('download') === 'true';
    
    // Fetch compliance data (same as in the compliance report route)
    const complianceItems: ComplianceItem[] = [
      {
        id: "dea-registration",
        title: "DEA Registration",
        description: "Drug Enforcement Administration registration for controlled substances",
        status: "compliant",
        lastChecked: new Date().toISOString(),
        nextDue: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 100,
      },
      {
        id: "state-license",
        title: "State Pharmacy License",
        description: "Valid state pharmacy operating license",
        status: "compliant",
        lastChecked: new Date().toISOString(),
        nextDue: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 100,
      },
      {
        id: "controlled-substances",
        title: "Controlled Substances Inventory",
        description: "Proper tracking and reporting of controlled substances",
        status: "warning",
        lastChecked: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        nextDue: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 75,
      },
      {
        id: "expired-medications",
        title: "Expired Medication Disposal",
        description: "Proper disposal of expired medications according to regulations",
        status: "critical",
        lastChecked: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        nextDue: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 25,
      },
      {
        id: "hipaa-compliance",
        title: "HIPAA Compliance",
        description: "Patient privacy and data protection compliance",
        status: "compliant",
        lastChecked: new Date().toISOString(),
        nextDue: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 100,
      },
      {
        id: "temperature-monitoring",
        title: "Temperature Monitoring",
        description: "Proper storage temperature monitoring for medications",
        status: "warning",
        lastChecked: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        nextDue: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 80,
      },
    ];

    // Calculate compliance statistics
    const compliantCount = complianceItems.filter(item => item.status === "compliant").length;
    const warningCount = complianceItems.filter(item => item.status === "warning").length;
    const criticalCount = complianceItems.filter(item => item.status === "critical").length;
    const complianceScore = Math.round((compliantCount / complianceItems.length) * 100);

    // If download is requested, return as a downloadable PDF file
    if (download) {
      console.log('Generating compliance PDF report for download');
      try {
        // Create a PDF document
        const doc = new jsPDF();
        
        // Add a title
        doc.setFontSize(20);
        doc.setTextColor(0, 0, 128);
        doc.text('PHARMACY COMPLIANCE REPORT', 105, 20, { align: 'center' });
        
        // Add generation date
        doc.setFontSize(12);
        doc.setTextColor(100, 100, 100);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 30, { align: 'center' });
        
        // Add compliance summary
        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text('Compliance Summary', 20, 45);
        
        doc.setFontSize(12);
        doc.text(`Overall Compliance Score: ${complianceScore}%`, 30, 55);
        doc.text(`Compliant Items: ${compliantCount} of ${complianceItems.length}`, 30, 62);
        doc.text(`Warning Items: ${warningCount} of ${complianceItems.length}`, 30, 69);
        doc.text(`Critical Items: ${criticalCount} of ${complianceItems.length}`, 30, 76);
        
        // Add critical issues section if any exist
        if (criticalCount > 0) {
          doc.setFontSize(16);
          doc.setTextColor(200, 0, 0);
          doc.text('Critical Issues Requiring Immediate Attention', 20, 90);
          
          doc.setFontSize(12);
          doc.setTextColor(0, 0, 0);
          
          let yPosition = 100;
          complianceItems
            .filter(item => item.status === "critical")
            .forEach(item => {
              doc.text(`• ${item.title}: ${item.description}`, 30, yPosition);
              yPosition += 7;
              doc.text(`  Last Checked: ${new Date(item.lastChecked).toLocaleDateString()} | Due: ${new Date(item.nextDue).toLocaleDateString()} | Progress: ${item.progress}%`, 30, yPosition);
              yPosition += 10;
            });
        }
        
        // Add detailed compliance status
        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text('Detailed Compliance Status', 20, criticalCount > 0 ? 130 : 90);
        
        // Draw table headers
        let yPosition = criticalCount > 0 ? 140 : 100;
        doc.setFillColor(240, 240, 240);
        doc.rect(20, yPosition - 6, 170, 8, 'F');
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text('Item', 22, yPosition);
        doc.text('Status', 100, yPosition);
        doc.text('Last Checked', 125, yPosition);
        doc.text('Next Due', 160, yPosition);
        
        // Draw table rows
        doc.setFont('helvetica', 'normal');
        yPosition += 10;
        
        complianceItems.forEach((item, index) => {
          // Add new page if needed
          if (yPosition > 270) {
            doc.addPage();
            yPosition = 20;
          }
          
          // Set color based on status
          if (item.status === 'compliant') {
            doc.setTextColor(0, 128, 0);
          } else if (item.status === 'warning') {
            doc.setTextColor(255, 153, 0);
          } else {
            doc.setTextColor(255, 0, 0);
          }
          
          doc.text(item.title, 22, yPosition);
          doc.text(item.status.toUpperCase(), 100, yPosition);
          
          doc.setTextColor(0, 0, 0);
          doc.text(new Date(item.lastChecked).toLocaleDateString(), 125, yPosition);
          doc.text(new Date(item.nextDue).toLocaleDateString(), 160, yPosition);
          
          // Add light gray background for alternate rows
          if (index % 2 === 1) {
            doc.setFillColor(248, 248, 248);
            doc.rect(20, yPosition - 6, 170, 8, 'F');
          }
          
          yPosition += 10;
        });
        
        // Add recommendations section
        if (yPosition > 230) {
          doc.addPage();
          yPosition = 20;
        }
        
        doc.setFontSize(16);
        doc.setTextColor(0, 100, 0);
        doc.text('Recommendations', 20, yPosition + 10);
        
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        doc.text('• Address all critical compliance issues immediately.', 30, yPosition + 20);
        doc.text('• Schedule regular compliance reviews for warning items.', 30, yPosition + 27);
        doc.text('• Maintain documentation for all compliance-related activities.', 30, yPosition + 34);
        doc.text('• Ensure staff training on compliance procedures is up to date.', 30, yPosition + 41);
        
        // Add footer
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('Pharmacy Management System - Compliance Report', 105, 280, { align: 'center' });
        doc.text(new Date().toISOString().split('T')[0], 105, 285, { align: 'center' });
        
        // Get PDF as buffer directly without writing to file
        const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
        
        console.log('Compliance PDF generated successfully, size:', pdfBuffer.length);
        
        // Return PDF with proper headers
        return new Response(pdfBuffer, {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="compliance-report-${new Date().toISOString().split('T')[0]}.pdf"`,
            'Content-Length': String(pdfBuffer.length)
          }
        });
      } catch (error) {
        console.error('Error generating PDF:', error);
        return NextResponse.json({ error: 'Failed to generate compliance PDF report', details: String(error) }, { status: 500 });
      }
    }
    
    // Otherwise return JSON data
    return NextResponse.json({
      complianceItems,
      summary: {
        complianceScore,
        compliantCount,
        warningCount,
        criticalCount,
        totalItems: complianceItems.length
      }
    });
  } catch (error) {
    console.error('Error in compliance report generation:', error);
    return NextResponse.json({ error: 'Failed to generate compliance report' }, { status: 500 });
  }
}
