'use client'

import { useState } from 'react'
import { djangoClient } from '@/lib/django-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { Users, Loader2, Send, Upload } from 'lucide-react'
import { Progress } from '@/components/ui/progress'

interface BulkSenderProps {
  type: 'email' | 'sms'
}

export function BulkSender({ type }: BulkSenderProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [recipients, setRecipients] = useState('')
  const [template, setTemplate] = useState('')
  const [progress, setProgress] = useState(0)
  const [totalSent, setTotalSent] = useState(0)

  const handleSend = async () => {
    const recipientList = recipients.split('\n').filter(r => r.trim())
    
    if (recipientList.length === 0) {
      toast({
        title: 'No Recipients',
        description: 'Please add at least one recipient',
        variant: 'destructive',
      })
      return
    }

    if (!template) {
      toast({
        title: 'No Template',
        description: 'Please select a template',
        variant: 'destructive',
      })
      return
    }

    try {
      setLoading(true)
      setProgress(0)
      setTotalSent(0)

      const result = await djangoClient.sendBulkNotifications({
        type,
        recipients: recipientList,
        template,
      })

      setTotalSent(result.total_queued)
      setProgress(100)

      toast({
        title: '✅ Bulk Send Complete',
        description: `${result.total_queued} ${type} notifications queued`,
      })

      // Reset
      setRecipients('')
      setTemplate('')
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to send bulk notifications',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      setRecipients(text)
    }
    reader.readAsText(file)
  }

  const recipientCount = recipients.split('\n').filter(r => r.trim()).length

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5" />
          Bulk {type === 'email' ? 'Email' : 'SMS'} Sender
        </CardTitle>
        <CardDescription>
          Send {type === 'email' ? 'emails' : 'SMS messages'} to multiple recipients
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Template Selection */}
        <div className="space-y-2">
          <Label>Template</Label>
          <Select value={template} onValueChange={setTemplate}>
            <SelectTrigger>
              <SelectValue placeholder="Select a template" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="adherence_reminder">Adherence Reminder</SelectItem>
              <SelectItem value="prescription_ready">Prescription Ready</SelectItem>
              <SelectItem value="appointment_reminder">Appointment Reminder</SelectItem>
              <SelectItem value="refill_reminder">Refill Reminder</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Recipients */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Recipients ({recipientCount})</Label>
            <Button
              variant="outline"
              size="sm"
              onClick={() => document.getElementById('file-upload')?.click()}
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload CSV
            </Button>
            <input
              id="file-upload"
              type="file"
              accept=".csv,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
          <Textarea
            placeholder={type === 'email' ? 'Enter email addresses (one per line)' : 'Enter phone numbers (one per line)'}
            value={recipients}
            onChange={(e) => setRecipients(e.target.value)}
            rows={10}
          />
          <p className="text-xs text-muted-foreground">
            {type === 'email' 
              ? 'Enter one email address per line or upload a CSV file'
              : 'Enter one phone number per line (with country code) or upload a CSV file'
            }
          </p>
        </div>

        {/* Progress */}
        {loading && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Sending...</span>
              <span>{totalSent} sent</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

        {/* Send Button */}
        <Button onClick={handleSend} disabled={loading} className="w-full">
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" />
              Send to {recipientCount} Recipients
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
