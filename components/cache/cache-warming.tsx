'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import { Flame, Loader2, CheckCircle } from 'lucide-react'

interface WarmingTask {
  id: string
  name: string
  description: string
  estimatedKeys: number
  selected: boolean
}

const WARMING_TASKS: WarmingTask[] = [
  {
    id: 'products',
    name: 'Product Catalog',
    description: 'Warm all product data',
    estimatedKeys: 450,
    selected: false,
  },
  {
    id: 'customers',
    name: 'Customer Data',
    description: 'Warm frequently accessed customers',
    estimatedKeys: 320,
    selected: false,
  },
  {
    id: 'inventory',
    name: 'Inventory Levels',
    description: 'Warm current stock levels',
    estimatedKeys: 280,
    selected: false,
  },
  {
    id: 'analytics',
    name: 'Analytics Data',
    description: 'Warm dashboard analytics',
    estimatedKeys: 150,
    selected: false,
  },
]

export function CacheWarming() {
  const { toast } = useToast()
  const [tasks, setTasks] = useState<WarmingTask[]>(WARMING_TASKS)
  const [warming, setWarming] = useState(false)
  const [progress, setProgress] = useState(0)
  const [completed, setCompleted] = useState(false)

  const selectedTasks = tasks.filter(t => t.selected)
  const totalKeys = selectedTasks.reduce((sum, t) => sum + t.estimatedKeys, 0)

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, selected: !t.selected } : t))
  }

  const selectAll = () => {
    setTasks(tasks.map(t => ({ ...t, selected: true })))
  }

  const deselectAll = () => {
    setTasks(tasks.map(t => ({ ...t, selected: false })))
  }

  const handleWarm = async () => {
    if (selectedTasks.length === 0) {
      toast({
        title: 'No Tasks Selected',
        description: 'Please select at least one warming task',
        variant: 'destructive',
      })
      return
    }

    setWarming(true)
    setProgress(0)
    setCompleted(false)

    // Simulate warming process
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 300))
      setProgress(i)
    }

    setWarming(false)
    setCompleted(true)

    toast({
      title: '✅ Cache Warmed',
      description: `Successfully warmed ${totalKeys} cache keys`,
    })

    // Reset after 3 seconds
    setTimeout(() => {
      setCompleted(false)
      setProgress(0)
    }, 3000)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Flame className="w-5 h-5" />
          Cache Warming
        </CardTitle>
        <CardDescription>
          Pre-populate cache with frequently accessed data
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Task Selection */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Select Data to Warm</h4>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={selectAll}>
                Select All
              </Button>
              <Button variant="outline" size="sm" onClick={deselectAll}>
                Deselect All
              </Button>
            </div>
          </div>

          {tasks.map(task => (
            <div key={task.id} className="flex items-start space-x-3 p-3 border rounded-lg">
              <Checkbox
                id={task.id}
                checked={task.selected}
                onCheckedChange={() => toggleTask(task.id)}
                disabled={warming}
              />
              <div className="flex-1">
                <label htmlFor={task.id} className="font-medium cursor-pointer">
                  {task.name}
                </label>
                <p className="text-sm text-muted-foreground">{task.description}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  ~{task.estimatedKeys} keys
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        {selectedTasks.length > 0 && (
          <div className="p-3 bg-muted rounded-lg">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Total Keys to Warm:</span>
              <span className="font-bold">{totalKeys.toLocaleString()}</span>
            </div>
          </div>
        )}

        {/* Progress */}
        {warming && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Warming cache...</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

        {/* Success Message */}
        {completed && (
          <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="text-sm text-green-600">Cache warming completed successfully!</span>
          </div>
        )}

        {/* Warm Button */}
        <Button
          onClick={handleWarm}
          disabled={warming || selectedTasks.length === 0}
          className="w-full"
        >
          {warming ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Warming Cache...
            </>
          ) : (
            <>
              <Flame className="w-4 h-4 mr-2" />
              Warm Cache ({selectedTasks.length} tasks)
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
