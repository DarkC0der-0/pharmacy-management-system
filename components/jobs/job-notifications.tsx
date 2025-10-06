'use client'

import { useEffect } from 'react'
import { useJobPolling } from '@/hooks/use-job-polling'
import { useToast } from '@/hooks/use-toast'
import { CheckCircle, XCircle, Loader2 } from 'lucide-react'

interface JobNotificationsProps {
  jobIds: string[]
  onJobComplete?: (jobId: string) => void
  onJobFailed?: (jobId: string) => void
}

/**
 * Component to show notifications for background jobs
 * Can be placed in layout to monitor jobs globally
 */
export function JobNotifications({ jobIds, onJobComplete, onJobFailed }: JobNotificationsProps) {
  const { toast } = useToast()

  // Monitor each job
  jobIds.forEach(jobId => {
    useJobPolling({
      jobId,
      showToast: true,
      onComplete: (job) => {
        onJobComplete?.(job.job_id)
        
        // Show desktop notification if supported
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Job Completed', {
            body: `${job.job_type} job finished successfully`,
            icon: '/icon.png',
          })
        }
      },
      onError: (job) => {
        onJobFailed?.(job.job_id)
        
        // Show desktop notification if supported
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Job Failed', {
            body: `${job.job_type} job failed: ${job.error_message}`,
            icon: '/icon.png',
          })
        }
      },
    })
  })

  return null
}

/**
 * Request desktop notification permission
 */
export function useDesktopNotifications() {
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])
}

/**
 * Hook to show job completion notification
 */
export function useJobNotification(jobId: string | null) {
  const { toast } = useToast()

  useJobPolling({
    jobId: jobId || '',
    enabled: !!jobId,
    showToast: false, // We'll handle it manually
    onComplete: (job) => {
      toast({
        title: (
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span>Job Completed</span>
          </div>
        ) as any,
        description: `${job.job_type} job finished successfully`,
      })
    },
    onError: (job) => {
      toast({
        title: (
          <div className="flex items-center gap-2">
            <XCircle className="w-5 h-5 text-red-500" />
            <span>Job Failed</span>
          </div>
        ) as any,
        description: job.error_message || 'Job failed to complete',
        variant: 'destructive',
      })
    },
    onProgress: (job) => {
      // Optional: Show progress toast
      if (job.progress % 25 === 0) { // Every 25%
        toast({
          title: (
            <div className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Job Progress</span>
            </div>
          ) as any,
          description: `${job.job_type} job is ${job.progress}% complete`,
        })
      }
    },
  })
}
