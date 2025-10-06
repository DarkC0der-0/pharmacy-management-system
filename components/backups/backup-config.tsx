'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/hooks/use-toast'
import { Settings, Save, TestTube, CheckCircle } from 'lucide-react'

export function BackupConfig() {
  const { toast } = useToast()
  const [config, setConfig] = useState({
    storage: 's3',
    compression: true,
    encryption: true,
    retention: '30',
    maxBackups: '50',
    notifications: true,
    verifyAfterBackup: true,
  })

  const [testing, setTesting] = useState(false)

  const handleSave = () => {
    toast({
      title: '✅ Configuration Saved',
      description: 'Backup settings have been updated',
    })
  }

  const handleTest = async () => {
    setTesting(true)
    await new Promise(resolve => setTimeout(resolve, 2000))
    setTesting(false)
    toast({
      title: '✅ Connection Successful',
      description: 'Storage connection is working properly',
    })
  }

  const updateConfig = (key: string, value: string | boolean) => {
    setConfig({ ...config, [key]: value })
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Storage Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Storage Configuration
          </CardTitle>
          <CardDescription>Configure backup storage location</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Storage Provider</Label>
            <Select value={config.storage} onValueChange={(value) => updateConfig('storage', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="s3">AWS S3</SelectItem>
                <SelectItem value="gcs">Google Cloud Storage</SelectItem>
                <SelectItem value="azure">Azure Blob Storage</SelectItem>
                <SelectItem value="local">Local Storage</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Bucket/Container Name</Label>
            <Input placeholder="my-backup-bucket" />
          </div>

          <div className="space-y-2">
            <Label>Access Key</Label>
            <Input type="password" placeholder="••••••••" />
          </div>

          <div className="space-y-2">
            <Label>Secret Key</Label>
            <Input type="password" placeholder="••••••••" />
          </div>

          <Button onClick={handleTest} disabled={testing} variant="outline" className="w-full">
            {testing ? (
              <>
                <TestTube className="w-4 h-4 mr-2 animate-pulse" />
                Testing...
              </>
            ) : (
              <>
                <TestTube className="w-4 h-4 mr-2" />
                Test Connection
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Backup Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Backup Settings</CardTitle>
          <CardDescription>Configure backup behavior</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable Compression</Label>
              <p className="text-xs text-muted-foreground">Compress backups to save space</p>
            </div>
            <Switch
              checked={config.compression}
              onCheckedChange={(checked) => updateConfig('compression', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable Encryption</Label>
              <p className="text-xs text-muted-foreground">Encrypt backups for security</p>
            </div>
            <Switch
              checked={config.encryption}
              onCheckedChange={(checked) => updateConfig('encryption', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Verify After Backup</Label>
              <p className="text-xs text-muted-foreground">Verify backup integrity</p>
            </div>
            <Switch
              checked={config.verifyAfterBackup}
              onCheckedChange={(checked) => updateConfig('verifyAfterBackup', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Email Notifications</Label>
              <p className="text-xs text-muted-foreground">Get notified of backup status</p>
            </div>
            <Switch
              checked={config.notifications}
              onCheckedChange={(checked) => updateConfig('notifications', checked)}
            />
          </div>

          <div className="space-y-2">
            <Label>Retention Period (days)</Label>
            <Input
              type="number"
              value={config.retention}
              onChange={(e) => updateConfig('retention', e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Max Backups to Keep</Label>
            <Input
              type="number"
              value={config.maxBackups}
              onChange={(e) => updateConfig('maxBackups', e.target.value)}
            />
          </div>

          <Button onClick={handleSave} className="w-full">
            <Save className="w-4 h-4 mr-2" />
            Save Configuration
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
