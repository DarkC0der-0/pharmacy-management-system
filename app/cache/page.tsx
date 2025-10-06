'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Database, TrendingUp, Zap, Settings } from 'lucide-react'
import { CacheStatistics } from '@/components/cache/cache-statistics'
import { CacheKeyBrowser } from '@/components/cache/cache-key-browser'
import { CacheInvalidation } from '@/components/cache/cache-invalidation'
import { CachePerformance } from '@/components/cache/cache-performance'
import { CacheWarming } from '@/components/cache/cache-warming'
import { CacheViewer } from '@/components/cache/cache-viewer'
import { CacheConfig } from '@/components/cache/cache-config'

export default function CachePage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Database className="w-8 h-8" />
          Cache Management
        </h1>
        <p className="text-muted-foreground">Monitor and manage application cache</p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Keys</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,284</div>
            <p className="text-xs text-muted-foreground">Across all namespaces</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hit Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94.5%</div>
            <p className="text-xs text-green-600">+2.3% from yesterday</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Memory Used</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">256 MB</div>
            <p className="text-xs text-muted-foreground">of 512 MB</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12ms</div>
            <p className="text-xs text-green-600">-3ms from yesterday</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="statistics">
        <TabsList>
          <TabsTrigger value="statistics">Statistics</TabsTrigger>
          <TabsTrigger value="viewer">Viewer</TabsTrigger>
          <TabsTrigger value="browser">Browser</TabsTrigger>
          <TabsTrigger value="invalidation">Invalidation</TabsTrigger>
          <TabsTrigger value="warming">Warming</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="config">Config</TabsTrigger>
        </TabsList>

        <TabsContent value="statistics" className="space-y-4 mt-4">
          <CacheStatistics />
        </TabsContent>

        <TabsContent value="viewer" className="space-y-4 mt-4">
          <CacheViewer />
        </TabsContent>

        <TabsContent value="browser" className="space-y-4 mt-4">
          <CacheKeyBrowser />
        </TabsContent>

        <TabsContent value="invalidation" className="space-y-4 mt-4">
          <CacheInvalidation />
        </TabsContent>

        <TabsContent value="warming" className="space-y-4 mt-4">
          <CacheWarming />
        </TabsContent>

        <TabsContent value="performance" className="space-y-4 mt-4">
          <CachePerformance />
        </TabsContent>

        <TabsContent value="config" className="space-y-4 mt-4">
          <CacheConfig />
        </TabsContent>
      </Tabs>
    </div>
  )
}
