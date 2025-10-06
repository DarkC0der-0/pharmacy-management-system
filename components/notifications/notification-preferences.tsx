'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/hooks/use-toast'
import { Settings, Save } from 'lucide-react'

interface NotificationPreferencesProps {
  userId?: string
}

export function NotificationPreferences({ userId }: NotificationPreferencesProps) {
  const { toast } = useToast()
  const [preferences, setPreferences] = useState({
    email: {
      adherence_reminders: true,
      prescription_ready: true,
      appointment_reminders: true,
      refill_reminders: true,
      promotional: false,
    },
    sms: {
      adherence_reminders: true,
      prescription_ready: true,
      appointment_reminders: false,
      refill_reminders: true,
      promotional: false,
    },
  })

  const handleSave = async () => {
    try {
      // TODO: Save to Django backend
      toast({
        title: '✅ Preferences Saved',
        description: 'Notification preferences updated successfully',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save preferences',
        variant: 'destructive',
      })
    }
  }

  const updatePreference = (type: 'email' | 'sms', key: string, value: boolean) => {
    setPreferences(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [key]: value,
      },
    }))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Notification Preferences
        </CardTitle>
        <CardDescription>
          Choose which notifications you want to receive
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Email Preferences */}
        <div className="space-y-4">
          <h3 className="font-semibold">Email Notifications</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="email-adherence" className="flex flex-col gap-1">
                <span>Adherence Reminders</span>
                <span className="text-xs text-muted-foreground font-normal">
                  Reminders to take your medication
                </span>
              </Label>
              <Switch
                id="email-adherence"
                checked={preferences.email.adherence_reminders}
                onCheckedChange={(checked) => updatePreference('email', 'adherence_reminders', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="email-prescription" className="flex flex-col gap-1">
                <span>Prescription Ready</span>
                <span className="text-xs text-muted-foreground font-normal">
                  Notifications when prescriptions are ready
                </span>
              </Label>
              <Switch
                id="email-prescription"
                checked={preferences.email.prescription_ready}
                onCheckedChange={(checked) => updatePreference('email', 'prescription_ready', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="email-appointment" className="flex flex-col gap-1">
                <span>Appointment Reminders</span>
                <span className="text-xs text-muted-foreground font-normal">
                  Reminders for upcoming appointments
                </span>
              </Label>
              <Switch
                id="email-appointment"
                checked={preferences.email.appointment_reminders}
                onCheckedChange={(checked) => updatePreference('email', 'appointment_reminders', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="email-refill" className="flex flex-col gap-1">
                <span>Refill Reminders</span>
                <span className="text-xs text-muted-foreground font-normal">
                  Reminders to refill prescriptions
                </span>
              </Label>
              <Switch
                id="email-refill"
                checked={preferences.email.refill_reminders}
                onCheckedChange={(checked) => updatePreference('email', 'refill_reminders', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="email-promo" className="flex flex-col gap-1">
                <span>Promotional Emails</span>
                <span className="text-xs text-muted-foreground font-normal">
                  Special offers and promotions
                </span>
              </Label>
              <Switch
                id="email-promo"
                checked={preferences.email.promotional}
                onCheckedChange={(checked) => updatePreference('email', 'promotional', checked)}
              />
            </div>
          </div>
        </div>

        {/* SMS Preferences */}
        <div className="space-y-4">
          <h3 className="font-semibold">SMS Notifications</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="sms-adherence" className="flex flex-col gap-1">
                <span>Adherence Reminders</span>
                <span className="text-xs text-muted-foreground font-normal">
                  SMS reminders to take medication
                </span>
              </Label>
              <Switch
                id="sms-adherence"
                checked={preferences.sms.adherence_reminders}
                onCheckedChange={(checked) => updatePreference('sms', 'adherence_reminders', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="sms-prescription" className="flex flex-col gap-1">
                <span>Prescription Ready</span>
                <span className="text-xs text-muted-foreground font-normal">
                  SMS when prescriptions are ready
                </span>
              </Label>
              <Switch
                id="sms-prescription"
                checked={preferences.sms.prescription_ready}
                onCheckedChange={(checked) => updatePreference('sms', 'prescription_ready', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="sms-appointment" className="flex flex-col gap-1">
                <span>Appointment Reminders</span>
                <span className="text-xs text-muted-foreground font-normal">
                  SMS for upcoming appointments
                </span>
              </Label>
              <Switch
                id="sms-appointment"
                checked={preferences.sms.appointment_reminders}
                onCheckedChange={(checked) => updatePreference('sms', 'appointment_reminders', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="sms-refill" className="flex flex-col gap-1">
                <span>Refill Reminders</span>
                <span className="text-xs text-muted-foreground font-normal">
                  SMS to refill prescriptions
                </span>
              </Label>
              <Switch
                id="sms-refill"
                checked={preferences.sms.refill_reminders}
                onCheckedChange={(checked) => updatePreference('sms', 'refill_reminders', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="sms-promo" className="flex flex-col gap-1">
                <span>Promotional SMS</span>
                <span className="text-xs text-muted-foreground font-normal">
                  Special offers via SMS
                </span>
              </Label>
              <Switch
                id="sms-promo"
                checked={preferences.sms.promotional}
                onCheckedChange={(checked) => updatePreference('sms', 'promotional', checked)}
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <Button onClick={handleSave} className="w-full">
          <Save className="w-4 h-4 mr-2" />
          Save Preferences
        </Button>
      </CardContent>
    </Card>
  )
}
