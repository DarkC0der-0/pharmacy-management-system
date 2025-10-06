'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { useToast } from '@/hooks/use-toast'
import { Trash2, AlertTriangle, Loader2 } from 'lucide-react'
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

export function CacheInvalidation() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [pattern, setPattern] = useState('')
  const [showConfirm, setShowConfirm] = useState(false)
  const [selectedNamespaces, setSelectedNamespaces] = useState<string[]>([])

  const namespaces = ['products', 'customers', 'orders', 'inventory', 'sessions']

  const handleInvalidatePattern = async () => {
    if (!pattern) {
      toast({
        title: 'Missing Pattern',
        description: 'Please enter a key pattern',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    toast({
      title: '✅ Cache Invalidated',
      description: `Keys matching "${pattern}" have been removed`,
    })
    
    setPattern('')
    setShowConfirm(false)
    setLoading(false)
  }

  const handleInvalidateNamespaces = async () => {
    if (selectedNamespaces.length === 0) {
      toast({
        title: 'No Selection',
        description: 'Please select at least one namespace',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    toast({
      title: '✅ Namespaces Cleared',
      description: `${selectedNamespaces.length} namespace(s) have been cleared`,
    })
    
    setSelectedNamespaces([])
    setLoading(false)
  }

  const handleFlushAll = async () => {
    setLoading(true)
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    toast({
      title: '✅ All Cache Cleared',
      description: 'Entire cache has been flushed',
    })
    
    setShowConfirm(false)
    setLoading(false)
  }

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2">
        {/* Pattern-based Invalidation */}
        <Card>
          <CardHeader>
            <CardTitle>Invalidate by Pattern</CardTitle>
            <CardDescription>Remove keys matching a specific pattern</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pattern">Key Pattern</Label>
              <Input
                id="pattern"
                placeholder="e.g., product:* or user:123:*"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Use * as wildcard (e.g., product:* matches all product keys)
              </p>
            </div>

            <Button
              onClick={() => setShowConfirm(true)}
              disabled={loading || !pattern}
              variant="destructive"
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Invalidating...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Invalidate Pattern
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Namespace-based Invalidation */}
        <Card>
          <CardHeader>
            <CardTitle>Invalidate by Namespace</CardTitle>
            <CardDescription>Clear entire namespaces</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <Label>Select Namespaces</Label>
              {namespaces.map(namespace => (
                <div key={namespace} className="flex items-center space-x-2">
                  <Checkbox
                    id={namespace}
                    checked={selectedNamespaces.includes(namespace)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedNamespaces([...selectedNamespaces, namespace])
                      } else {
                        setSelectedNamespaces(selectedNamespaces.filter(n => n !== namespace))
                      }
                    }}
                  />
                  <label htmlFor={namespace} className="text-sm cursor-pointer capitalize">
                    {namespace}
                  </label>
                </div>
              ))}
            </div>

            <Button
              onClick={handleInvalidateNamespaces}
              disabled={loading || selectedNamespaces.length === 0}
              variant="destructive"
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Clearing...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear Selected ({selectedNamespaces.length})
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Flush All */}
      <Card className="border-red-200 dark:border-red-900">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="w-5 h-5" />
            Danger Zone
          </CardTitle>
          <CardDescription>
            Flush entire cache - this action cannot be undone
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={() => setShowConfirm(true)}
            disabled={loading}
            variant="destructive"
            className="w-full"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Flush All Cache
          </Button>
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will invalidate cache keys. This action cannot be undone and may temporarily affect application performance.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={pattern ? handleInvalidatePattern : handleFlushAll}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
