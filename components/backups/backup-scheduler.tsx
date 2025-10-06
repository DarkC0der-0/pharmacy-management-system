'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/hooks/use-toast'
import { Calendar, Save, Plus, Trash2 } from 'lucide-react'

interface Schedule {
  id: string
  name: string
  frequency: string
  time: string
  type: string
  enabled: boolean
}

export function BackupScheduler() {
  const { toast } = useToast()
  const [schedules, setSchedules] = useState<Schedule[]>([
    { id: '1', name: 'Daily Full Backup', frequency: 'daily', time: '02:00', type: 'full', enabled: true },
    { id: '2', name: 'Hourly Incremental', frequency: 'hourly', time: '00', type: 'incremental', enabled: true },
  ])

  const handleSave = () => {
    toast({
      title: '✅ Schedules Saved',
      description: 'Backup schedules have been updated',
    })
  }

  const toggleSchedule = (id: string) => {
    setSchedules(schedules.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s))
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Existing Schedules */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Backup Schedules
          </CardTitle>
          <CardDescription>Manage automated backup schedules</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {schedules.map(schedule => (
            <div key={schedule.id} className="p-3 border rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{schedule.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {schedule.frequency} at {schedule.time} • {schedule.type}
                  </p>
                </div>
                <Switch
                  checked={schedule.enabled}
                  onCheckedChange={() => toggleSchedule(schedule.id)}
                />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1">
                  Edit
                </Button>
                <Button variant="outline" size="sm">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}

          <Button className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Add Schedule
          </Button>
        </CardContent>
      </Card>

      {/* Create New Schedule */}
      <Card>
        <CardHeader>
          <CardTitle>Create New Schedule</CardTitle>
          <CardDescription>Set up a new automated backup</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Backup Type</Label>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="full">Full Backup</SelectItem>
                <SelectItem value="incremental">Incremental Backup</SelectItem>
                <SelectItem value="differential">Differential Backup</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Frequency</Label>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Select frequency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hourly">Hourly</SelectItem>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Retention Period</Label>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Select retention" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 days</SelectItem>
                <SelectItem value="30">30 days</SelectItem>
                <SelectItem value="90">90 days</SelectItem>
                <SelectItem value="365">1 year</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleSave} className="w-full">
            <Save className="w-4 h-4 mr-2" />
            Create Schedule
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
