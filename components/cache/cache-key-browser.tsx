'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { Search, Eye, Trash2, Copy, RefreshCw } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface CacheKey {
  key: string
  namespace: string
  value: string
  size: string
  ttl: string
  hits: number
}

const mockKeys: CacheKey[] = [
  { key: 'product:123', namespace: 'products', value: '{"id":123,"name":"Aspirin"}', size: '2.1 KB', ttl: '3h 45m', hits: 245 },
  { key: 'customer:456', namespace: 'customers', value: '{"id":456,"name":"John Doe"}', size: '1.8 KB', ttl: '1h 20m', hits: 89 },
  { key: 'order:789', namespace: 'orders', value: '{"id":789,"total":125.50}', size: '3.2 KB', ttl: '5h 10m', hits: 156 },
  { key: 'inventory:abc', namespace: 'inventory', value: '{"stock":450,"location":"A1"}', size: '1.5 KB', ttl: '2h 30m', hits: 312 },
]

export function CacheKeyBrowser() {
  const { toast } = useToast()
  const [keys, setKeys] = useState<CacheKey[]>(mockKeys)
  const [searchQuery, setSearchQuery] = useState('')
  const [namespaceFilter, setNamespaceFilter] = useState('all')
  const [selectedKey, setSelectedKey] = useState<CacheKey | null>(null)
  const [showValue, setShowValue] = useState(false)

  const filteredKeys = keys.filter(key => {
    const matchesSearch = key.key.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesNamespace = namespaceFilter === 'all' || key.namespace === namespaceFilter
    return matchesSearch && matchesNamespace
  })

  const handleDelete = (keyToDelete: string) => {
    setKeys(keys.filter(k => k.key !== keyToDelete))
    toast({
      title: 'Key Deleted',
      description: `Cache key "${keyToDelete}" has been removed`,
    })
  }

  const handleCopy = (value: string) => {
    navigator.clipboard.writeText(value)
    toast({
      title: 'Copied!',
      description: 'Value copied to clipboard',
    })
  }

  const handleRefresh = (key: CacheKey) => {
    toast({
      title: 'Key Refreshed',
      description: `TTL reset for "${key.key}"`,
    })
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Cache Key Browser</CardTitle>
          <CardDescription>Browse and manage cached keys</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search keys..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={namespaceFilter} onValueChange={setNamespaceFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Namespace" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Namespaces</SelectItem>
                <SelectItem value="products">Products</SelectItem>
                <SelectItem value="customers">Customers</SelectItem>
                <SelectItem value="orders">Orders</SelectItem>
                <SelectItem value="inventory">Inventory</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Keys List */}
          <div className="space-y-2">
            {filteredKeys.map(key => (
              <div key={key.key} className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <code className="text-sm font-mono bg-muted px-2 py-1 rounded">{key.key}</code>
                    <Badge variant="outline">{key.namespace}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedKey(key)
                        setShowValue(true)
                      }}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(key.value)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRefresh(key)}
                    >
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(key.key)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Size: {key.size}</span>
                  <span>•</span>
                  <span>TTL: {key.ttl}</span>
                  <span>•</span>
                  <span>Hits: {key.hits}</span>
                </div>
              </div>
            ))}
          </div>

          {filteredKeys.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No keys found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Value Viewer Dialog */}
      <Dialog open={showValue} onOpenChange={setShowValue}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Cache Value</DialogTitle>
          </DialogHeader>
          {selectedKey && (
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium mb-1">Key</p>
                <code className="text-sm bg-muted p-2 rounded block">{selectedKey.key}</code>
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Value</p>
                <pre className="text-xs bg-muted p-3 rounded overflow-auto max-h-96">
                  {JSON.stringify(JSON.parse(selectedKey.value), null, 2)}
                </pre>
              </div>
              <div className="flex gap-4 text-sm">
                <span><strong>Size:</strong> {selectedKey.size}</span>
                <span><strong>TTL:</strong> {selectedKey.ttl}</span>
                <span><strong>Hits:</strong> {selectedKey.hits}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
