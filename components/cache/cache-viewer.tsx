'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Eye, Search, Copy } from 'lucide-react'

export function CacheViewer() {
  const { toast } = useToast()
  const [key, setKey] = useState('')
  const [result, setResult] = useState<{
    found: boolean
    value?: string
    ttl?: string
    size?: string
    hits?: number
  } | null>(null)

  const handleLookup = () => {
    if (!key) {
      toast({
        title: 'Missing Key',
        description: 'Please enter a cache key',
        variant: 'destructive',
      })
      return
    }

    // Simulate cache lookup
    const mockData = {
      'product:123': {
        found: true,
        value: JSON.stringify({ id: 123, name: 'Aspirin 100mg', price: 9.99, stock: 450 }, null, 2),
        ttl: '3h 45m',
        size: '2.1 KB',
        hits: 245,
      },
      'customer:456': {
        found: true,
        value: JSON.stringify({ id: 456, name: 'John Doe', email: 'john@example.com' }, null, 2),
        ttl: '1h 20m',
        size: '1.8 KB',
        hits: 89,
      },
    }

    const data = mockData[key as keyof typeof mockData]
    
    if (data) {
      setResult(data)
      toast({
        title: '✅ Key Found',
        description: `Cache key "${key}" exists`,
      })
    } else {
      setResult({ found: false })
      toast({
        title: 'Key Not Found',
        description: `Cache key "${key}" does not exist`,
        variant: 'destructive',
      })
    }
  }

  const handleCopy = () => {
    if (result?.value) {
      navigator.clipboard.writeText(result.value)
      toast({
        title: 'Copied!',
        description: 'Value copied to clipboard',
      })
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="w-5 h-5" />
          Cache Viewer
        </CardTitle>
        <CardDescription>
          Look up and inspect individual cache keys
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Key Input */}
        <div className="space-y-2">
          <Label htmlFor="cacheKey">Cache Key</Label>
          <div className="flex gap-2">
            <Input
              id="cacheKey"
              placeholder="e.g., product:123 or customer:456"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
            />
            <Button onClick={handleLookup}>
              <Search className="w-4 h-4 mr-2" />
              Lookup
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Try: product:123 or customer:456
          </p>
        </div>

        {/* Result */}
        {result && (
          <div className="space-y-3">
            {result.found ? (
              <>
                {/* Metadata */}
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-green-500">Found</Badge>
                    <span className="text-sm font-medium">{key}</span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={handleCopy}>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">TTL</p>
                    <p className="font-semibold">{result.ttl}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Size</p>
                    <p className="font-semibold">{result.size}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs mb-1">Hits</p>
                    <p className="font-semibold">{result.hits}</p>
                  </div>
                </div>

                {/* Value */}
                <div>
                  <Label className="text-sm mb-2 block">Value</Label>
                  <pre className="text-xs bg-muted p-3 rounded overflow-auto max-h-96">
                    {result.value}
                  </pre>
                </div>
              </>
            ) : (
              <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 rounded-lg text-center">
                <Badge variant="destructive" className="mb-2">Not Found</Badge>
                <p className="text-sm text-muted-foreground">
                  The key "{key}" does not exist in cache
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
