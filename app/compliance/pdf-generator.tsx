'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import { jsPDF } from 'jspdf'

export default function PdfGenerator() {
  const [isGenerating, setIsGenerating] = useState(false)

  const generatePdf = async () => {
    try {
      setIsGenerating(true)
      
      // Create PDF document directly in the browser
      const doc = new jsPDF()
      
      // Add content
      doc.setFontSize(20)
      doc.text('PHARMACY COMPLIANCE REPORT', 105, 20, { align: 'center' })
      
      doc.setFontSize(12)
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 30, { align: 'center' })
      
      doc.setFontSize(16)
      doc.text('Compliance Summary', 20, 50)
      
      doc.setFontSize(12)
      doc.text('Overall Compliance Score: 75%', 30, 60)
      doc.text('Compliant Items: 3 of 6', 30, 70)
      doc.text('Warning Items: 2 of 6', 30, 80)
      doc.text('Critical Items: 1 of 6', 30, 90)
      
      // Add footer
      doc.setFontSize(10)
      doc.text('Pharmacy Management System - Compliance Report', 105, 280, { align: 'center' })
      
      // Save the PDF
      doc.save('compliance-report.pdf')
    } catch (error) {
      console.error('Error generating PDF:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Button 
      onClick={generatePdf}
      className="flex items-center gap-2"
      disabled={isGenerating}
    >
      <Download className="h-4 w-4" />
      {isGenerating ? 'Generating...' : 'Generate Report'}
    </Button>
  )
}
