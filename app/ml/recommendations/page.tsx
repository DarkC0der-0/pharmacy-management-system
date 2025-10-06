'use client'

import { useState } from 'react'
import { djangoClient } from '@/lib/django-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Sparkles, ShoppingCart, TrendingUp, Star, Loader2, Package } from 'lucide-react'

interface Recommendation {
  product_id: string
  name: string
  score: number
  reason: string
  price?: number
  category?: string
}

export default function RecommendationsPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [customerId, setCustomerId] = useState('')
  const [limit, setLimit] = useState('10')
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])

  const handleGetRecommendations = async () => {
    if (!customerId) {
      toast({
        title: 'Error',
        description: 'Please enter a customer ID',
        variant: 'destructive',
      })
      return
    }

    try {
      setLoading(true)
      const result = await djangoClient.getRecommendations({
        customer_id: customerId,
        limit: parseInt(limit),
      })

      setRecommendations(result.recommendations)
      toast({
        title: '✅ Recommendations Generated',
        description: `Found ${result.recommendations.length} personalized recommendations`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to get recommendations',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return 'bg-green-500'
    if (score >= 0.6) return 'bg-blue-500'
    if (score >= 0.4) return 'bg-yellow-500'
    return 'bg-gray-500'
  }

  const getReasonIcon = (reason: string) => {
    if (reason.includes('bought together')) return <ShoppingCart className="w-4 h-4" />
    if (reason.includes('similar')) return <Package className="w-4 h-4" />
    if (reason.includes('trending')) return <TrendingUp className="w-4 h-4" />
    return <Star className="w-4 h-4" />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Sparkles className="w-8 h-8" />
          Product Recommendations
        </h1>
        <p className="text-muted-foreground">AI-powered personalized product recommendations</p>
      </div>

      {/* Input Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            Generate Recommendations
          </CardTitle>
          <CardDescription>
            Enter customer ID to get personalized product recommendations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="customerId">Customer ID</Label>
              <Input
                id="customerId"
                placeholder="cust_123"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="limit">Number of Recommendations</Label>
              <Input
                id="limit"
                type="number"
                min="1"
                max="50"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleGetRecommendations} disabled={loading} className="w-full">
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Get Recommendations
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {recommendations.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {recommendations.map((rec, index) => (
            <Card key={rec.product_id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{rec.name || rec.product_id}</CardTitle>
                    <CardDescription className="mt-1">
                      {rec.category && (
                        <Badge variant="outline" className="text-xs">
                          {rec.category}
                        </Badge>
                      )}
                    </CardDescription>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge className={getScoreColor(rec.score)}>
                      {(rec.score * 100).toFixed(0)}%
                    </Badge>
                    <div className="text-xs text-muted-foreground">
                      #{index + 1}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Reason */}
                <div className="flex items-start gap-2 text-sm">
                  {getReasonIcon(rec.reason)}
                  <span className="text-muted-foreground">{rec.reason}</span>
                </div>

                {/* Price */}
                {rec.price && (
                  <div className="text-lg font-bold">
                    ${rec.price.toFixed(2)}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  <Button size="sm" className="flex-1">
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Add to Cart
                  </Button>
                  <Button size="sm" variant="outline">
                    View
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {recommendations.length === 0 && !loading && (
        <Card>
          <CardContent className="text-center py-12">
            <Sparkles className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Recommendations Yet</h3>
            <p className="text-muted-foreground mb-4">
              Enter a customer ID to generate personalized product recommendations using our hybrid ML model
            </p>
            <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <ShoppingCart className="w-4 h-4" />
                <span>Collaborative Filtering</span>
              </div>
              <div className="flex items-center gap-1">
                <Package className="w-4 h-4" />
                <span>Content-Based</span>
              </div>
              <div className="flex items-center gap-1">
                <TrendingUp className="w-4 h-4" />
                <span>Trending Items</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
