'use client'

import { useState } from 'react'
import { djangoClient } from '@/lib/django-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Package, TrendingUp, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react'

interface OptimizationResult {
  product_id: string
  product_name?: string
  current_stock: number
  optimal_stock: number
  reorder_point: number
  order_quantity: number
  status: 'overstock' | 'optimal' | 'understock' | 'reorder'
}

interface InventoryOptimizationProps {
  productIds?: string[]
  autoLoad?: boolean
}

export function InventoryOptimization({ productIds = [], autoLoad = false }: InventoryOptimizationProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<OptimizationResult[]>([])

  const handleOptimize = async () => {
    try {
      setLoading(true)
      const params = productIds.length > 0 ? { product_ids: productIds } : {}
      const result = await djangoClient.optimizeInventory(params)

      setResults(result.recommendations)
      toast({
        title: '✅ Optimization Complete',
        description: `Analyzed ${result.recommendations.length} products`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to optimize inventory',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'overstock':
        return <Badge variant="destructive">Overstock</Badge>
      case 'understock':
        return <Badge className="bg-yellow-500">Understock</Badge>
      case 'reorder':
        return <Badge className="bg-orange-500">Reorder Now</Badge>
      case 'optimal':
        return <Badge className="bg-green-500">Optimal</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'overstock':
        return <AlertTriangle className="w-5 h-5 text-red-500" />
      case 'understock':
      case 'reorder':
        return <TrendingUp className="w-5 h-5 text-orange-500" />
      case 'optimal':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      default:
        return <Package className="w-5 h-5" />
    }
  }

  // Auto-load on mount if enabled
  useState(() => {
    if (autoLoad) {
      handleOptimize()
    }
  })

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Inventory Optimization
              </CardTitle>
              <CardDescription>
                AI-powered stock level recommendations using EOQ model
              </CardDescription>
            </div>
            <Button onClick={handleOptimize} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Optimizing...
                </>
              ) : (
                <>
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Optimize
                </>
              )}
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-3">
          {results.map((result) => (
            <Card key={result.product_id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    {getStatusIcon(result.status)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">
                          {result.product_name || result.product_id}
                        </h4>
                        {getStatusBadge(result.status)}
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3 text-sm">
                        <div>
                          <p className="text-muted-foreground">Current Stock</p>
                          <p className="font-semibold text-lg">{result.current_stock}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Optimal Stock</p>
                          <p className="font-semibold text-lg text-green-600">
                            {result.optimal_stock}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Reorder Point</p>
                          <p className="font-semibold text-lg text-orange-600">
                            {result.reorder_point}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Order Quantity</p>
                          <p className="font-semibold text-lg text-blue-600">
                            {result.order_quantity}
                          </p>
                        </div>
                      </div>

                      {/* Recommendation */}
                      <div className="mt-3 p-3 bg-muted rounded-lg">
                        <p className="text-sm">
                          {result.status === 'reorder' && (
                            <>
                              <strong>Action Required:</strong> Stock is below reorder point. 
                              Order {result.order_quantity} units immediately.
                            </>
                          )}
                          {result.status === 'understock' && (
                            <>
                              <strong>Warning:</strong> Stock is below optimal level. 
                              Consider ordering {result.order_quantity} units soon.
                            </>
                          )}
                          {result.status === 'overstock' && (
                            <>
                              <strong>Notice:</strong> Stock is above optimal level. 
                              Reduce orders until stock reaches {result.optimal_stock} units.
                            </>
                          )}
                          {result.status === 'optimal' && (
                            <>
                              <strong>Good:</strong> Stock levels are optimal. 
                              Reorder when stock reaches {result.reorder_point} units.
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {results.length === 0 && !loading && (
        <Card>
          <CardContent className="text-center py-8">
            <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-muted-foreground">
              Click "Optimize" to generate inventory recommendations
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
