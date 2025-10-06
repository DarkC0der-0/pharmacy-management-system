'use client'

import { useState } from 'react'
import { djangoClient } from '@/lib/django-client'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { Loader2, Mail, MessageSquare, FileText, Download, Brain } from 'lucide-react'

interface JobCreatorProps {
  open: boolean
  onClose: () => void
  onJobCreated: () => void
}

export function JobCreator({ open, onClose, onJobCreated }: JobCreatorProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [jobType, setJobType] = useState<string>('')
  
  // Email job fields
  const [emailTo, setEmailTo] = useState('')
  const [emailTemplate, setEmailTemplate] = useState('')
  const [emailData, setEmailData] = useState('')
  
  // SMS job fields
  const [smsPhone, setSmsPhone] = useState('')
  const [smsMessage, setSmsMessage] = useState('')
  
  // Report job fields
  const [reportType, setReportType] = useState('')
  const [reportFormat, setReportFormat] = useState('pdf')
  const [reportDateRange, setReportDateRange] = useState('')
  
  // Export job fields
  const [exportType, setExportType] = useState('')
  const [exportFormat, setExportFormat] = useState('csv')
  
  // ML job fields
  const [mlProductIds, setMlProductIds] = useState('')
  const [mlPeriodDays, setMlPeriodDays] = useState('30')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      setLoading(true)
      
      let result
      
      switch (jobType) {
        case 'email':
          result = await djangoClient.sendEmail({
            to: emailTo,
            template: emailTemplate,
            data: emailData ? JSON.parse(emailData) : {},
            callback_url: `${window.location.origin}/api/webhooks/django`,
          })
          break
          
        case 'sms':
          result = await djangoClient.sendSMS({
            phone: smsPhone,
            message: smsMessage,
            callback_url: `${window.location.origin}/api/webhooks/django`,
          })
          break
          
        case 'report':
          result = await djangoClient.generateReport({
            report_type: reportType,
            parameters: reportDateRange ? JSON.parse(reportDateRange) : {},
            format: reportFormat as 'pdf' | 'excel' | 'csv',
            callback_url: `${window.location.origin}/api/webhooks/django`,
          })
          break
          
        case 'export':
          result = await djangoClient.exportData({
            export_type: exportType,
            format: exportFormat as 'csv' | 'excel',
            callback_url: `${window.location.origin}/api/webhooks/django`,
          })
          break
          
        case 'ml':
          result = await djangoClient.predictDemand({
            product_id: mlProductIds.split(',')[0], // Take first product ID
            period_days: parseInt(mlPeriodDays),
          })
          break
          
        default:
          throw new Error('Invalid job type')
      }
      
      toast({
        title: 'Job Created',
        description: `Job ${result.job_id} has been queued successfully`,
      })
      
      onJobCreated()
      onClose()
      resetForm()
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create job',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setJobType('')
    setEmailTo('')
    setEmailTemplate('')
    setEmailData('')
    setSmsPhone('')
    setSmsMessage('')
    setReportType('')
    setReportFormat('pdf')
    setReportDateRange('')
    setExportType('')
    setExportFormat('csv')
    setMlProductIds('')
    setMlPeriodDays('30')
  }

  const renderJobFields = () => {
    switch (jobType) {
      case 'email':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="emailTo">Recipient Email</Label>
              <Input
                id="emailTo"
                type="email"
                placeholder="user@example.com"
                value={emailTo}
                onChange={(e) => setEmailTo(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="emailTemplate">Template</Label>
              <Select value={emailTemplate} onValueChange={setEmailTemplate}>
                <SelectTrigger>
                  <SelectValue placeholder="Select template" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="adherence_reminder">Adherence Reminder</SelectItem>
                  <SelectItem value="low_stock_alert">Low Stock Alert</SelectItem>
                  <SelectItem value="order_confirmation">Order Confirmation</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="emailData">Template Data (JSON)</Label>
              <Textarea
                id="emailData"
                placeholder='{"patient_name": "John Doe", "medication": "Metformin"}'
                value={emailData}
                onChange={(e) => setEmailData(e.target.value)}
                rows={4}
              />
            </div>
          </>
        )
        
      case 'sms':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="smsPhone">Phone Number</Label>
              <Input
                id="smsPhone"
                type="tel"
                placeholder="+1234567890"
                value={smsPhone}
                onChange={(e) => setSmsPhone(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="smsMessage">Message</Label>
              <Textarea
                id="smsMessage"
                placeholder="Your prescription is ready for pickup"
                value={smsMessage}
                onChange={(e) => setSmsMessage(e.target.value)}
                maxLength={160}
                rows={4}
                required
              />
              <p className="text-xs text-muted-foreground">
                {smsMessage.length}/160 characters
              </p>
            </div>
          </>
        )
        
      case 'report':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="reportType">Report Type</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sales">Sales Report</SelectItem>
                  <SelectItem value="inventory">Inventory Report</SelectItem>
                  <SelectItem value="compliance">Compliance Report</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reportFormat">Format</Label>
              <Select value={reportFormat} onValueChange={setReportFormat}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="excel">Excel</SelectItem>
                  <SelectItem value="csv">CSV</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reportDateRange">Date Range (JSON)</Label>
              <Textarea
                id="reportDateRange"
                placeholder='{"start_date": "2024-01-01", "end_date": "2024-01-31"}'
                value={reportDateRange}
                onChange={(e) => setReportDateRange(e.target.value)}
                rows={3}
              />
            </div>
          </>
        )
        
      case 'export':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="exportType">Export Type</Label>
              <Select value={exportType} onValueChange={setExportType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select export type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inventory">Inventory</SelectItem>
                  <SelectItem value="customers">Customers</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="prescriptions">Prescriptions</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="exportFormat">Format</Label>
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV</SelectItem>
                  <SelectItem value="excel">Excel</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )
        
      case 'ml':
        return (
          <>
            <div className="space-y-2">
              <Label htmlFor="mlProductIds">Product IDs (comma-separated)</Label>
              <Input
                id="mlProductIds"
                placeholder="prod_123, prod_456"
                value={mlProductIds}
                onChange={(e) => setMlProductIds(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mlPeriodDays">Forecast Period (days)</Label>
              <Input
                id="mlPeriodDays"
                type="number"
                min="1"
                max="365"
                value={mlPeriodDays}
                onChange={(e) => setMlPeriodDays(e.target.value)}
                required
              />
            </div>
          </>
        )
        
      default:
        return null
    }
  }

  const getJobIcon = (type: string) => {
    switch (type) {
      case 'email':
        return <Mail className="w-5 h-5" />
      case 'sms':
        return <MessageSquare className="w-5 h-5" />
      case 'report':
        return <FileText className="w-5 h-5" />
      case 'export':
        return <Download className="w-5 h-5" />
      case 'ml':
        return <Brain className="w-5 h-5" />
      default:
        return null
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {jobType && getJobIcon(jobType)}
            Create New Job
          </DialogTitle>
          <DialogDescription>
            Create a background job to be processed by Django
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="jobType">Job Type</Label>
            <Select value={jobType} onValueChange={setJobType} required>
              <SelectTrigger>
                <SelectValue placeholder="Select job type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="email">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email
                  </div>
                </SelectItem>
                <SelectItem value="sms">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    SMS
                  </div>
                </SelectItem>
                <SelectItem value="report">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Report
                  </div>
                </SelectItem>
                <SelectItem value="export">
                  <div className="flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    Export
                  </div>
                </SelectItem>
                <SelectItem value="ml">
                  <div className="flex items-center gap-2">
                    <Brain className="w-4 h-4" />
                    ML Prediction
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {renderJobFields()}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !jobType}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Job
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
