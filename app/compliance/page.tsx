"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import PdfGenerator from "./pdf-generator"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Shield, AlertTriangle, CheckCircle, FileText, Download } from "lucide-react"

interface ComplianceItem {
  id: string
  title: string
  description: string
  status: "compliant" | "warning" | "critical"
  lastChecked: string
  nextDue: string
  progress: number
}

interface AuditLog {
  id: string
  action: string
  user: string
  timestamp: string
  details: string
  category: "inventory" | "sales" | "prescription" | "system"
}

const statusConfig = {
  compliant: { color: "bg-green-500", icon: CheckCircle, label: "Compliant" },
  warning: { color: "bg-yellow-500", icon: AlertTriangle, label: "Warning" },
  critical: { color: "bg-red-500", icon: AlertTriangle, label: "Critical" },
}

export default function CompliancePage() {
  const [complianceItems, setComplianceItems] = useState<ComplianceItem[]>([])
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>([])
  const [logFilter, setLogFilter] = useState<string>("all")
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchComplianceData()
    fetchAuditLogs()
  }, [])
  
  // Filter audit logs when filter changes
  useEffect(() => {
    if (auditLogs.length > 0) {
      if (logFilter === "all") {
        setFilteredLogs(auditLogs)
      } else {
        setFilteredLogs(auditLogs.filter(log => log.category === logFilter))
      }
    }
  }, [auditLogs, logFilter])

  const fetchComplianceData = async () => {
    try {
      const response = await fetch("/api/compliance")
      const data = await response.json()
      setComplianceItems(data)
    } catch (error) {
      console.error("Error fetching compliance data:", error)
    }
  }

  const fetchAuditLogs = async () => {
    try {
      const response = await fetch("/api/audit-logs")
      const data = await response.json()
      // Ensure data is an array before setting state
      const logsArray = Array.isArray(data) ? data : []
      setAuditLogs(logsArray)
      setFilteredLogs(logsArray) // Initialize filtered logs with all logs
    } catch (error) {
      console.error("Error fetching audit logs:", error)
      setAuditLogs([])
      setFilteredLogs([])
    } finally {
      setLoading(false)
    }
  }

  const generateComplianceReport = () => {
    // Direct approach - open the PDF URL in a new window
    const pdfUrl = `/api/compliance/pdf?download=true&t=${Date.now()}`
    window.open(pdfUrl, '_blank')
  }

  const overallCompliance =
    complianceItems.length > 0
      ? Math.round(
          (complianceItems.filter((item) => item.status === "compliant").length / complianceItems.length) * 100,
        )
      : 0

  if (loading) {
    return (
      <div className="space-y-6">
        <motion.div 
          className="flex justify-between items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold">Regulatory Compliance</h1>
          <div className="w-40 h-10 bg-gray-200 rounded animate-pulse" />
        </motion.div>
        
        {/* Loading skeleton for compliance status */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="overflow-hidden border-2 border-primary/10">
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-gray-200 animate-pulse" />
                <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="h-8 w-16 bg-gray-200 rounded animate-pulse mb-2" />
                  <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
                </div>
                <div className="text-right">
                  <div className="h-6 w-16 bg-gray-200 rounded animate-pulse mb-2" />
                  <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
                </div>
              </div>
              <div className="h-2 w-full bg-gray-200 rounded animate-pulse" />
            </CardContent>
          </Card>
        </motion.div>
        
        {/* Loading skeleton for compliance items */}
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((item, index) => (
            <motion.div
              key={item}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
                    <div className="h-6 w-20 bg-gray-200 rounded animate-pulse" />
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
                  <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse" />
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
                      <div className="h-4 w-8 bg-gray-200 rounded animate-pulse" />
                    </div>
                    <div className="h-2 w-full bg-gray-200 rounded animate-pulse" />
                  </div>
                  
                  <div className="pt-2 border-t">
                    <div className="flex justify-between mt-2">
                      <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
                      <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
                    </div>
                    <div className="flex justify-between mt-2">
                      <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
                      <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
        
        {/* Loading skeleton for audit logs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-gray-200 animate-pulse" />
                <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[1, 2, 3].map((log, index) => (
                  <motion.div 
                    key={log}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-20 bg-gray-200 rounded animate-pulse" />
                        <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
                      </div>
                      <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse mt-2" />
                    </div>
                    <div className="text-right">
                      <div className="h-4 w-24 bg-gray-200 rounded animate-pulse mb-1" />
                      <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div 
        className="flex justify-between items-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold">Regulatory Compliance</h1>
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <PdfGenerator />
        </motion.div>
      </motion.div>

      {/* Overall Compliance Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card className="overflow-hidden border-2 border-primary/10 hover:border-primary/20 transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <motion.div
                initial={{ rotate: -10 }}
                animate={{ rotate: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
              >
                <Shield className="h-5 w-5 text-primary" />
              </motion.div>
              Overall Compliance Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.7 }}
              >
                <div className="text-3xl font-bold">
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 1 }}
                  >
                    {overallCompliance}%
                  </motion.span>
                </div>
                <p className="text-sm text-muted-foreground">Compliance Score</p>
              </motion.div>
              <motion.div 
                className="text-right"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.7 }}
              >
                <div className="text-lg font-semibold">
                  {complianceItems.filter((item) => item.status === "compliant").length} / {complianceItems.length}
                </div>
                <p className="text-sm text-muted-foreground">Items Compliant</p>
              </motion.div>
            </div>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 1.2 }}
              style={{ originX: 0 }}
            >
              <Progress value={overallCompliance} className="h-2" />
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Critical Alerts */}
      {complianceItems.some((item) => item.status === "critical") && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ 
            duration: 0.6,
            ease: "easeOut",
            delay: 0.3 
          }}
        >
          <motion.div
            initial={{ boxShadow: "0 0 0 rgba(239, 68, 68, 0)" }}
            animate={{ 
              boxShadow: ["0 0 0 rgba(239, 68, 68, 0)", "0 0 15px rgba(239, 68, 68, 0.3)", "0 0 0 rgba(239, 68, 68, 0)"]
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="rounded-lg overflow-hidden"
          >
            <Alert className="border-l-4 border-red-500 bg-white shadow-md">
              <div className="flex items-center w-full">
                <div className="mr-3 flex-shrink-0">
                  <motion.div
                    initial={{ opacity: 0.8 }}
                    animate={{ opacity: [0.8, 1, 0.8] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                  </motion.div>
                </div>
                <AlertDescription className="text-gray-700 font-medium flex-grow">
                  <div>
                    <span className="font-bold text-red-600">
                      {complianceItems.filter((item) => item.status === "critical").length} critical compliance
                    </span> 
                    <span> issues require immediate attention.</span>
                  </div>
                </AlertDescription>
              </div>
              
              <div className="mt-3 ml-8">
                <motion.button
                  className="bg-white border border-red-500 text-red-600 hover:bg-red-50 px-4 py-2 rounded-md flex items-center gap-2 transition-colors duration-200"
                  whileHover={{ y: -2, boxShadow: "0 4px 6px rgba(239, 68, 68, 0.1)" }}
                  whileTap={{ y: 0, boxShadow: "0 0px 0px rgba(239, 68, 68, 0)" }}
                  onClick={() => {
                    // Scroll to the first critical item
                    const criticalItem = document.querySelector('[data-status="critical"]');
                    if (criticalItem) {
                      // Scroll with offset to account for fixed header
                      const yOffset = -100; 
                      const y = criticalItem.getBoundingClientRect().top + window.pageYOffset + yOffset;
                      
                      window.scrollTo({ top: y, behavior: 'smooth' });
                      
                      // Add a subtle highlight effect
                      criticalItem.classList.add('ring-2', 'ring-red-400', 'transition-all', 'duration-300');
                      
                      // Fade out the highlight after 2 seconds
                      setTimeout(() => {
                        criticalItem.classList.add('ring-opacity-50');
                        setTimeout(() => {
                          criticalItem.classList.remove('ring-2', 'ring-red-400', 'ring-opacity-50', 'transition-all', 'duration-300');
                        }, 500);
                      }, 1500);
                    }
                  }}
                >
                  <AlertTriangle className="h-4 w-4" />
                  View Issues
                </motion.button>
              </div>
            </Alert>
          </motion.div>
        </motion.div>
      )}

      {/* Compliance Items */}
      <div className="grid gap-4 md:grid-cols-2">
        {complianceItems.map((item, index) => {
          const StatusIcon = statusConfig[item.status].icon;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)" }}
              data-status={item.status}
            >
              <Card className={`border-2 ${item.status === "critical" 
                ? "border-red-200 hover:border-red-400" 
                : item.status === "warning"
                  ? "border-yellow-200 hover:border-yellow-400"
                  : "border-green-200 hover:border-green-400"
              }`}>
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Badge className={`${statusConfig[item.status].color} text-white`}>
                        <motion.div
                          animate={item.status === "critical" ? { 
                            rotate: [0, -5, 5, -5, 0] 
                          } : {}}
                          transition={{ 
                            duration: 0.5, 
                            repeat: item.status === "critical" ? Infinity : 0, 
                            repeatDelay: 2 
                          }}
                        >
                          <StatusIcon className="h-3 w-3 mr-1" />
                        </motion.div>
                        {statusConfig[item.status].label}
                      </Badge>
                    </motion.div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-gray-600">{item.description}</p>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{item.progress}%</span>
                    </div>
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.8, delay: index * 0.1 + 0.3 }}
                      style={{ originX: 0 }}
                    >
                      <Progress value={item.progress} className="h-1" />
                    </motion.div>
                  </div>

                  <motion.div 
                    className="pt-2 border-t text-sm text-gray-500"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.1 + 0.5 }}
                  >
                    <div className="flex justify-between">
                      <span>Last Checked:</span>
                      <span>{new Date(item.lastChecked).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Next Due:</span>
                      <span>{new Date(item.nextDue).toLocaleDateString()}</span>
                    </div>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Audit Logs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <Card className="border-2 border-primary/10 hover:border-primary/20 transition-all duration-300">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <motion.div
                  initial={{ rotate: 0 }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, delay: 1 }}
                >
                  <FileText className="h-5 w-5 text-primary" />
                </motion.div>
                Recent Audit Logs
              </CardTitle>
              
              <div className="flex gap-2">
                <motion.select
                  className="text-sm border rounded px-2 py-1 bg-white"
                  onChange={(e) => setLogFilter(e.target.value)}
                  value={logFilter}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <option value="all">All Categories</option>
                  <option value="inventory">Inventory</option>
                  <option value="sales">Sales</option>
                  <option value="prescription">Prescription</option>
                  <option value="system">System</option>
                </motion.select>
                
                <motion.button
                  className="text-sm border rounded px-2 py-1 bg-white hover:bg-gray-50"
                  onClick={() => fetchAuditLogs()}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title="Refresh logs"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"/>
                  </svg>
                </motion.button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            {/* Selected Log Detail View */}
            {selectedLog && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 p-4 border rounded-lg bg-gray-50"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-lg">{selectedLog.action}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge 
                        variant="outline" 
                        className={`
                          ${selectedLog.category === 'inventory' ? 'border-blue-400 text-blue-600' : ''}
                          ${selectedLog.category === 'sales' ? 'border-green-400 text-green-600' : ''}
                          ${selectedLog.category === 'prescription' ? 'border-purple-400 text-purple-600' : ''}
                          ${selectedLog.category === 'system' ? 'border-gray-400 text-gray-600' : ''}
                        `}
                      >
                        {selectedLog.category}
                      </Badge>
                      <span className="text-sm text-gray-500">{new Date(selectedLog.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                  <motion.button
                    onClick={() => setSelectedLog(null)}
                    className="text-gray-500 hover:text-gray-700"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 6 6 18M6 6l12 12"/>
                    </svg>
                  </motion.button>
                </div>
                
                <div className="mt-2 text-gray-700">
                  <p className="font-medium">Details:</p>
                  <p className="text-sm mt-1">{selectedLog.details}</p>
                </div>
                
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <p className="text-sm text-gray-600">User: <span className="font-medium">{selectedLog.user}</span></p>
                  <p className="text-sm text-gray-600 mt-1">ID: {selectedLog.id}</p>
                </div>
              </motion.div>
            )}
            
            {/* Logs List */}
            <div className="space-y-3">
              {filteredLogs.length > 0 ? (
                filteredLogs.slice(0, 10).map((log, index) => (
                  <motion.div 
                    key={log.id} 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ 
                      scale: 1.01, 
                      boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                      backgroundColor: "rgba(var(--card-rgb), 0.02)"
                    }}
                    className="flex items-center justify-between p-3 border rounded-lg cursor-pointer"
                    onClick={() => setSelectedLog(log)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <motion.div whileHover={{ scale: 1.1 }}>
                          <Badge 
                            variant="outline" 
                            className={`
                              ${log.category === 'inventory' ? 'border-blue-400 text-blue-600' : ''}
                              ${log.category === 'sales' ? 'border-green-400 text-green-600' : ''}
                              ${log.category === 'prescription' ? 'border-purple-400 text-purple-600' : ''}
                              ${log.category === 'system' ? 'border-gray-400 text-gray-600' : ''}
                            `}
                          >
                            {log.category}
                          </Badge>
                        </motion.div>
                        <span className="font-medium">{log.action}</span>
                      </div>
                      <motion.p 
                        className="text-sm text-gray-600 mt-1 line-clamp-1"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.05 + 0.2 }}
                      >
                        {log.details}
                      </motion.p>
                    </div>
                    <motion.div 
                      className="text-right text-sm text-gray-500"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.05 + 0.1 }}
                    >
                      <div>{log.user}</div>
                      <div>{new Date(log.timestamp).toLocaleString()}</div>
                    </motion.div>
                  </motion.div>
                ))
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="p-4 text-center text-muted-foreground border rounded-lg"
                >
                  <p>No audit logs available for the selected filter. Try changing the filter or refreshing.</p>
                </motion.div>
              )}
              
              {filteredLogs.length > 10 && (
                <div className="text-center mt-4">
                  <motion.button
                    className="text-sm text-primary hover:text-primary/80 hover:underline"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    View All {filteredLogs.length} Logs
                  </motion.button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
