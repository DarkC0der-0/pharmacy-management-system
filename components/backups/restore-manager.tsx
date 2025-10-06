'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import { RotateCcw, Loader2, AlertTriangle, CheckCircle } from 'lucide-react'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'

export function RestoreManager() {
  const { toast } = useToast()
  const [selectedBackup, setSelectedBackup] = useState('')
  const [restoring, setRestoring] = useState(false)
  const [progress, setProgress] = useState(0)
  const [showConfirm, setShowConfirm] = useState(false)

  const handleRestore = async () => {
    if (!selectedBackup) {
      toast({
        title: 'No Backup Selected',
        description: 'Please select a backup to restore',
        variant: 'destructive',
      })
      return
    }

    setRestoring(true)
    setProgress(0)

    // Simulate restore process
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 500))
      setProgress(i)
    }

    setRestoring(false)
    setShowConfirm(false)
    toast({
      title: '✅ Restore Complete',
      description: 'Database has been successfully restored',
    })
  }

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2">
        {/* Restore Options */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RotateCcw className="w-5 h-5" />
              Restore Database
            </CardTitle>
            <CardDescription>Restore from a previous backup</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Backup</label>
              <Select value={selectedBackup} onValueChange={setSelectedBackup}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a backup" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">2024-01-15 14:30 (2.4 GB) - Full</SelectItem>
                  <SelectItem value="2">2024-01-15 02:00 (450 MB) - Incremental</SelectItem>
                  <SelectItem value="3">2024-01-14 14:30 (2.3 GB) - Full</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {restoring && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Restoring database...</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} />
              </div>
            )}

            <div className="p-3 bg-orange-50 dark:bg-orange-950/20 border border-orange-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-600 mt-0.5" />
                <div className="text-sm text-orange-600">
                  <p className="font-medium mb-1">Warning</p>
                  <p>Restoring will replace current database. Make sure to backup current data first.</p>
                </div>
              </div>
            </div>

            <Button
              onClick={() => setShowConfirm(true)}
              disabled={restoring || !selectedBackup}
              variant="destructive"
              className="w-full"
            >
              {restoring ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Restoring...
                </>
              ) : (
                <>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Restore Database
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Restore History */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Restores</CardTitle>
            <CardDescription>History of database restores</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { date: '2024-01-10 15:20', backup: 'Backup #45', status: 'success' },
                { date: '2024-01-05 09:15', backup: 'Backup #42', status: 'success' },
              ].map((restore, index) => (
                <div key={index} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-sm">{restore.backup}</p>
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  </div>
                  <p className="text-xs text-muted-foreground">{restore.date}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Database Restore</AlertDialogTitle>
            <AlertDialogDescription>
              This will replace your current database with the selected backup. This action cannot be undone. Are you sure you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRestore}>Restore</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
