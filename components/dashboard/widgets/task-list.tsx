"use client"

import React, { useState, useEffect } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/context/language-context"
import { 
  CheckCircle2, 
  Clock, 
  Plus, 
  Trash2, 
  AlertCircle, 
  CalendarClock, 
  User 
} from "lucide-react"
import { logger } from "@/lib/logger"
import { formatDate } from "@/lib/formatters"

interface Task {
  id: string
  title: string
  description?: string
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  dueDate?: string
  assignee?: string
  createdAt: string
}

interface TaskListProps {
  settings: {
    showCompleted: boolean
    limit: number
  }
}

export default function TaskList({ settings }: TaskListProps) {
  const { t } = useLanguage()
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCompleted, setShowCompleted] = useState(settings.showCompleted || false)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const priorities: Task['priority'][] = ['low', 'medium', 'high']
        const assignees = ["John", "Sarah", "Michael", "Emma", ""]
        
        const mockTasks: Task[] = Array.from({ length: 15 }, (_, i) => {
          const daysAhead = Math.floor(Math.random() * 14) - 3 // Some tasks are overdue
          const dueDate = new Date()
          dueDate.setDate(dueDate.getDate() + daysAhead)
          
          const createdDaysAgo = Math.floor(Math.random() * 30)
          const createdDate = new Date()
          createdDate.setDate(createdDate.getDate() - createdDaysAgo)
          
          return {
            id: `task-${i + 400}`,
            title: `Task ${i + 1}`,
            description: Math.random() > 0.3 ? `This is a description for task ${i + 1}` : undefined,
            completed: Math.random() > 0.7,
            priority: priorities[Math.floor(Math.random() * priorities.length)],
            dueDate: Math.random() > 0.2 ? dueDate.toISOString().split('T')[0] : undefined,
            assignee: assignees[Math.floor(Math.random() * assignees.length)],
            createdAt: createdDate.toISOString()
          }
        })
        
        // Sort by priority (high first) and then by due date
        mockTasks.sort((a, b) => {
          // First sort by completion status
          if (a.completed && !b.completed) return 1
          if (!a.completed && b.completed) return -1
          
          // Then by priority
          const priorityOrder = { high: 0, medium: 1, low: 2 }
          const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority]
          if (priorityDiff !== 0) return priorityDiff
          
          // Then by due date
          if (a.dueDate && b.dueDate) {
            return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
          }
          if (a.dueDate) return -1
          if (b.dueDate) return 1
          
          return 0
        })
        
        setTasks(mockTasks)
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
  
  const toggleTaskCompletion = (id: string) => {
    setTasks(prev => 
      prev.map(task => 
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    )
  }
  
  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id))
  }
  
  const getPriorityBadge = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return { label: t("tasks.priority.high"), variant: "destructive" as const }
      case 'medium':
        return { label: t("tasks.priority.medium"), variant: "warning" as const }
      case 'low':
        return { label: t("tasks.priority.low"), variant: "outline" as const }
    }
  }
  
  const isOverdue = (dueDate?: string) => {
    if (!dueDate) return false
    const today = new Date().toISOString().split('T')[0]
    return dueDate < today
  }
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-24">
        <CheckCircle2 className="h-5 w-5 animate-pulse text-primary" />
      </div>
    )
  }
  
  // Filter tasks based on settings
  const filteredTasks = showCompleted 
    ? tasks 
    : tasks.filter(task => !task.completed)
  
  const displayTasks = filteredTasks.slice(0, settings.limit || 5)
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Checkbox 
            id="show-completed" 
            checked={showCompleted} 
            onCheckedChange={(checked) => setShowCompleted(!!checked)} 
          />
          <label 
            htmlFor="show-completed" 
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            {t("tasks.show_completed")}
          </label>
        </div>
        
        <Button variant="outline" size="sm">
          <Plus className="h-4 w-4 mr-1" />
          {t("tasks.add")}
        </Button>
      </div>
      
      <div className="space-y-2">
        {displayTasks.length > 0 ? (
          displayTasks.map((task) => {
            const priority = getPriorityBadge(task.priority)
            const overdue = isOverdue(task.dueDate)
            
            return (
              <div 
                key={task.id} 
                className={`p-3 border rounded-md ${task.completed ? 'bg-muted/30' : 'bg-card'} hover:bg-accent/10 transition-colors`}
              >
                <div className="flex items-start">
                  <Checkbox 
                    checked={task.completed} 
                    onCheckedChange={() => toggleTaskCompletion(task.id)}
                    className="mt-0.5"
                  />
                  
                  <div className="ml-3 flex-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className={`font-medium ${task.completed ? 'line-through text-muted-foreground' : ''}`}>
                          {task.title}
                        </span>
                        <Badge variant={priority.variant} className="ml-2">
                          {priority.label}
                        </Badge>
                      </div>
                      
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6" 
                        onClick={() => deleteTask(task.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    {task.description && (
                      <p className={`text-sm mt-1 ${task.completed ? 'text-muted-foreground/70' : 'text-muted-foreground'}`}>
                        {task.description}
                      </p>
                    )}
                    
                    <div className="flex flex-wrap gap-2 mt-2">
                      {task.dueDate && (
                        <div className="flex items-center text-xs">
                          {overdue && !task.completed ? (
                            <AlertCircle className="h-3 w-3 mr-1 text-destructive" />
                          ) : (
                            <CalendarClock className="h-3 w-3 mr-1 text-muted-foreground" />
                          )}
                          <span className={overdue && !task.completed ? "text-destructive" : "text-muted-foreground"}>
                            {overdue && !task.completed ? t("tasks.overdue") : t("tasks.due")}: {formatDate(task.dueDate)}
                          </span>
                        </div>
                      )}
                      
                      {task.assignee && (
                        <div className="flex items-center text-xs text-muted-foreground">
                          <User className="h-3 w-3 mr-1" />
                          {task.assignee}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            {showCompleted 
              ? t("tasks.no_tasks") 
              : t("tasks.no_pending_tasks")}
          </div>
        )}
      </div>
      
      {filteredTasks.length > settings.limit && (
        <div className="text-xs text-muted-foreground text-right">
          {t("common.showing_x_of_y", { 
            x: settings.limit.toString(), 
            y: filteredTasks.length.toString() 
          })}
        </div>
      )}
    </div>
  )
}
