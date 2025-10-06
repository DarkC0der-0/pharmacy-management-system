'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { Settings, Save } from 'lucide-react'

export function CacheConfig() {
  const { toast } = useToast()
  const [config, setConfig] = useState({
    enabled: true,
    defaultTTL: '3600',
    maxMemory: '512',
    evictionPolicy: 'lru',
    compressionEnabled: true,
    persistenceEnabled: false,
    maxKeys: '10000',
  })

  const handleSave = () => {
    toast({
      title: '✅ Configuration Saved',
      description: 'Cache settings have been updated',
    })
  }

  const updateConfig = (key: string, value: string | boolean) => {
    setConfig({ ...config, [key]: value })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Cache Configuration
        </CardTitle>
        <CardDescription>
          Configure cache behavior and limits
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* General Settings */}
        <div className="space-y-4">
          <h4 className="font-medium">General Settings</h4>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="enabled">Enable Caching</Label>
              <p className="text-xs text-muted-foreground">
                Turn cache on or off globally
              </p>
            </div>
            <Switch
              id="enabled"
              checked={config.enabled}
              onCheckedChange={(checked) => updateConfig('enabled', checked)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="defaultTTL">Default TTL (seconds)</Label>
            <Input
              id="defaultTTL"
              type="number"
              value={config.defaultTTL}
              onChange={(e) => updateConfig('defaultTTL', e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Default time-to-live for cached items
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxMemory">Max Memory (MB)</Label>
            <Input
              id="maxMemory"
              type="number"
              value={config.maxMemory}
              onChange={(e) => updateConfig('maxMemory', e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Maximum memory allocation for cache
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxKeys">Max Keys</Label>
            <Input
              id="maxKeys"
              type="number"
              value={config.maxKeys}
              onChange={(e) => updateConfig('maxKeys', e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Maximum number of keys to store
            </p>
          </div>
        </div>

        {/* Eviction Policy */}
        <div className="space-y-4">
          <h4 className="font-medium">Eviction Policy</h4>
          
          <div className="space-y-2">
            <Label htmlFor="evictionPolicy">Policy</Label>
            <Select
              value={config.evictionPolicy}
              onValueChange={(value) => updateConfig('evictionPolicy', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="lru">LRU (Least Recently Used)</SelectItem>
                <SelectItem value="lfu">LFU (Least Frequently Used)</SelectItem>
                <SelectItem value="fifo">FIFO (First In First Out)</SelectItem>
                <SelectItem value="random">Random</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Strategy for removing items when cache is full
            </p>
          </div>
        </div>

        {/* Advanced Settings */}
        <div className="space-y-4">
          <h4 className="font-medium">Advanced Settings</h4>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="compression">Enable Compression</Label>
              <p className="text-xs text-muted-foreground">
                Compress cached values to save memory
              </p>
            </div>
            <Switch
              id="compression"
              checked={config.compressionEnabled}
              onCheckedChange={(checked) => updateConfig('compressionEnabled', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="persistence">Enable Persistence</Label>
              <p className="text-xs text-muted-foreground">
                Persist cache to disk for recovery
              </p>
            </div>
            <Switch
              id="persistence"
              checked={config.persistenceEnabled}
              onCheckedChange={(checked) => updateConfig('persistenceEnabled', checked)}
            />
          </div>
        </div>

        {/* Save Button */}
        <Button onClick={handleSave} className="w-full">
          <Save className="w-4 h-4 mr-2" />
          Save Configuration
        </Button>

        {/* Current Config Summary */}
        <div className="p-3 bg-muted rounded-lg text-xs">
          <p className="font-medium mb-2">Current Configuration:</p>
          <div className="space-y-1 text-muted-foreground">
            <p>• Cache: {config.enabled ? 'Enabled' : 'Disabled'}</p>
            <p>• TTL: {config.defaultTTL}s</p>
            <p>• Max Memory: {config.maxMemory}MB</p>
            <p>• Max Keys: {config.maxKeys}</p>
            <p>• Eviction: {config.evictionPolicy.toUpperCase()}</p>
            <p>• Compression: {config.compressionEnabled ? 'On' : 'Off'}</p>
            <p>• Persistence: {config.persistenceEnabled ? 'On' : 'Off'}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
