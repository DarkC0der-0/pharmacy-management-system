'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Key, Plus, Copy, Trash2, Eye, EyeOff, RefreshCw } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface ApiKey {
  id: string
  name: string
  key: string
  createdAt: string
  lastUsed?: string
  permissions: string[]
}

export function ApiKeyManager() {
  const { toast } = useToast()
  const [keys, setKeys] = useState<ApiKey[]>([
    {
      id: '1',
      name: 'Production API',
      key: 'sk_live_abc123...xyz789',
      createdAt: '2024-01-15',
      lastUsed: '2 hours ago',
      permissions: ['read', 'write']
    },
    {
      id: '2',
      name: 'Development API',
      key: 'sk_test_def456...uvw012',
      createdAt: '2024-01-10',
      lastUsed: '1 day ago',
      permissions: ['read']
    },
  ])
  const [showKey, setShowKey] = useState<Record<string, boolean>>({})
  const [keyToDelete, setKeyToDelete] = useState<ApiKey | null>(null)
  const [newKeyName, setNewKeyName] = useState('')

  const handleCreateKey = () => {
    if (!newKeyName) {
      toast({
        title: 'Missing Name',
        description: 'Please enter a name for the API key',
        variant: 'destructive',
      })
      return
    }

    const newKey: ApiKey = {
      id: Date.now().toString(),
      name: newKeyName,
      key: `sk_live_${Math.random().toString(36).substring(2, 15)}`,
      createdAt: new Date().toISOString(),
      permissions: ['read', 'write'],
    }

    setKeys([...keys, newKey])
    setNewKeyName('')
    toast({
      title: '✅ API Key Created',
      description: 'Your new API key has been generated. Make sure to copy it now!',
    })
  }

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key)
    toast({
      title: 'Copied!',
      description: 'API key copied to clipboard',
    })
  }

  const handleDeleteKey = () => {
    if (!keyToDelete) return
    setKeys(keys.filter(k => k.id !== keyToDelete.id))
    toast({
      title: 'API Key Deleted',
      description: `${keyToDelete.name} has been deleted`,
    })
    setKeyToDelete(null)
  }

  const handleRotateKey = (id: string) => {
    setKeys(keys.map(k => 
      k.id === id 
        ? { ...k, key: `sk_live_${Math.random().toString(36).substring(2, 15)}` }
        : k
    ))
    toast({
      title: 'Key Rotated',
      description: 'A new API key has been generated',
    })
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="w-5 h-5" />
            API Key Management
          </CardTitle>
          <CardDescription>
            Create and manage API keys for external integrations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Create New Key */}
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                placeholder="Enter key name (e.g., Production API)"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
              />
            </div>
            <Button onClick={handleCreateKey}>
              <Plus className="w-4 h-4 mr-2" />
              Create Key
            </Button>
          </div>

          {/* Existing Keys */}
          <div className="space-y-3">
            {keys.map(key => (
              <div key={key.id} className="p-4 border rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">{key.name}</h4>
                    <p className="text-xs text-muted-foreground">
                      Created: {new Date(key.createdAt).toLocaleDateString()}
                      {key.lastUsed && ` • Last used: ${key.lastUsed}`}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {key.permissions.map(perm => (
                      <Badge key={perm} variant="outline" className="text-xs">
                        {perm}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 font-mono text-sm bg-muted p-2 rounded">
                    {showKey[key.id] ? key.key : '••••••••••••••••••••'}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowKey({ ...showKey, [key.id]: !showKey[key.id] })}
                  >
                    {showKey[key.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopyKey(key.key)}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRotateKey(key.id)}
                  >
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setKeyToDelete(key)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {keys.length === 0 && (
            <div className="text-center py-8">
              <Key className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-muted-foreground">No API keys created yet</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation */}
      <AlertDialog open={!!keyToDelete} onOpenChange={() => setKeyToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete API Key?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{keyToDelete?.name}"? This action cannot be undone and will break any integrations using this key.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteKey}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
