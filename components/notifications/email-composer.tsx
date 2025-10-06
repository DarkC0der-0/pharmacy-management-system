'use client'

import { useState } from 'react'
import { djangoClient } from '@/lib/django-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { Mail, Loader2, Send, Eye } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface EmailComposerProps {
  defaultTo?: string
  defaultTemplate?: string
  onSent?: (jobId: string) => void
}

const EMAIL_TEMPLATES = [
  { value: 'adherence_reminder', label: 'Adherence Reminder', variables: ['patient_name', 'medication', 'missed_doses'] },
  { value: 'prescription_ready', label: 'Prescription Ready', variables: ['patient_name', 'prescription_number'] },
  { value: 'appointment_reminder', label: 'Appointment Reminder', variables: ['patient_name', 'appointment_date', 'doctor_name'] },
  { value: 'refill_reminder', label: 'Refill Reminder', variables: ['patient_name', 'medication', 'days_remaining'] },
  { value: 'low_stock_alert', label: 'Low Stock Alert', variables: ['product_name', 'current_stock', 'reorder_point'] },
  { value: 'order_confirmation', label: 'Order Confirmation', variables: ['customer_name', 'order_number', 'total_amount'] },
]

export function EmailComposer({ defaultTo = '', defaultTemplate = '', onSent }: EmailComposerProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [to, setTo] = useState(defaultTo)
  const [template, setTemplate] = useState(defaultTemplate)
  const [subject, setSubject] = useState('')
  const [templateData, setTemplateData] = useState<Record<string, string>>({})
  const [showPreview, setShowPreview] = useState(false)
  const [previewHtml, setPreviewHtml] = useState('')

  const selectedTemplate = EMAIL_TEMPLATES.find(t => t.value === template)

  const handleSend = async () => {
    if (!to || !template) {
      toast({
        title: 'Missing Fields',
        description: 'Please fill in recipient and select a template',
        variant: 'destructive',
      })
      return
    }

    try {
      setLoading(true)
      const result = await djangoClient.sendEmail({
        to,
        template,
        data: templateData,
        callback_url: `${window.location.origin}/api/webhooks/django`,
      })

      toast({
        title: '✅ Email Queued',
        description: `Email job ${result.job_id} created successfully`,
      })

      onSent?.(result.job_id)

      // Reset form
      setTo('')
      setTemplate('')
      setSubject('')
      setTemplateData({})
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to send email',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handlePreview = async () => {
    try {
      const result = await djangoClient.previewEmail({
        template,
        data: templateData,
      })
      setPreviewHtml(result.html)
      setShowPreview(true)
    } catch (error) {
      toast({
        title: 'Preview Error',
        description: 'Failed to generate preview',
        variant: 'destructive',
      })
    }
  }

  const updateTemplateData = (key: string, value: string) => {
    setTemplateData(prev => ({ ...prev, [key]: value }))
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Compose Email
          </CardTitle>
          <CardDescription>
            Send templated emails with personalized content
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Recipient */}
          <div className="space-y-2">
            <Label htmlFor="to">To (Email Address)</Label>
            <Input
              id="to"
              type="email"
              placeholder="patient@example.com"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>

          {/* Template Selection */}
          <div className="space-y-2">
            <Label htmlFor="template">Email Template</Label>
            <Select value={template} onValueChange={setTemplate}>
              <SelectTrigger>
                <SelectValue placeholder="Select a template" />
              </SelectTrigger>
              <SelectContent>
                {EMAIL_TEMPLATES.map(t => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Subject (Optional) */}
          <div className="space-y-2">
            <Label htmlFor="subject">Subject (Optional)</Label>
            <Input
              id="subject"
              placeholder="Leave empty to use template default"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          {/* Template Variables */}
          {selectedTemplate && selectedTemplate.variables.length > 0 && (
            <div className="space-y-3 p-4 bg-muted rounded-lg">
              <h4 className="font-semibold text-sm">Template Variables</h4>
              {selectedTemplate.variables.map(variable => (
                <div key={variable} className="space-y-1">
                  <Label htmlFor={variable} className="text-xs">
                    {variable.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                  </Label>
                  <Input
                    id={variable}
                    placeholder={`Enter ${variable}`}
                    value={templateData[variable] || ''}
                    onChange={(e) => updateTemplateData(variable, e.target.value)}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button onClick={handleSend} disabled={loading} className="flex-1">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Email
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={handlePreview}
              disabled={!template}
            >
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Email Preview</DialogTitle>
          </DialogHeader>
          <div
            className="border rounded-lg p-4"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
