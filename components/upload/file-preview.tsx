'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Download, ExternalLink } from 'lucide-react'
import { downloadFile } from '@/lib/file-upload'

interface FilePreviewProps {
  file: {
    file_id: string
    file_name: string
    file_type: string
    file_url: string
    file_size: number
  }
  open: boolean
  onClose: () => void
}

export function FilePreview({ file, open, onClose }: FilePreviewProps) {
  const isImage = file.file_type.startsWith('image/')
  const isPDF = file.file_type === 'application/pdf'
  const isVideo = file.file_type.startsWith('video/')

  const handleDownload = async () => {
    await downloadFile(file.file_id)
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>{file.file_name}</DialogTitle>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={handleDownload}>
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
              <Button size="sm" variant="outline" asChild>
                <a href={file.file_url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open
                </a>
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="mt-4">
          {isImage && (
            <div className="flex items-center justify-center bg-muted rounded-lg p-4">
              <img
                src={file.file_url}
                alt={file.file_name}
                className="max-w-full max-h-[60vh] object-contain"
              />
            </div>
          )}

          {isPDF && (
            <iframe
              src={file.file_url}
              className="w-full h-[60vh] border rounded-lg"
              title={file.file_name}
            />
          )}

          {isVideo && (
            <video
              src={file.file_url}
              controls
              className="w-full max-h-[60vh] rounded-lg"
            >
              Your browser does not support the video tag.
            </video>
          )}

          {!isImage && !isPDF && !isVideo && (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                Preview not available for this file type
              </p>
              <Button onClick={handleDownload}>
                <Download className="w-4 h-4 mr-2" />
                Download to View
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
