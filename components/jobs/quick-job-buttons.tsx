'use client'

import { useState } from 'react'
import { djangoClient } from '@/lib/django-client'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { Mail, MessageSquare, FileText, Download, Brain, Loader2 } from 'lucide-react'

interface QuickEmailButtonProps {
  to: string
  template: string
  data: Record<string, any>
  label?: string
}

export function QuickEmailButton({ to, template, data, label = 'Send Email' }: QuickEmailButtonProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const handleSend = async () => {
    try {
      setLoading(true)
      const result = await djangoClient.sendEmail({
        to,
        template,
        data,
        callback_url: `${window.location.origin}/api/webhooks/django`,
      })

      toast({
        title: '✅ Email Queued',
        description: `Job ${result.job_id} created successfully`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to queue email',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={handleSend} disabled={loading} size="sm">
      {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Mail className="w-4 h-4 mr-2" />}
      {label}
    </Button>
  )
}

interface QuickSMSButtonProps {
  phone: string
  message: string
  label?: string
}

export function QuickSMSButton({ phone, message, label = 'Send SMS' }: QuickSMSButtonProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const handleSend = async () => {
    try {
      setLoading(true)
      const result = await djangoClient.sendSMS({
        phone,
        message,
        callback_url: `${window.location.origin}/api/webhooks/django`,
      })

      toast({
        title: '✅ SMS Queued',
        description: `Job ${result.job_id} created successfully`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to queue SMS',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={handleSend} disabled={loading} size="sm" variant="outline">
      {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <MessageSquare className="w-4 h-4 mr-2" />}
      {label}
    </Button>
  )
}

interface QuickReportButtonProps {
  reportType: string
  parameters: Record<string, any>
  format?: 'pdf' | 'excel' | 'csv'
  label?: string
}

export function QuickReportButton({ reportType, parameters, format = 'pdf', label = 'Generate Report' }: QuickReportButtonProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const handleGenerate = async () => {
    try {
      setLoading(true)
      const result = await djangoClient.generateReport({
        report_type: reportType,
        parameters,
        format,
        callback_url: `${window.location.origin}/api/webhooks/django`,
      })

      toast({
        title: '✅ Report Queued',
        description: `Job ${result.job_id} created. You'll be notified when ready.`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to queue report',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={handleGenerate} disabled={loading} size="sm">
      {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />}
      {label}
    </Button>
  )
}

interface QuickExportButtonProps {
  exportType: string
  format?: 'csv' | 'excel'
  filters?: Record<string, any>
  label?: string
}

export function QuickExportButton({ exportType, format = 'csv', filters, label = 'Export Data' }: QuickExportButtonProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const handleExport = async () => {
    try {
      setLoading(true)
      const result = await djangoClient.exportData({
        export_type: exportType,
        format,
        filters,
        callback_url: `${window.location.origin}/api/webhooks/django`,
      })

      toast({
        title: '✅ Export Queued',
        description: `Job ${result.job_id} created. Download link will be sent when ready.`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to queue export',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={handleExport} disabled={loading} size="sm" variant="outline">
      {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
      {label}
    </Button>
  )
}

interface QuickForecastButtonProps {
  productId: string
  periodDays?: number
  label?: string
}

export function QuickForecastButton({ productId, periodDays = 30, label = 'Get Forecast' }: QuickForecastButtonProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const handleForecast = async () => {
    try {
      setLoading(true)
      const result = await djangoClient.predictDemand({
        product_id: productId,
        period_days: periodDays,
      })

      toast({
        title: '✅ Forecast Queued',
        description: `ML prediction job created. Results will be available soon.`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to queue forecast',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={handleForecast} disabled={loading} size="sm" variant="outline">
      {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Brain className="w-4 h-4 mr-2" />}
      {label}
    </Button>
  )
}
