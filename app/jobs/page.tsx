'use client'

import { useState, useEffect } from 'react'
import { djangoClient } from '@/lib/django-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { JobCard } from '@/components/jobs/job-card'
import { JobCreator } from '@/components/jobs/job-creator'
import { 
  Briefcase, 
  Plus, 
  RefreshCw, 
  Search,
  Filter,
  Clock,
  CheckCircle,
  XCircle,
  Loader2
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

export default function JobsPage() {
  const { toast } = useToast()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [showCreator, setShowCreator] = useState(false)

  // Fetch jobs
  const fetchJobs = async () => {
    try {
      setRefreshing(true)
      // TODO: Implement actual API call when Django endpoint is ready
      // const response = await djangoClient.getJobs({ status: statusFilter, type: typeFilter })
      
      // Mock data for now
      const mockJobs: Job[] = [
        {
          job_id: '1',
          job_type: 'email',
          status: 'completed',
          progress: 100,
          created_at: new Date().toISOString(),
          completed_at: new Date().toISOString(),
          created_by: 'admin',
        },
        {
          job_id: '2',
          job_type: 'report',
          status: 'running',
          progress: 65,
          created_at: new Date().toISOString(),
          created_by: 'admin',
        },
        {
          job_id: '3',
          job_type: 'export',
          status: 'pending',
          progress: 0,
          created_at: new Date().toISOString(),
          created_by: 'admin',
        },
      ]
      
      setJobs(mockJobs)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch jobs',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchJobs()
    
    // Poll for updates every 5 seconds
    const interval = setInterval(fetchJobs, 5000)
    return () => clearInterval(interval)
  }, [statusFilter, typeFilter])

  // Filter jobs
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.job_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.job_type.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || job.status === statusFilter
    const matchesType = typeFilter === 'all' || job.job_type === typeFilter
    
    return matchesSearch && matchesStatus && matchesType
  })

  // Group jobs by status
  const pendingJobs = filteredJobs.filter(j => j.status === 'pending')
  const runningJobs = filteredJobs.filter(j => j.status === 'running')
  const completedJobs = filteredJobs.filter(j => j.status === 'completed')
  const failedJobs = filteredJobs.filter(j => j.status === 'failed')

  const getStatusCount = (status: string) => {
    return jobs.filter(j => j.status === status).length
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Briefcase className="w-8 h-8" />
            Background Jobs
          </h1>
          <p className="text-muted-foreground">Manage and monitor background tasks</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchJobs}
            disabled={refreshing}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={() => setShowCreator(true)}>
            <Plus className="w-4 h-4 mr-2" />
            New Job
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getStatusCount('pending')}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Running</CardTitle>
            <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getStatusCount('running')}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getStatusCount('completed')}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getStatusCount('failed')}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search jobs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="running">Running</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="sms">SMS</SelectItem>
                <SelectItem value="report">Report</SelectItem>
                <SelectItem value="export">Export</SelectItem>
                <SelectItem value="ml">ML Prediction</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Jobs List */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">
            All ({filteredJobs.length})
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({pendingJobs.length})
          </TabsTrigger>
          <TabsTrigger value="running">
            Running ({runningJobs.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedJobs.length})
          </TabsTrigger>
          <TabsTrigger value="failed">
            Failed ({failedJobs.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {loading ? (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
              <p className="text-muted-foreground">Loading jobs...</p>
            </div>
          ) : filteredJobs.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Briefcase className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-muted-foreground">No jobs found</p>
              </CardContent>
            </Card>
          ) : (
            filteredJobs.map(job => (
              <JobCard key={job.job_id} job={job} onUpdate={fetchJobs} />
            ))
          )}
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          {pendingJobs.map(job => (
            <JobCard key={job.job_id} job={job} onUpdate={fetchJobs} />
          ))}
        </TabsContent>

        <TabsContent value="running" className="space-y-4">
          {runningJobs.map(job => (
            <JobCard key={job.job_id} job={job} onUpdate={fetchJobs} />
          ))}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {completedJobs.map(job => (
            <JobCard key={job.job_id} job={job} onUpdate={fetchJobs} />
          ))}
        </TabsContent>

        <TabsContent value="failed" className="space-y-4">
          {failedJobs.map(job => (
            <JobCard key={job.job_id} job={job} onUpdate={fetchJobs} />
          ))}
        </TabsContent>
      </Tabs>

      {/* Job Creator Dialog */}
      {showCreator && (
        <JobCreator
          open={showCreator}
          onClose={() => setShowCreator(false)}
          onJobCreated={fetchJobs}
        />
      )}
    </div>
  )
}
