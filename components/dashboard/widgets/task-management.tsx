"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/context/language-context"
import { 
  CheckSquare, 
  Clock, 
  AlertCircle, 
  Plus,
  CheckCircle2,
  CalendarClock,
  ArrowUpRight
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { logger } from "@/lib/logger"
import { formatDate } from "@/lib/formatters"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface TaskManagementProps {
  settings: {
    showCompleted: boolean
    showAssigned: boolean
    limit: number
  }
}

interface Task {
  id: string
  title: string
  description?: string
  status: 'pending' | 'in_progress' | 'completed' | 'overdue'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  dueDate: string
  assignedTo?: {
    id: string
    name: string
  }
  createdAt: string
  completedAt?: string
}

export default function TaskManagement({ settings }: TaskManagementProps) {
  const { t } = useLanguage()
  const router = useRouter()
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    overdue: 0
  })
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const taskTitles = [
          'Order new inventory',
          'Follow up with supplier',
          'Check expiring medications',
          'Update product prices',
          'Review monthly sales report',
          'Staff meeting preparation',
          'Reconcile daily transactions',
          'Contact insurance provider',
          'Organize storage area',
          'Update patient records',
          'Verify prescription refills',
          'Prepare monthly newsletter',
          'Maintenance request for equipment',
          'Review compliance documentation',
          'Schedule staff training'
        ]
        
        const staffNames = [
          'John Smith',
          'Sarah Johnson',
          'Michael Brown',
          'Emily Davis',
          'David Wilson'
        ]
        
        const mockTasks: Task[] = []
        
        // Generate a mix of tasks with different statuses
        for (let i = 0; i < 15; i++) {
          const now = new Date()
          const createdDate = new Date()
          createdDate.setDate(now.getDate() - Math.floor(Math.random() * 14))
          
          const dueDate = new Date()
          dueDate.setDate(now.getDate() + Math.floor(Math.random() * 14) - 7) // Some will be overdue
          
          const status = (() => {
            if (dueDate < now && Math.random() > 0.3) return 'overdue'
            const r = Math.random()
            if (r < 0.3) return 'completed'
            if (r < 0.6) return 'in_progress'
            return 'pending'
          })()
          
          const completedAt = status === 'completed' 
            ? new Date(dueDate.getTime() - Math.floor(Math.random() * 86400000)) 
            : undefined
          
          const priority = (() => {
            const r = Math.random()
            if (r < 0.2) return 'urgent'
            if (r < 0.4) return 'high'
            if (r < 0.7) return 'medium'
            return 'low'
          })()
          
          const assignedTo = Math.random() > 0.2 
            ? {
                id: `user-${Math.floor(Math.random() * 100)}`,
                name: staffNames[Math.floor(Math.random() * staffNames.length)]
              }
            : undefined
          
          mockTasks.push({
            id: `task-${i + 1}`,
            title: taskTitles[i % taskTitles.length],
            description: Math.random() > 0.3 ? `Description for ${taskTitles[i % taskTitles.length]}` : undefined,
            status,
            priority,
            dueDate: dueDate.toISOString(),
            assignedTo,
            createdAt: createdDate.toISOString(),
            completedAt: completedAt?.toISOString()
          })
        }
        
        // Sort by status (overdue first, then pending, in_progress, completed)
        // and then by priority (urgent, high, medium, low)
        mockTasks.sort((a, b) => {
          const statusOrder = { overdue: 0, pending: 1, in_progress: 2, completed: 3 }
          const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 }
          
          if (statusOrder[a.status] !== statusOrder[b.status]) {
            return statusOrder[a.status] - statusOrder[b.status]
          }
          
          return priorityOrder[a.priority] - priorityOrder[b.priority]
        })
        
        // Calculate stats
        const total = mockTasks.length
        const completed = mockTasks.filter(t => t.status === 'completed').length
        const pending = mockTasks.filter(t => t.status === 'pending' || t.status === 'in_progress').length
        const overdue = mockTasks.filter(t => t.status === 'overdue').length
        
        setTasks(mockTasks)
        setStats({
          total,
          completed,
          pending,
          overdue
        })
      } catch (error) {
        logger.error("Failed to fetch tasks", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const navigateToTasks = () => {
    router.push('/tasks')
  }
  
  const navigateToTask = (id: string) => {
    router.push(`/tasks/${id}`)
  }
  
  const navigateToNewTask = () => {
    router.push('/tasks/new')
  }
  
  const toggleTaskStatus = (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        const newStatus = task.status === 'completed' ? 'pending' : 'completed'
        return {
          ...task,
          status: newStatus,
          completedAt: newStatus === 'completed' ? new Date().toISOString() : undefined
        }
      }
      return task
    }))
    
    // Update stats
    setStats(prev => {
      const task = tasks.find(t => t.id === taskId)
      if (!task) return prev
      
      if (task.status === 'completed') {
        return {
          ...prev,
          completed: prev.completed - 1,
          pending: prev.pending + 1
        }
      } else {
        return {
          ...prev,
          completed: prev.completed + 1,
          pending: prev.pending - 1
        }
      }
    })
  }
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2)
  }
  
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-500 border-red-200 bg-red-50'
      case 'high': return 'text-amber-500 border-amber-200 bg-amber-50'
      case 'medium': return 'text-blue-500 border-blue-200 bg-blue-50'
      case 'low': return 'text-green-500 border-green-200 bg-green-50'
      default: return ''
    }
  }
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': 
        return <CheckCircle2 className="h-4 w-4 text-green-500" />
      case 'in_progress': 
        return <Clock className="h-4 w-4 text-blue-500" />
      case 'overdue': 
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default: 
        return <Clock className="h-4 w-4 text-amber-500" />
    }
  }
  
  const isOverdue = (date: string) => {
    return new Date(date) < new Date()
  }
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-24">
        <CheckSquare className="h-5 w-5 animate-pulse text-primary" />
      </div>
    )
  }
  
  // Filter tasks based on settings
  const filteredTasks = tasks.filter(task => {
    if (!settings.showCompleted && task.status === 'completed') {
      return false
    }
    
    if (!settings.showAssigned && task.assignedTo) {
      return false
    }
    
    return true
  }).slice(0, settings.limit || 5)
  
  const completionRate = stats.total > 0 
    ? (stats.completed / stats.total) * 100 
    : 0
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <CheckSquare className="h-5 w-5 mr-2 text-primary" />
          <h3 className="font-medium">
            {t("tasks.management")}
          </h3>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="h-8 gap-1"
            onClick={navigateToNewTask}
          >
            <Plus className="h-3.5 w-3.5" />
            {t("tasks.new")}
          </Button>
          
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 gap-1"
            onClick={navigateToTasks}
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
            {t("tasks.view_all")}
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <CheckSquare className="h-4 w-4 text-primary mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("tasks.total")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {stats.total}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("tasks.completed")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {stats.completed}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Clock className="h-4 w-4 text-amber-500 mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("tasks.pending")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {stats.pending}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <AlertCircle className="h-4 w-4 text-red-500 mr-2" />
              <div className="text-sm text-muted-foreground">
                {t("tasks.overdue")}
              </div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {stats.overdue}
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center">
            <CalendarClock className="h-4 w-4 mr-1 text-primary" />
            <h4 className="text-sm font-medium">
              {t("tasks.completion_rate")}
            </h4>
          </div>
          <span className="text-sm font-medium">
            {completionRate.toFixed(0)}%
          </span>
        </div>
        
        <Progress value={completionRate} className="h-2" />
      </div>
      
      <div className="space-y-2">
        {filteredTasks.map((task) => (
          <div 
            key={task.id}
            className="flex items-start p-2 rounded-md hover:bg-muted cursor-pointer"
            onClick={() => navigateToTask(task.id)}
          >
            <div className="mt-0.5 mr-3">
              <Checkbox 
                checked={task.status === 'completed'}
                onCheckedChange={() => {}}
                onClick={(e) => toggleTaskStatus(task.id, e)}
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 truncate">
                  <span className={`text-sm font-medium ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
                    {task.title}
                  </span>
                  
                  <Badge 
                    variant="outline" 
                    className={`text-[10px] h-4 ${getPriorityColor(task.priority)}`}
                  >
                    {t(`tasks.priorities.${task.priority}`)}
                  </Badge>
                </div>
                
                {getStatusIcon(task.status)}
              </div>
              
              <div className="flex items-center justify-between mt-1">
                <div className="flex items-center text-xs text-muted-foreground">
                  <CalendarClock className="h-3 w-3 mr-1" />
                  <span className={isOverdue(task.dueDate) && task.status !== 'completed' ? 'text-red-500' : ''}>
                    {formatDate(task.dueDate, { dateStyle: 'medium' })}
                  </span>
                </div>
                
                {task.assignedTo && (
                  <Avatar className="h-5 w-5">
                    <AvatarFallback className="text-[10px]">
                      {getInitials(task.assignedTo.name)}
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
