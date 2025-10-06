'use client'

import { useJobPolling } from '@/hooks/use-job-polling'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Download,
  RefreshCw,
  Calendar,
  User,
  FileText,
} from 'lucide-react'

interface JobDetailsModalProps {
  jobId: string
  open: boolean
  onClose: () => void
}

export function JobDetailsModal({ jobId, open, onClose }: JobDetailsModalProps) {
  const { job, loading, refresh, isPolling } = useJobPolling({
    jobId,
    enabled: open,
    showToast: false,
  })

  if (loading || !job) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  const getStatusIcon = () => {
    switch (job.status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-gray-500" />
      case 'running':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />
    }
  }

  const getStatusBadge = () => {
    switch (job.status) {
      case 'pending':
        return <Badge variant="outline">Pending</Badge>
      case 'running':
        return <Badge className="bg-blue-500">Running</Badge>
      case 'completed':
        return <Badge className="bg-green-500">Completed</Badge>
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const getDuration = () => {
    if (!job.completed_at) return 'In progress...'
    const start = new Date(job.created_at)
    const end = new Date(job.completed_at)
    const diff = end.getTime() - start.getTime()
    const seconds = Math.floor(diff / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`
    }
    return `${seconds}s`
  }

  const downloadResult = () => {
    if (!job.result) return

    const blob = new Blob([JSON.stringify(job.result, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `job-${job.job_id}-result.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getStatusIcon()}
              <div>
                <DialogTitle>
                  {job.job_type.charAt(0).toUpperCase() + job.job_type.slice(1)} Job
                </DialogTitle>
                <DialogDescription>Job ID: {job.job_id}</DialogDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getStatusBadge()}
              <Button
                variant="outline"
                size="sm"
                onClick={refresh}
                disabled={!isPolling}
              >
                <RefreshCw className={`w-4 h-4 ${isPolling ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-120px)]">
          <div className="space-y-6 pr-4">
            {/* Progress */}
            {(job.status === 'running' || job.status === 'pending') && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Progress</span>
                  <span className="text-muted-foreground">{job.progress}%</span>
                </div>
                <Progress value={job.progress} className="h-2" />
              </div>
            )}

            {/* Job Information */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Job Information
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Type</p>
                  <p className="font-medium">{job.job_type}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="font-medium">{job.status}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Created At
                  </p>
                  <p className="text-sm">{formatDate(job.created_at)}</p>
                </div>
                {job.completed_at && (
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Completed At
                    </p>
                    <p className="text-sm">{formatDate(job.completed_at)}</p>
                  </div>
                )}
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Duration
                  </p>
                  <p className="text-sm">{getDuration()}</p>
                </div>
                {job.created_by && (
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <User className="w-3 h-3" />
                      Created By
                    </p>
                    <p className="text-sm">{job.created_by}</p>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Error Message */}
            {job.error_message && (
              <div className="space-y-2">
                <h3 className="font-semibold text-red-600 flex items-center gap-2">
                  <XCircle className="w-4 h-4" />
                  Error Details
                </h3>
                <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 rounded-lg">
                  <pre className="text-sm text-red-600 dark:text-red-400 whitespace-pre-wrap">
                    {job.error_message}
                  </pre>
                </div>
              </div>
            )}

            {/* Result */}
            {job.result && job.status === 'completed' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-green-600 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Result
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={downloadResult}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
                <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 rounded-lg">
                  <pre className="text-sm text-green-600 dark:text-green-400 whitespace-pre-wrap overflow-x-auto">
                    {JSON.stringify(job.result, null, 2)}
                  </pre>
                </div>
              </div>
            )}

            {/* Live Updates Indicator */}
            {isPolling && (job.status === 'pending' || job.status === 'running') && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Live updates enabled</span>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
