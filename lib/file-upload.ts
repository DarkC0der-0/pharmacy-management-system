/**
 * File Upload Utilities
 * Handles file uploads to Django S3 backend
 */

import { djangoClient } from './django-client'

export interface UploadProgress {
  loaded: number
  total: number
  percentage: number
}

export interface UploadResult {
  file_id: string
  file_url: string
  file_name: string
  file_size: number
  file_type: string
  uploaded_at: string
}

/**
 * Upload file using pre-signed URL
 */
export async function uploadFile(
  file: File,
  onProgress?: (progress: UploadProgress) => void
): Promise<UploadResult> {
  // Step 1: Get pre-signed URL from Django
  const presignedData = await djangoClient.getPresignedUploadUrl({
    file_name: file.name,
    file_type: file.type,
    file_size: file.size,
  })

  // Step 2: Upload directly to S3
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()

    // Track upload progress
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress({
          loaded: e.loaded,
          total: e.total,
          percentage: Math.round((e.loaded / e.total) * 100),
        })
      }
    })

    xhr.addEventListener('load', async () => {
      if (xhr.status === 200 || xhr.status === 204) {
        // Step 3: Confirm upload with Django
        try {
          const result = await djangoClient.confirmFileUpload({
            file_id: presignedData.file_id,
            file_key: presignedData.file_key,
          })
          resolve(result)
        } catch (error) {
          reject(error)
        }
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}`))
      }
    })

    xhr.addEventListener('error', () => {
      reject(new Error('Upload failed'))
    })

    xhr.addEventListener('abort', () => {
      reject(new Error('Upload cancelled'))
    })

    xhr.open('PUT', presignedData.upload_url)
    xhr.setRequestHeader('Content-Type', file.type)
    xhr.send(file)
  })
}

/**
 * Upload multiple files
 */
export async function uploadFiles(
  files: File[],
  onProgress?: (fileIndex: number, progress: UploadProgress) => void
): Promise<UploadResult[]> {
  const results: UploadResult[] = []

  for (let i = 0; i < files.length; i++) {
    const result = await uploadFile(files[i], (progress) => {
      onProgress?.(i, progress)
    })
    results.push(result)
  }

  return results
}

/**
 * Upload file in chunks (for large files)
 */
export async function uploadFileChunked(
  file: File,
  chunkSize: number = 5 * 1024 * 1024, // 5MB chunks
  onProgress?: (progress: UploadProgress) => void
): Promise<UploadResult> {
  // Step 1: Initiate multipart upload
  const multipartData = await djangoClient.initiateMultipartUpload({
    file_name: file.name,
    file_type: file.type,
    file_size: file.size,
  })

  const totalChunks = Math.ceil(file.size / chunkSize)
  const uploadedParts: Array<{ part_number: number; etag: string }> = []

  // Step 2: Upload chunks
  for (let i = 0; i < totalChunks; i++) {
    const start = i * chunkSize
    const end = Math.min(start + chunkSize, file.size)
    const chunk = file.slice(start, end)
    const partNumber = i + 1

    // Get pre-signed URL for this chunk
    const partUrl = await djangoClient.getMultipartUploadUrl({
      upload_id: multipartData.upload_id,
      part_number: partNumber,
    })

    // Upload chunk
    const response = await fetch(partUrl.upload_url, {
      method: 'PUT',
      body: chunk,
    })

    const etag = response.headers.get('ETag')
    if (etag) {
      uploadedParts.push({ part_number: partNumber, etag: etag.replace(/"/g, '') })
    }

    // Report progress
    if (onProgress) {
      onProgress({
        loaded: end,
        total: file.size,
        percentage: Math.round((end / file.size) * 100),
      })
    }
  }

  // Step 3: Complete multipart upload
  const result = await djangoClient.completeMultipartUpload({
    upload_id: multipartData.upload_id,
    parts: uploadedParts,
  })

  return result
}

/**
 * Download file with secure URL
 */
export async function downloadFile(fileId: string): Promise<void> {
  const downloadData = await djangoClient.getPresignedDownloadUrl(fileId)
  
  // Open in new tab or trigger download
  const a = document.createElement('a')
  a.href = downloadData.download_url
  a.download = downloadData.file_name
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

/**
 * Delete file
 */
export async function deleteFile(fileId: string): Promise<void> {
  await djangoClient.deleteFile(fileId)
}

/**
 * Validate file before upload
 */
export function validateFile(
  file: File,
  options: {
    maxSize?: number // in bytes
    allowedTypes?: string[]
    allowedExtensions?: string[]
  } = {}
): { valid: boolean; error?: string } {
  const { maxSize, allowedTypes, allowedExtensions } = options

  // Check file size
  if (maxSize && file.size > maxSize) {
    return {
      valid: false,
      error: `File size exceeds ${(maxSize / 1024 / 1024).toFixed(2)}MB limit`,
    }
  }

  // Check file type
  if (allowedTypes && !allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `File type ${file.type} is not allowed`,
    }
  }

  // Check file extension
  if (allowedExtensions) {
    const extension = file.name.split('.').pop()?.toLowerCase()
    if (!extension || !allowedExtensions.includes(extension)) {
      return {
        valid: false,
        error: `File extension .${extension} is not allowed`,
      }
    }
  }

  return { valid: true }
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

/**
 * Get file icon based on type
 */
export function getFileIcon(fileType: string): string {
  if (fileType.startsWith('image/')) return '🖼️'
  if (fileType.startsWith('video/')) return '🎥'
  if (fileType.startsWith('audio/')) return '🎵'
  if (fileType.includes('pdf')) return '📄'
  if (fileType.includes('word') || fileType.includes('document')) return '📝'
  if (fileType.includes('excel') || fileType.includes('spreadsheet')) return '📊'
  if (fileType.includes('zip') || fileType.includes('rar')) return '📦'
  return '📎'
}
