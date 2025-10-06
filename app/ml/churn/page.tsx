'use client'

import { useState } from 'react'
import { djangoClient } from '@/lib/django-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import { AlertTriangle, TrendingDown, Lightbulb, Loader2, Mail, MessageSquare } from 'lucide-react'

interface ChurnPrediction {
  churn_probability: number
  risk_level: 'low' | 'medium' | 'high'
  factors: Array<{
    factor: string
    impact: number
  }>
  recommendations: string[]
}

export default function ChurnPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [customerId, setCustomerId] = useState('')
  const [prediction, setPrediction] = useState<ChurnPrediction | null>(null)

  const handlePredict = async () => {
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
      const result = await djangoClient.predictChurn(customerId)

      setPrediction(result)
      toast({
        title: '✅ Prediction Complete',
        description: `Customer has ${result.risk_level} churn risk`,
        variant: result.risk_level === 'high' ? 'destructive' : 'default',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to predict churn',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high':
        return 'bg-red-500'
      case 'medium':
        return 'bg-yellow-500'
      case 'low':
        return 'bg-green-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'high':
        return <AlertTriangle className="w-5 h-5 text-red-500" />
      case 'medium':
        return <TrendingDown className="w-5 h-5 text-yellow-500" />
      case 'low':
        return <Lightbulb className="w-5 h-5 text-green-500" />
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <AlertTriangle className="w-8 h-8" />
          Customer Churn Prediction
        </h1>
        <p className="text-muted-foreground">Predict customer churn risk using Random Forest ML model</p>
      </div>

      {/* Input Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Predict Churn Risk
          </CardTitle>
          <CardDescription>
            Enter customer ID to analyze churn probability
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="customerId">Customer ID</Label>
              <Input
                id="customerId"
                placeholder="cust_123"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handlePredict} disabled={loading} className="w-full">
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Predict Churn
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {prediction && (
        <>
          {/* Risk Overview */}
          <Card className={prediction.risk_level === 'high' ? 'border-red-500' : ''}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getRiskIcon(prediction.risk_level)}
                  <div>
                    <CardTitle>Churn Risk Assessment</CardTitle>
                    <CardDescription>
                      Customer ID: {customerId}
                    </CardDescription>
                  </div>
                </div>
                <Badge className={getRiskColor(prediction.risk_level)}>
                  {prediction.risk_level.toUpperCase()} RISK
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Churn Probability</span>
                  <span className="text-2xl font-bold">
                    {(prediction.churn_probability * 100).toFixed(1)}%
                  </span>
                </div>
                <Progress value={prediction.churn_probability * 100} className="h-3" />
              </div>

              {prediction.risk_level === 'high' && (
                <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                    ⚠️ High churn risk detected! Immediate action recommended.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Contributing Factors */}
          <Card>
            <CardHeader>
              <CardTitle>Contributing Factors</CardTitle>
              <CardDescription>
                Factors influencing churn probability (sorted by impact)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {prediction.factors
                  .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact))
                  .map((factor, index) => (
                    <div key={index} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{factor.factor}</span>
                        <span className={factor.impact > 0 ? 'text-red-600' : 'text-green-600'}>
                          {factor.impact > 0 ? '+' : ''}{(factor.impact * 100).toFixed(1)}%
                        </span>
                      </div>
                      <Progress
                        value={Math.abs(factor.impact) * 100}
                        className={`h-2 ${factor.impact > 0 ? 'bg-red-100' : 'bg-green-100'}`}
                      />
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5" />
                Retention Recommendations
              </CardTitle>
              <CardDescription>
                Suggested actions to reduce churn risk
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {prediction.recommendations.map((rec, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 bg-muted rounded-lg"
                  >
                    <div className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <p className="text-sm flex-1">{rec}</p>
                  </div>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="mt-6 pt-6 border-t">
                <h4 className="font-semibold mb-3">Quick Actions</h4>
                <div className="flex gap-2">
                  <Button size="sm">
                    <Mail className="w-4 h-4 mr-2" />
                    Send Retention Email
                  </Button>
                  <Button size="sm" variant="outline">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Send SMS Offer
                  </Button>
                  <Button size="sm" variant="outline">
                    Schedule Call
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Empty State */}
      {!prediction && !loading && (
        <Card>
          <CardContent className="text-center py-12">
            <AlertTriangle className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Prediction Yet</h3>
            <p className="text-muted-foreground mb-4">
              Enter a customer ID to analyze churn risk using our Random Forest ML model
            </p>
            <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
              <div>Recency Analysis</div>
              <div>•</div>
              <div>Frequency Patterns</div>
              <div>•</div>
              <div>Monetary Value</div>
              <div>•</div>
              <div>Engagement Metrics</div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
