'use client'

import { useState } from 'react'
import { djangoClient } from '@/lib/django-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { ForecastChart } from '@/components/ml/forecast-chart'
import { Brain, TrendingUp, Calendar, Package, Loader2, Download } from 'lucide-react'

interface ForecastResult {
  predictions: Array<{
    date: string
    demand: number
    confidence_lower: number
    confidence_upper: number
  }>
  accuracy: number
  model_version: string
  trained_at: string
}

export default function ForecastingPage() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [productId, setProductId] = useState('')
  const [periodDays, setPeriodDays] = useState('30')
  const [forecast, setForecast] = useState<ForecastResult | null>(null)

  const handleForecast = async () => {
    if (!productId) {
      toast({
        title: 'Error',
        description: 'Please enter a product ID',
        variant: 'destructive',
      })
      return
    }

    try {
      setLoading(true)
      const result = await djangoClient.predictDemand({
        product_id: productId,
        period_days: parseInt(periodDays),
        include_confidence: true,
      })

      setForecast(result)
      toast({
        title: '✅ Forecast Generated',
        description: `${result.predictions.length} predictions generated with ${(result.accuracy * 100).toFixed(1)}% accuracy`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to generate forecast',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const exportForecast = () => {
    if (!forecast) return

    const csv = [
      ['Date', 'Predicted Demand', 'Lower Bound', 'Upper Bound'],
      ...forecast.predictions.map(p => [
        p.date,
        p.demand.toString(),
        p.confidence_lower.toString(),
        p.confidence_upper.toString(),
      ]),
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `forecast-${productId}-${new Date().toISOString()}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Brain className="w-8 h-8" />
            Demand Forecasting
          </h1>
          <p className="text-muted-foreground">AI-powered demand predictions using ARIMA, Prophet, and LSTM</p>
        </div>
      </div>

      {/* Input Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Generate Forecast
          </CardTitle>
          <CardDescription>
            Enter product details to generate demand predictions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="productId">Product ID</Label>
              <Input
                id="productId"
                placeholder="prod_123"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="periodDays">Forecast Period (days)</Label>
              <Select value={periodDays} onValueChange={setPeriodDays}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">7 days</SelectItem>
                  <SelectItem value="14">14 days</SelectItem>
                  <SelectItem value="30">30 days</SelectItem>
                  <SelectItem value="60">60 days</SelectItem>
                  <SelectItem value="90">90 days</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={handleForecast} disabled={loading} className="w-full">
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4 mr-2" />
                    Generate Forecast
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {forecast && (
        <>
          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Model Accuracy</CardTitle>
                <Brain className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(forecast.accuracy * 100).toFixed(1)}%</div>
                <p className="text-xs text-muted-foreground">Ensemble model</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Predictions</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{forecast.predictions.length}</div>
                <p className="text-xs text-muted-foreground">{periodDays} days</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Demand</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Math.round(
                    forecast.predictions.reduce((sum, p) => sum + p.demand, 0) / forecast.predictions.length
                  )}
                </div>
                <p className="text-xs text-muted-foreground">units/day</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Model Version</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{forecast.model_version}</div>
                <p className="text-xs text-muted-foreground">
                  Trained {new Date(forecast.trained_at).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Chart */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Demand Forecast</CardTitle>
                  <CardDescription>
                    Predicted demand with confidence intervals
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={exportForecast}>
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ForecastChart data={forecast.predictions} />
            </CardContent>
          </Card>

          {/* Predictions Table */}
          <Card>
            <CardHeader>
              <CardTitle>Detailed Predictions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-96 overflow-y-auto">
                <table className="w-full">
                  <thead className="sticky top-0 bg-background">
                    <tr className="border-b">
                      <th className="text-left p-2">Date</th>
                      <th className="text-right p-2">Predicted Demand</th>
                      <th className="text-right p-2">Lower Bound</th>
                      <th className="text-right p-2">Upper Bound</th>
                      <th className="text-right p-2">Confidence Range</th>
                    </tr>
                  </thead>
                  <tbody>
                    {forecast.predictions.map((pred, index) => (
                      <tr key={index} className="border-b">
                        <td className="p-2">{new Date(pred.date).toLocaleDateString()}</td>
                        <td className="text-right p-2 font-medium">{Math.round(pred.demand)}</td>
                        <td className="text-right p-2 text-muted-foreground">
                          {Math.round(pred.confidence_lower)}
                        </td>
                        <td className="text-right p-2 text-muted-foreground">
                          {Math.round(pred.confidence_upper)}
                        </td>
                        <td className="text-right p-2 text-xs text-muted-foreground">
                          ±{Math.round((pred.confidence_upper - pred.confidence_lower) / 2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Empty State */}
      {!forecast && !loading && (
        <Card>
          <CardContent className="text-center py-12">
            <Brain className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Forecast Generated</h3>
            <p className="text-muted-foreground mb-4">
              Enter a product ID and select a forecast period to generate AI-powered demand predictions
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
