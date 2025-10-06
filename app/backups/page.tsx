'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { HardDrive, Clock, CheckCircle, AlertTriangle } from 'lucide-react'
import { BackupHistory } from '@/components/backups/backup-history'
import { BackupScheduler } from '@/components/backups/backup-scheduler'
import { RestoreManager } from '@/components/backups/restore-manager'
import { BackupConfig } from '@/components/backups/backup-config'
import { StorageSelector } from '@/components/backups/storage-selector'
import { BackupVerification } from '@/components/backups/backup-verification'
import { BackupMonitor } from '@/components/backups/backup-monitor'

export default function BackupsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <HardDrive className="w-8 h-8" />
          Backup Management
        </h1>
        <p className="text-muted-foreground">Manage database backups and restores</p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Backups</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">47</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Backup</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2h ago</div>
            <p className="text-xs text-green-600">Successful</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">98.5%</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Size</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12.4 GB</div>
            <p className="text-xs text-muted-foreground">All backups</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="monitor">
        <TabsList>
          <TabsTrigger value="monitor">Monitor</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="scheduler">Scheduler</TabsTrigger>
          <TabsTrigger value="restore">Restore</TabsTrigger>
          <TabsTrigger value="storage">Storage</TabsTrigger>
          <TabsTrigger value="verification">Verification</TabsTrigger>
          <TabsTrigger value="config">Config</TabsTrigger>
        </TabsList>

        <TabsContent value="monitor" className="space-y-4 mt-4">
          <BackupMonitor />
        </TabsContent>

        <TabsContent value="history" className="space-y-4 mt-4">
          <BackupHistory />
        </TabsContent>

        <TabsContent value="scheduler" className="space-y-4 mt-4">
          <BackupScheduler />
        </TabsContent>

        <TabsContent value="restore" className="space-y-4 mt-4">
          <RestoreManager />
        </TabsContent>

        <TabsContent value="storage" className="space-y-4 mt-4">
          <StorageSelector />
        </TabsContent>

        <TabsContent value="verification" className="space-y-4 mt-4">
          <BackupVerification />
        </TabsContent>

        <TabsContent value="config" className="space-y-4 mt-4">
          <BackupConfig />
        </TabsContent>
      </Tabs>
    </div>
  )
}
