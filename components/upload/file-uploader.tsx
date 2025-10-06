'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { uploadFile, uploadFileChunked, validateFile, formatFileSize, type UploadProgress } from '@/lib/file-upload'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import { Upload, X, CheckCircle, AlertCircle, File, Loader2 } from 'lucide-react'

interface FileWithProgress {
  file: File
  progress: number
  status: 'pending' | 'uploading' | 'completed' | 'error'
  error?: string
  result?: any
}

interface FileUploaderProps {
  maxSize?: number // in bytes
  maxFiles?: number
  allowedTypes?: string[]
  allowedExtensions?: string[]
  onUploadComplete?: (results: any[]) => void
  autoUpload?: boolean
  useChunkedUpload?: boolean
  chunkSize?: number
}

export function FileUploader({
  maxSize = 10 * 1024 * 1024, // 10MB default
  maxFiles = 10,
  allowedTypes,
  allowedExtensions,
  onUploadComplete,
  autoUpload = true,
  useChunkedUpload = false,
  chunkSize = 5 * 1024 * 1024,
}: FileUploaderProps) {
  const { toast } = useToast()
  const [files, setFiles] = useState<FileWithProgress[]>([])
  const [uploading, setUploading] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    // Validate files
    const validatedFiles = acceptedFiles.map(file => {
      const validation = validateFile(file, { maxSize, allowedTypes, allowedExtensions })
      
      if (!validation.valid) {
        toast({
          title: 'Invalid File',
          description: `${file.name}: ${validation.error}`,
          variant: 'destructive',
        })
        return null
      }

      return {
        file,
        progress: 0,
        status: 'pending' as const,
      }
    }).filter(Boolean) as FileWithProgress[]

    setFiles(prev => [...prev, ...validatedFiles].slice(0, maxFiles))

    // Auto upload if enabled
    if (autoUpload && validatedFiles.length > 0) {
      handleUpload(validatedFiles)
    }
  }, [maxSize, allowedTypes, allowedExtensions, maxFiles, autoUpload, toast])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles,
    disabled: uploading,
  })

  const handleUpload = async (filesToUpload?: FileWithProgress[]) => {
    const targetFiles = filesToUpload || files.filter(f => f.status === 'pending')
    if (targetFiles.length === 0) return

    setUploading(true)
    const results: any[] = []

    for (const fileItem of targetFiles) {
      try {
        // Update status
        setFiles(prev =>
          prev.map(f =>
            f.file === fileItem.file ? { ...f, status: 'uploading' as const } : f
          )
        )

        // Upload file
        let result
        if (useChunkedUpload) {
          result = await uploadFileChunked(
            fileItem.file,
            chunkSize,
            (progress: UploadProgress) => {
              setFiles(prev =>
                prev.map(f =>
                  f.file === fileItem.file ? { ...f, progress: progress.percentage } : f
                )
              )
            }
          )
        } else {
          result = await uploadFile(
            fileItem.file,
            (progress: UploadProgress) => {
              setFiles(prev =>
                prev.map(f =>
                  f.file === fileItem.file ? { ...f, progress: progress.percentage } : f
                )
              )
            }
          )
        }

        // Update status to completed
        setFiles(prev =>
          prev.map(f =>
            f.file === fileItem.file
              ? { ...f, status: 'completed' as const, progress: 100, result }
              : f
          )
        )

        results.push(result)
      } catch (error) {
        // Update status to error
        setFiles(prev =>
          prev.map(f =>
            f.file === fileItem.file
              ? {
                  ...f,
                  status: 'error' as const,
                  error: error instanceof Error ? error.message : 'Upload failed',
                }
              : f
          )
        )

        toast({
          title: 'Upload Failed',
          description: `${fileItem.file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`,
          variant: 'destructive',
        })
      }
    }

    setUploading(false)

    if (results.length > 0) {
      toast({
        title: 'Upload Complete',
        description: `Successfully uploaded ${results.length} file(s)`,
      })
      onUploadComplete?.(results)
    }
  }

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const clearAll = () => {
    setFiles([])
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'uploading':
        return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />
      default:
        return <File className="w-4 h-4 text-muted-foreground" />
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="w-5 h-5" />
          File Upload
        </CardTitle>
        <CardDescription>
          Drag and drop files or click to browse
          {maxSize && ` (Max ${formatFileSize(maxSize)} per file)`}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
            ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'}
            ${uploading ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary'}
          `}
        >
          <input {...getInputProps()} />
          <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          {isDragActive ? (
            <p className="text-lg font-medium">Drop files here...</p>
          ) : (
            <>
              <p className="text-lg font-medium mb-2">Drop files here or click to browse</p>
              <p className="text-sm text-muted-foreground">
                {allowedExtensions
                  ? `Accepted: ${allowedExtensions.join(', ')}`
                  : 'All file types accepted'}
              </p>
            </>
          )}
        </div>

        {/* File List */}
        {files.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold">Files ({files.length})</h4>
              <div className="flex gap-2">
                {!autoUpload && files.some(f => f.status === 'pending') && (
                  <Button onClick={() => handleUpload()} disabled={uploading} size="sm">
                    Upload All
                  </Button>
                )}
                <Button onClick={clearAll} variant="outline" size="sm">
                  Clear All
                </Button>
              </div>
            </div>

            {files.map((fileItem, index) => (
              <div
                key={index}
                className="flex items-center gap-3 p-3 border rounded-lg"
              >
                {getStatusIcon(fileItem.status)}
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{fileItem.file.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatFileSize(fileItem.file.size)}
                  </p>
                  {fileItem.status === 'uploading' && (
                    <Progress value={fileItem.progress} className="h-1 mt-2" />
                  )}
                  {fileItem.error && (
                    <p className="text-sm text-red-500 mt-1">{fileItem.error}</p>
                  )}
                </div>
                {fileItem.status !== 'uploading' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(index)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
