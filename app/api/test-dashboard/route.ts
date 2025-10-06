import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Mock dashboard data that doesn't require database access
    const dashboardData = {
      metrics: {
        totalSales: 2450.75,
        totalCustomers: 387,
        totalProducts: 1245,
        pendingPrescriptions: 18,
        lowStockItems: 7,
        expiringItems: 12,
      },
      salesTrend: [
        { date: "2025-08-14", sales: 1850.25 },
        { date: "2025-08-15", sales: 2100.50 },
        { date: "2025-08-16", sales: 1950.75 },
        { date: "2025-08-17", sales: 1750.00 },
        { date: "2025-08-18", sales: 2300.25 },
        { date: "2025-08-19", sales: 2200.50 },
        { date: "2025-08-20", sales: 2450.75 },
      ],
      topProducts: [
        { name: "Paracetamol", sales: 150 },
        { name: "Ibuprofen", sales: 120 },
        { name: "Amoxicillin", sales: 90 },
        { name: "Aspirin", sales: 75 },
        { name: "Omeprazole", sales: 60 },
      ],
      recentActivities: [
        {
          id: "1",
          type: "sale",
          description: "Sale completed for customer John Doe",
          timestamp: new Date().toISOString(),
          user: "Pharmacist A",
        },
        {
          id: "2",
          type: "prescription",
          description: "New prescription received from Dr. Smith",
          timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          user: "Pharmacist B",
        },
        {
          id: "3",
          type: "inventory",
          description: "Stock updated for Paracetamol 500mg",
          timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
          user: "Manager",
        },
      ],
      alerts: [
        {
          id: "1",
          type: "warning",
          message: "5 products are running low on stock",
          timestamp: new Date().toISOString(),
        },
        {
          id: "2",
          type: "error",
          message: "3 medications are expiring within 7 days",
          timestamp: new Date().toISOString(),
        },
        {
          id: "3",
          type: "info",
          message: "Daily backup completed successfully",
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        },
      ],
      complianceScore: 85,
      aiInsights: [
        {
          id: "1",
          type: "forecast",
          title: "Demand Spike Predicted",
          description: "Paracetamol demand expected to increase by 25% next week",
          confidence: 87,
        },
        {
          id: "2",
          type: "recommendation",
          title: "Reorder Suggestion",
          description: "Consider reordering Ibuprofen 400mg - current stock will last 3 days",
          confidence: 92,
        },
        {
          id: "3",
          type: "alert",
          title: "Seasonal Pattern",
          description: "Cold medication sales typically increase 40% in coming weeks",
          confidence: 78,
        },
      ],
    }

    return NextResponse.json(dashboardData)
  } catch (error) {
    console.error("Error generating test dashboard data:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
