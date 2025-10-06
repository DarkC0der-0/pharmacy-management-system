'use client'

import { useState } from 'react'
import { djangoClient } from '@/lib/django-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import { JobDetailsModal } from './job-details-modal'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Mail,
  MessageSquare,
  FileText,
  Download,
  Brain,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  MoreVertical,
  RotateCcw,
  Trash2,
  Eye,
} from 'lucide-react'

interface Job {
  job_id: string
  job_type: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  progress: number
  result?: any
  error_message?: string
  created_at: string
  completed_at?: string
  created_by: string
}

interface JobCardProps {
  job: Job
  onUpdate: () => void
}

export function JobCard({ job, onUpdate }: JobCardProps) {
  const { toast } = useToast()
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  const getJobIcon = (type: string) => {
    switch (type) {
      case 'email':
        return <Mail className="w-5 h-5" />
      case 'sms':
        return <MessageSquare className="w-5 h-5" />
      case 'report':
        return <FileText className="w-5 h-5" />
      case 'export':
        return <Download className="w-5 h-5" />
      case 'ml':
        return <Brain className="w-5 h-5" />
      default:
        return <Clock className="w-5 h-5" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>
      case 'running':
        return <Badge className="bg-blue-500"><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Running</Badge>
      case 'completed':
        return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" /> Completed</Badge>
      case 'failed':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" /> Failed</Badge>
      default:
        return null
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  const getDuration = () => {
    if (!job.completed_at) return null
    const start = new Date(job.created_at)
    const end = new Date(job.completed_at)
    const diff = end.getTime() - start.getTime()
    const seconds = Math.floor(diff / 1000)
    const minutes = Math.floor(seconds / 60)
    
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`
    }
    return `${seconds}s`
  }

  const handleCancel = async () => {
    try {
      setActionLoading(true)
      await djangoClient.cancelJob(job.job_id)
      toast({
        title: 'Job Cancelled',
        description: `Job ${job.job_id} has been cancelled`,
      })
      onUpdate()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to cancel job',
        variant: 'destructive',
      })
    } finally {
      setActionLoading(false)
      setShowCancelDialog(false)
    }
  }

  const handleRetry = async () => {
    try {
      setActionLoading(true)
      // TODO: Implement retry logic
      toast({
        title: 'Job Retried',
        description: `Job ${job.job_id} has been queued for retry`,
      })
      onUpdate()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to retry job',
        variant: 'destructive',
      })
    } finally {
      setActionLoading(false)
    }
  }

  const handleDelete = async () => {
    try {
      setActionLoading(true)
      // TODO: Implement delete logic
      toast({
        title: 'Job Deleted',
        description: `Job ${job.job_id} has been deleted`,
      })
      onUpdate()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete job',
        variant: 'destructive',
      })
    } finally {
      setActionLoading(false)
      setShowDeleteDialog(false)
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-lg">
                {getJobIcon(job.job_type)}
              </div>
              <div>
                <CardTitle className="text-lg">
                  {job.job_type.charAt(0).toUpperCase() + job.job_type.slice(1)} Job
                </CardTitle>
                <CardDescription>
                  ID: {job.job_id} • Created {formatDate(job.created_at)}
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getStatusBadge(job.status)}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setShowDetailsModal(true)}>
                    <Eye className="w-4 h-4 mr-2" />
                    View Details
                  </DropdownMenuItem>
                  {job.status === 'failed' && (
                    <DropdownMenuItem onClick={handleRetry}>
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Retry
                    </DropdownMenuItem>
                  )}
                  {(job.status === 'pending' || job.status === 'running') && (
                    <DropdownMenuItem onClick={() => setShowCancelDialog(true)}>
                      <XCircle className="w-4 h-4 mr-2" />
                      Cancel
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={() => setShowDeleteDialog(true)}
                    className="text-red-600"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Progress Bar */}
          {(job.status === 'running' || job.status === 'pending') && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">{job.progress}%</span>
              </div>
              <Progress value={job.progress} />
            </div>
          )}

          {/* Duration */}
          {job.completed_at && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>Completed in {getDuration()}</span>
            </div>
          )}

          {/* Error Message */}
          {job.error_message && (
            <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">
                <strong>Error:</strong> {job.error_message}
              </p>
            </div>
          )}

          {/* Result */}
          {job.result && job.status === 'completed' && (
            <div className="p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 rounded-lg">
              <p className="text-sm text-green-600 dark:text-green-400">
                <strong>Result:</strong> {JSON.stringify(job.result)}
              </p>
            </div>
          )}

          {/* Metadata */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>Created by: {job.created_by}</span>
          </div>
        </CardContent>
      </Card>

      {/* Cancel Dialog */}
      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Job?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this job? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>No, keep it</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancel} disabled={actionLoading}>
              {actionLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Yes, cancel job
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Job?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this job? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={actionLoading}>
              {actionLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Details Modal */}
      <JobDetailsModal
        jobId={job.job_id}
        open={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
      />
    </>
  )
}
