"use client"

import React, { useState, useEffect } from "react"
import { CustomizableDashboard } from "@/components/dashboard/customizable-dashboard"
import { DashboardManager } from "@/lib/dashboard-customization"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function TestDashboardPage() {
  const [loading, setLoading] = useState(true)
  const [apiStatus, setApiStatus] = useState<"success" | "error" | "loading">("loading")
  
  // Get the dashboard manager instance
  const dashboardManager = DashboardManager.getInstance()
  
  useEffect(() => {
    // Test our mock API endpoint
    const testApi = async () => {
      try {
        const response = await fetch("/api/test-dashboard")
        if (response.ok) {
          setApiStatus("success")
        } else {
          setApiStatus("error")
        }
      } catch (error) {
        console.error("Error testing API:", error)
        setApiStatus("error")
      } finally {
        setLoading(false)
      }
    }
    
    testApi()
  }, [])
  
  const handleReset = () => {
    // Since there's no direct reset method, we'll just reload the page
    // which will re-fetch the default layout
    window.location.reload()
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Test Dashboard - Medication Adherence Widget</h1>
        <Button onClick={handleReset}>Reset to Default Layout</Button>
      </div>
      
      {apiStatus === "success" && (
        <Card className="bg-green-50 border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-green-700">API Status</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-green-700">Mock API is working correctly. The dashboard should load properly.</p>
          </CardContent>
        </Card>
      )}
      
      {apiStatus === "error" && (
        <Card className="bg-red-50 border-red-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-red-700">API Status</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-700">There was an issue with the mock API. The dashboard may not load correctly.</p>
          </CardContent>
        </Card>
      )}
      
      <p className="text-muted-foreground">
        This page demonstrates the medication adherence widget integration in the customizable dashboard.
      </p>
      
      <div className="border rounded-lg p-4 bg-background">
        {loading ? (
          <div className="flex items-center justify-center h-64">Loading dashboard...</div>
        ) : (
          <CustomizableDashboard 
            role="pharmacist"
          />
        )}
      </div>
    </div>
  )
}
