/**
 * Django Backend Client
 * Handles communication with the Django microservice
 */

import { getDjangoConfig } from './django-config'

interface DjangoConfig {
  baseUrl: string
  wsUrl: string
  apiKey?: string
  timeout?: number
  retryAttempts?: number
  retryDelay?: number
}

interface JobResponse {
  job_id: string
  status: string
  message: string
}

interface JobStatus {
  job_id: string
  job_type: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  progress: number
  result?: any
  error_message?: string
  created_at: string
  completed_at?: string
}

class DjangoError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public response?: any
  ) {
    super(message)
    this.name = 'DjangoError'
  }
}

export class DjangoClient {
  private config: DjangoConfig
  private wsConnections: Map<string, WebSocket> = new Map()
  private requestLog: Array<{ endpoint: string; timestamp: number; duration?: number; error?: string }> = []
    processPayment: any
    getPaymentHistory: any
    processRefund: any
    getProducts: any
    getCustomers: any
    getInventory: any
    getOrders: any
    getDemandForecast: any
    getSalesAnalytics: any

  constructor(config?: Partial<DjangoConfig>) {
    const defaultConfig = getDjangoConfig()
    this.config = {
      baseUrl: config?.baseUrl || defaultConfig.apiUrl,
      wsUrl: config?.wsUrl || defaultConfig.wsUrl,
      apiKey: config?.apiKey || defaultConfig.apiKey,
      timeout: config?.timeout || defaultConfig.timeout,
      retryAttempts: config?.retryAttempts || defaultConfig.retryAttempts,
      retryDelay: config?.retryDelay || defaultConfig.retryDelay,
    }
  }

  /**
   * Sleep utility for retry delays
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  /**
   * Retry logic with exponential backoff
   */
  private async retryRequest<T>(
    fn: () => Promise<T>,
    attempt = 0
  ): Promise<T> {
    try {
      return await fn()
    } catch (error) {
      if (attempt >= (this.config.retryAttempts || 3)) {
        throw error
      }

      // Don't retry on client errors (4xx)
      if (error instanceof DjangoError && error.statusCode && error.statusCode < 500) {
        throw error
      }

      // Exponential backoff: 1s, 2s, 4s, 8s...
      const delay = (this.config.retryDelay || 1000) * Math.pow(2, attempt)
      console.log(`Retrying request (attempt ${attempt + 1}/${this.config.retryAttempts}) after ${delay}ms...`)
      
      await this.sleep(delay)
      return this.retryRequest(fn, attempt + 1)
    }
  }

  /**
   * Log request for monitoring
   */
  private logRequest(endpoint: string, duration?: number, error?: string): void {
    this.requestLog.push({
      endpoint,
      timestamp: Date.now(),
      duration,
      error,
    })

    // Keep only last 100 requests
    if (this.requestLog.length > 100) {
      this.requestLog.shift()
    }
  }

  /**
   * Get request statistics
   */
  public getRequestStats() {
    const total = this.requestLog.length
    const errors = this.requestLog.filter(r => r.error).length
    const avgDuration = this.requestLog
      .filter(r => r.duration)
      .reduce((sum, r) => sum + (r.duration || 0), 0) / total || 0

    return {
      total,
      errors,
      successRate: total > 0 ? ((total - errors) / total) * 100 : 0,
      avgDuration: Math.round(avgDuration),
    }
  }

