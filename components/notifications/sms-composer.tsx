'use client'

import { useState } from 'react'
import { djangoClient } from '@/lib/django-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import { MessageSquare, Loader2, Send } from 'lucide-react'

interface SMSComposerProps {
  defaultPhone?: string
  defaultMessage?: string
  onSent?: (jobId: string) => void
}

const SMS_TEMPLATES = [
  { label: 'Prescription Ready', message: 'Hi {name}, your prescription is ready for pickup at {pharmacy}.' },
  { label: 'Appointment Reminder', message: 'Reminder: You have an appointment with Dr. {doctor} on {date} at {time}.' },
  { label: 'Refill Reminder', message: 'Hi {name}, your {medication} prescription needs refilling. Contact us to refill.' },
  { label: 'Adherence Reminder', message: 'Reminder to take your {medication}. Stay on track with your health!' },
]

export function SMSComposer({ defaultPhone = '', defaultMessage = '', onSent }: SMSComposerProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [phone, setPhone] = useState(defaultPhone)
  const [message, setMessage] = useState(defaultMessage)

  const maxLength = 160
  const remainingChars = maxLength - message.length

  const handleSend = async () => {
    if (!phone || !message) {
      toast({
        title: 'Missing Fields',
        description: 'Please fill in phone number and message',
        variant: 'destructive',
      })
      return
    }

    if (message.length > maxLength) {
      toast({
        title: 'Message Too Long',
        description: `Message exceeds ${maxLength} characters`,
        variant: 'destructive',
      })
      return
    }

    try {
      setLoading(true)
      const result = await djangoClient.sendSMS({
        phone,
        message,
        callback_url: `${window.location.origin}/api/webhooks/django`,
      })

      toast({
        title: '✅ SMS Queued',
        description: `SMS job ${result.job_id} created successfully`,
      })

      onSent?.(result.job_id)

      // Reset form
      setPhone('')
      setMessage('')
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to send SMS',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const useTemplate = (template: string) => {
    setMessage(template)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          Compose SMS
        </CardTitle>
        <CardDescription>
          Send SMS notifications (max {maxLength} characters)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Phone Number */}
        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="+1234567890"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Include country code (e.g., +1 for US)
          </p>
        </div>

        {/* Quick Templates */}
        <div className="space-y-2">
          <Label>Quick Templates</Label>
          <div className="flex flex-wrap gap-2">
            {SMS_TEMPLATES.map((template, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => useTemplate(template.message)}
              >
                {template.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Message */}
        <div className="space-y-2">
          <Label htmlFor="message">Message</Label>
          <Textarea
            id="message"
            placeholder="Enter your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            maxLength={maxLength}
          />
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              Use {'{name}'}, {'{medication}'}, etc. for variables
            </span>
            <span className={remainingChars < 20 ? 'text-red-500 font-semibold' : 'text-muted-foreground'}>
              {remainingChars} / {maxLength} characters
            </span>
          </div>
        </div>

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
              Send SMS
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
