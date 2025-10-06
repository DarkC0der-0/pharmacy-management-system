'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'

export default function ComplianceReportButton() {
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerateReport = async () => {
    try {
      setIsGenerating(true)
      
      // Use the simplified download endpoint
      window.location.href = `/api/compliance/download?t=${Date.now()}`
    } catch (error) {
      console.error('Error generating report:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Button 
      onClick={handleGenerateReport}
      className="flex items-center gap-2"
      disabled={isGenerating}
    >
      <Download className="h-4 w-4" />
      {isGenerating ? 'Generating...' : 'Generate Report'}
    </Button>
  )
}
