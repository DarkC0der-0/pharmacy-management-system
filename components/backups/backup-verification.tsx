'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Shield, Play, CheckCircle, XCircle, Loader2 } from 'lucide-react'

export function BackupVerification() {
  const { toast } = useToast()
  const [selectedBackup, setSelectedBackup] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<{
    success: boolean
    message: string
    details: string[]
  } | null>(null)

  const handleVerify = async () => {
    if (!selectedBackup) {
      toast({
        title: 'No Backup Selected',
        description: 'Please select a backup to verify',
        variant: 'destructive',
      })
      return
    }

    setVerifying(true)
    setProgress(0)
    setResult(null)

    // Simulate verification process
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 300))
      setProgress(i)
    }

    const success = Math.random() > 0.2
    setResult({
      success,
      message: success ? 'Backup verification successful' : 'Backup verification failed',
      details: success
        ? [
            '✓ File integrity check passed',
            '✓ Checksum validation successful',
            '✓ Database structure verified',
            '✓ All tables accessible',
          ]
        : [
            '✓ File integrity check passed',
            '✗ Checksum validation failed',
            '✗ Database structure corrupted',
          ],
    })

    setVerifying(false)
    toast({
      title: success ? '✅ Verification Passed' : '❌ Verification Failed',
      description: success ? 'Backup is valid and can be restored' : 'Backup may be corrupted',
      variant: success ? 'default' : 'destructive',
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Backup Verification
        </CardTitle>
        <CardDescription>
          Verify backup integrity and validity
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Backup Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Select Backup to Verify</label>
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

        {/* Progress */}
        {verifying && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Verifying backup...</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

        {/* Result */}
        {result && (
          <div className={`p-4 border rounded-lg ${
            result.success 
              ? 'bg-green-50 dark:bg-green-950/20 border-green-200' 
              : 'bg-red-50 dark:bg-red-950/20 border-red-200'
          }`}>
            <div className="flex items-center gap-2 mb-3">
              {result.success ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <Badge className="bg-green-600">Verified</Badge>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-red-600" />
                  <Badge variant="destructive">Failed</Badge>
                </>
              )}
            </div>
            <p className={`text-sm font-medium mb-2 ${
              result.success ? 'text-green-600' : 'text-red-600'
            }`}>
              {result.message}
            </p>
            <div className="space-y-1">
              {result.details.map((detail, index) => (
                <p key={index} className="text-xs text-muted-foreground">
                  {detail}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Verify Button */}
        <Button
          onClick={handleVerify}
          disabled={verifying || !selectedBackup}
          className="w-full"
        >
          {verifying ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Verifying...
            </>
          ) : (
            <>
              <Play className="w-4 h-4 mr-2" />
              Verify Backup
            </>
          )}
        </Button>

        {/* Info */}
        <div className="text-xs text-muted-foreground">
          <p>Verification checks:</p>
          <ul className="list-disc list-inside mt-1 space-y-1">
            <li>File integrity and checksums</li>
            <li>Database structure validation</li>
            <li>Data accessibility</li>
            <li>Compression and encryption</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