  /**
   * Make authenticated request to Django
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.config.baseUrl}${endpoint}`
    const startTime = Date.now()
    
    return this.retryRequest(async () => {
      try {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        }

        // Add API key if available
        if (this.config.apiKey) {
          headers['X-API-Key'] = this.config.apiKey
        }

        // Add JWT token from session if available
        const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null
        if (token) {
          headers['Authorization'] = `Bearer ${token}`
        }

        // Merge with provided headers
        if (options.headers) {
          Object.assign(headers, options.headers)
        }

        const response = await fetch(url, {
          ...options,
          headers,
          signal: AbortSignal.timeout(this.config.timeout!),
        })

        const duration = Date.now() - startTime

        if (!response.ok) {
          const error = await response.json().catch(() => ({ error: 'Unknown error' }))
          const errorMessage = error.error || error.message || `Django API error: ${response.status}`
          
          this.logRequest(endpoint, duration, errorMessage)
          
          throw new DjangoError(
            errorMessage,
            response.status,
            error
          )
        }

        this.logRequest(endpoint, duration)
        return response.json()
      } catch (error) {
        const duration = Date.now() - startTime
        
        if (error instanceof DjangoError) {
          throw error
        }

        // Handle network errors
        if (error instanceof TypeError && error.message.includes('fetch')) {
          this.logRequest(endpoint, duration, 'Network error - Django may be offline')
          throw new DjangoError('Django backend is not available', 503)
        }

        // Handle timeout errors
        if (error instanceof Error && error.name === 'TimeoutError') {
          this.logRequest(endpoint, duration, 'Request timeout')
          throw new DjangoError('Request to Django backend timed out', 504)
        }

        this.logRequest(endpoint, duration, error instanceof Error ? error.message : 'Unknown error')
        throw error
      }
    })
  }

  // ==================== WebSocket Methods ====================

  /**
   * Connect to WebSocket channel
   */
  connectWebSocket(
    channel: string,
    onMessage: (data: any) => void,
    onError?: (error: Event) => void
  ): WebSocket {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null
    const wsUrl = `${this.config.wsUrl}/ws/${channel}/?token=${token}`

    const ws = new WebSocket(wsUrl)

    ws.onopen = () => {
      console.log(`WebSocket connected: ${channel}`)
    }

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        onMessage(data)
      } catch (error) {
        console.error('WebSocket message parse error:', error)
      }
    }

    ws.onerror = (error) => {
      console.error(`WebSocket error on ${channel}:`, error)
      onError?.(error)
    }

    ws.onclose = () => {
      console.log(`WebSocket disconnected: ${channel}`)
      this.wsConnections.delete(channel)
    }

    this.wsConnections.set(channel, ws)
    return ws
  }

  /**
   * Disconnect WebSocket
   */
  disconnectWebSocket(channel: string) {
    const ws = this.wsConnections.get(channel)
    if (ws) {
      ws.close()
      this.wsConnections.delete(channel)
    }
  }

  /**
   * Disconnect all WebSockets
   */
  disconnectAll() {
    this.wsConnections.forEach((ws) => ws.close())
    this.wsConnections.clear()
  }

  // ==================== Real-Time Methods ====================

  /**
   * Trigger inventory update broadcast
   */
  async broadcastInventoryUpdate(data: {
    product_id: string
    stock_level: number
    change: number
  }): Promise<void> {
    return this.request('/api/realtime/inventory/broadcast/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Trigger POS transaction broadcast
   */
  async broadcastPOSTransaction(data: {
    sale_id: string
    amount: number
    items: any[]
  }): Promise<void> {
    return this.request('/api/realtime/pos/broadcast/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Send notification to specific user
   */
  async sendNotification(data: {
    user_id: string
    title: string
    message: string
    priority: 'low' | 'medium' | 'high'
  }): Promise<void> {
    return this.request('/api/realtime/notify/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Broadcast system alert
   */
  async broadcastAlert(data: {
    severity: 'info' | 'warning' | 'error'
    message: string
  }): Promise<void> {
    return this.request('/api/realtime/alert/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // ==================== Background Jobs ====================

  /**
   * Send email
   */
  async sendEmail(data: {
    to: string
    template: string
    data: Record<string, any>
    callback_url?: string
  }): Promise<JobResponse> {
    return this.request('/api/jobs/email/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Send SMS
   */
  async sendSMS(data: {
    phone: string
    message: string
    callback_url?: string
  }): Promise<JobResponse> {
    return this.request('/api/jobs/sms/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Generate report
   */
  async generateReport(data: {
    report_type: string
    parameters: Record<string, any>
    format: 'pdf' | 'excel' | 'csv'
    callback_url?: string
  }): Promise<JobResponse> {
    return this.request('/api/jobs/report/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Export data
   */
  async exportData(data: {
    export_type: string
    format: 'csv' | 'excel'
    filters?: Record<string, any>
    callback_url?: string
  }): Promise<JobResponse> {
    return this.request('/api/jobs/export/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Get job status
   */
  async getJobStatus(jobId: string): Promise<JobStatus> {
    return this.request(`/api/jobs/${jobId}/`)
  }

  /**
   * Cancel job
   */
  async cancelJob(jobId: string): Promise<void> {
    return this.request(`/api/jobs/${jobId}/cancel/`, {
      method: 'DELETE',
    })
  }

  // ==================== ML Predictions ====================

  /**
   * Predict demand
   */
  async predictDemand(data: {
    product_id: string
    period_days: number
    include_confidence?: boolean
  }): Promise<any> {
    return this.request('/ml/forecast/demand/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Predict customer churn
   */
  async predictChurn(customerId: string): Promise<any> {
    return this.request('/ml/predict/churn/', {
      method: 'POST',
      body: JSON.stringify({ customer_id: customerId }),
    })
  }

  /**
   * Get product recommendations
   */
  async getRecommendations(data: {
    customer_id: string
    limit?: number
  }): Promise<any> {
    return this.request('/ml/recommend/products/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Optimize inventory
   */
  async optimizeInventory(productIds: string[]): Promise<any> {
    return this.request('/ml/optimize/inventory/', {
      method: 'POST',
      body: JSON.stringify({ product_ids: productIds }),
    })
  }

  // ==================== File Storage ====================

  /**
   * Get pre-signed upload URL
   */
  async getUploadUrl(data: {
    file_name: string
    file_type: string
    bucket: string
  }): Promise<{ upload_url: string; file_id: string }> {
    return this.request('/api/storage/upload/presigned-url/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Get download URL
   */
  async getDownloadUrl(fileId: string): Promise<{ download_url: string }> {
    return this.request(`/api/storage/download/${fileId}/`)
  }

  // ==================== Analytics ====================

  /**
   * Get sales trends
   */
  async getSalesTrends(params: {
    period: 'daily' | 'weekly' | 'monthly'
    start_date: string
    end_date: string
  }): Promise<any> {
    const query = new URLSearchParams(params as any).toString()
    return this.request(`/api/analytics/sales/trends/?${query}`)
  }

  /**
   * Get customer segments
   */
  async getCustomerSegments(): Promise<any> {
    return this.request('/api/analytics/customers/segments/')
  }

  /**
   * Get product performance
   */
  async getProductPerformance(params?: {
    top_n?: number
    metric?: string
  }): Promise<any> {
    const query = params ? new URLSearchParams(params as any).toString() : ''
    return this.request(`/api/analytics/products/performance/${query ? '?' + query : ''}`)
  }

  // ==================== File Storage ====================

  /**
   * Get pre-signed upload URL
   */
  async getPresignedUploadUrl(data: {
    file_name: string
    file_type: string
    file_size: number
  }): Promise<any> {
    return this.request('/api/storage/upload/presigned/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Confirm file upload
   */
  async confirmFileUpload(data: {
    file_id: string
    file_key: string
  }): Promise<any> {
    return this.request('/api/storage/upload/confirm/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Initiate multipart upload
   */
  async initiateMultipartUpload(data: {
    file_name: string
    file_type: string
    file_size: number
  }): Promise<any> {
    return this.request('/api/storage/upload/multipart/initiate/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Get multipart upload URL
   */
  async getMultipartUploadUrl(data: {
    upload_id: string
    part_number: number
  }): Promise<any> {
    return this.request('/api/storage/upload/multipart/part/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Complete multipart upload
   */
  async completeMultipartUpload(data: {
    upload_id: string
    parts: Array<{ part_number: number; etag: string }>
  }): Promise<any> {
    return this.request('/api/storage/upload/multipart/complete/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Get pre-signed download URL
   */
  async getPresignedDownloadUrl(fileId: string): Promise<any> {
    return this.request(`/api/storage/download/${fileId}/`)
  }

  /**
   * Delete file
   */
  async deleteFile(fileId: string): Promise<void> {
    return this.request(`/api/storage/files/${fileId}/`, {
      method: 'DELETE',
    })
  }

  /**
   * List files
   */
  async listFiles(params?: {
    search?: string
    file_type?: string
  }): Promise<any> {
    const query = params ? new URLSearchParams(params as any).toString() : ''
    return this.request(`/api/storage/files/${query ? '?' + query : ''}`)
  }

  /**
   * Restore file
   */
  async restoreFile(fileId: string): Promise<void> {
    return this.request(`/api/storage/files/${fileId}/restore/`, {
      method: 'POST',
    })
  }

  // ==================== Notifications ====================

  /**
   * Preview email template
   */
  async previewEmail(data: {
    template: string
    data: Record<string, string>
  }): Promise<any> {
    return this.request('/api/notifications/email/preview/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Get notification history
   */
  async getNotificationHistory(params?: {
    search?: string
    type?: string
    status?: string
  }): Promise<any> {
    const query = params ? new URLSearchParams(params as any).toString() : ''
    return this.request(`/api/notifications/history/${query ? '?' + query : ''}`)
  }

  /**
   * Send bulk notifications
   */
  async sendBulkNotifications(data: {
    type: 'email' | 'sms'
    recipients: string[]
    template: string
  }): Promise<any> {
    return this.request('/api/notifications/bulk/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // ==================== Health Check ====================

  /**
   * Check Django service health
   */
  async healthCheck(): Promise<{ status: string; services?: Record<string, string>; timestamp?: string }> {
    try {
      const response = await this.request<any>('/api/health/')
      
      // Handle different response formats
      if (typeof response === 'object' && response !== null) {
        return {
          status: response.status || 'unknown',
          services: response.services || {},
          timestamp: response.timestamp || new Date().toISOString(),
        }
      }
      
      // Fallback for unexpected format
      return {
        status: 'healthy',
        services: {},
        timestamp: new Date().toISOString(),
      }
    } catch (error) {
      throw error
    }
  }
}

// Export singleton instance
export const djangoClient = new DjangoClient()

// Export hook for React components
export function useDjangoClient() {
  return djangoClient
}
