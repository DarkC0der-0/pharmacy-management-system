import { useState, useEffect, useCallback, useRef } from 'react'
import { djangoClient } from '@/lib/django-client'
import { useToast } from '@/hooks/use-toast'

interface Job {
  job_id: string
  job_type: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  progress: number
  result?: any
  error_message?: string
  created_at: string
  completed_at?: string
  created_by?: string
}

interface UseJobPollingOptions {
  jobId: string
  onComplete?: (job: Job) => void
  onError?: (job: Job) => void
  onProgress?: (job: Job) => void
  interval?: number
  enabled?: boolean
  showToast?: boolean
}

/**
 * Hook to poll job status and get real-time updates
 */
export function useJobPolling({
  jobId,
  onComplete,
  onError,
  onProgress,
  interval = 2000,
  enabled = true,
  showToast = true,
}: UseJobPollingOptions) {
  const { toast } = useToast()
  const [job, setJob] = useState<Job | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const previousStatusRef = useRef<string | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const fetchJobStatus = useCallback(async () => {
    try {
      const status = await djangoClient.getJobStatus(jobId)
      setJob(status)
      setError(null)

      // Check for status changes
      if (previousStatusRef.current !== status.status) {
        // Job completed
        if (status.status === 'completed') {
          if (showToast) {
            toast({
              title: '✅ Job Completed',
              description: `${status.job_type} job finished successfully`,
            })
          }
          onComplete?.(status)
        }

        // Job failed
        if (status.status === 'failed') {
          if (showToast) {
            toast({
              title: '❌ Job Failed',
              description: status.error_message || 'Job failed to complete',
              variant: 'destructive',
            })
          }
          onError?.(status)
        }

        // Job started running
        if (status.status === 'running' && previousStatusRef.current === 'pending') {
          if (showToast) {
            toast({
              title: '🔄 Job Started',
              description: `${status.job_type} job is now running`,
            })
          }
        }

        previousStatusRef.current = status.status
      }

      // Progress update
      if (status.status === 'running') {
        onProgress?.(status)
      }

      setLoading(false)

      // Stop polling if job is completed or failed
      if (status.status === 'completed' || status.status === 'failed') {
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
          intervalRef.current = null
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch job status')
      setLoading(false)
    }
  }, [jobId, onComplete, onError, onProgress, showToast, toast])

  useEffect(() => {
    if (!enabled) return

    // Initial fetch
    fetchJobStatus()

    // Set up polling
    intervalRef.current = setInterval(fetchJobStatus, interval)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [enabled, fetchJobStatus, interval])

  const refresh = useCallback(() => {
    fetchJobStatus()
  }, [fetchJobStatus])

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const startPolling = useCallback(() => {
    if (!intervalRef.current) {
      intervalRef.current = setInterval(fetchJobStatus, interval)
    }
  }, [fetchJobStatus, interval])

  return {
    job,
    loading,
    error,
    isPolling: intervalRef.current !== null,
    refresh,
    stopPolling,
    startPolling,
  }
}

/**
 * Hook to poll multiple jobs
 */
export function useMultiJobPolling(jobIds: string[], options?: {
  interval?: number
  onComplete?: (job: Job) => void
  onError?: (job: Job) => void
}) {
  const [jobs, setJobs] = useState<Record<string, Job>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAllJobs = async () => {
      try {
        const statuses = await Promise.all(
          jobIds.map(id => djangoClient.getJobStatus(id))
        )

        const jobsMap: Record<string, Job> = {}
        statuses.forEach(job => {
          jobsMap[job.job_id] = job
        })

        setJobs(jobsMap)
        setLoading(false)
      } catch (error) {
        console.error('Failed to fetch jobs:', error)
        setLoading(false)
      }
    }

    if (jobIds.length > 0) {
      fetchAllJobs()
      const interval = setInterval(fetchAllJobs, options?.interval || 5000)
      return () => clearInterval(interval)
    }
  }, [jobIds, options?.interval])

  return { jobs, loading }
}
