'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { useToast } from '@/hooks/use-toast'
import { Download, FileText, Loader2 } from 'lucide-react'

export function ExportAnalytics() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [format, setFormat] = useState('csv')
  const [period, setPeriod] = useState('30d')
  const [includeCharts, setIncludeCharts] = useState(false)
  const [selectedMetrics, setSelectedMetrics] = useState({
    sales: true,
    inventory: true,
    customers: true,
    revenue: true,
  })

  const handleExport = async () => {
    try {
      setLoading(true)

      // Simulate export
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Generate mock data
      const data = {
        period,
        metrics: Object.keys(selectedMetrics).filter(key => selectedMetrics[key as keyof typeof selectedMetrics]),
        includeCharts,
        exportedAt: new Date().toISOString(),
      }

      // Create file
      const content = format === 'json' 
        ? JSON.stringify(data, null, 2)
        : Object.entries(data).map(([key, value]) => `${key},${value}`).join('\n')

      const blob = new Blob([content], { type: format === 'json' ? 'application/json' : 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `analytics-export-${period}.${format}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      toast({
        title: '✅ Export Complete',
        description: `Analytics data exported as ${format.toUpperCase()}`,
      })
    } catch (error) {
      toast({
        title: 'Export Failed',
        description: 'Failed to export analytics data',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Export Analytics Data
        </CardTitle>
        <CardDescription>
          Download analytics reports in various formats
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Format Selection */}
        <div className="space-y-2">
          <Label>Export Format</Label>
          <Select value={format} onValueChange={setFormat}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="csv">CSV (Comma Separated)</SelectItem>
              <SelectItem value="json">JSON</SelectItem>
              <SelectItem value="excel">Excel (XLSX)</SelectItem>
              <SelectItem value="pdf">PDF Report</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Period Selection */}
        <div className="space-y-2">
          <Label>Time Period</Label>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
              <SelectItem value="all">All time</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Metrics Selection */}
        <div className="space-y-3">
          <Label>Include Metrics</Label>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="sales"
                checked={selectedMetrics.sales}
                onCheckedChange={(checked) => 
                  setSelectedMetrics(prev => ({ ...prev, sales: checked as boolean }))
                }
              />
              <label htmlFor="sales" className="text-sm cursor-pointer">
                Sales Data
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="inventory"
                checked={selectedMetrics.inventory}
                onCheckedChange={(checked) => 
                  setSelectedMetrics(prev => ({ ...prev, inventory: checked as boolean }))
                }
              />
              <label htmlFor="inventory" className="text-sm cursor-pointer">
                Inventory Analytics
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="customers"
                checked={selectedMetrics.customers}
                onCheckedChange={(checked) => 
                  setSelectedMetrics(prev => ({ ...prev, customers: checked as boolean }))
                }
              />
              <label htmlFor="customers" className="text-sm cursor-pointer">
                Customer Analytics
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="revenue"
                checked={selectedMetrics.revenue}
                onCheckedChange={(checked) => 
                  setSelectedMetrics(prev => ({ ...prev, revenue: checked as boolean }))
                }
              />
              <label htmlFor="revenue" className="text-sm cursor-pointer">
                Revenue & Profit
              </label>
            </div>
          </div>
        </div>

        {/* Include Charts */}
        {(format === 'pdf' || format === 'excel') && (
          <div className="flex items-center space-x-2">
            <Checkbox
              id="charts"
              checked={includeCharts}
              onCheckedChange={(checked) => setIncludeCharts(checked as boolean)}
            />
            <label htmlFor="charts" className="text-sm cursor-pointer">
              Include charts and visualizations
            </label>
          </div>
        )}

        {/* Export Button */}
        <Button onClick={handleExport} disabled={loading} className="w-full">
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
