import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const today = new Date()
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const last7Days = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

    // Get today's sales
    const todaySales = await prisma.sale.aggregate({
      where: {
        createdAt: {
          gte: startOfDay,
        },
      },
      _sum: {
        total: true,
      },
    })

    // Get total customers
    const totalCustomers = await prisma.customer.count()

    // Get total products
    const totalProducts = await prisma.product.count()

    // Get pending prescriptions
    const pendingPrescriptions = await prisma.prescription.count({
      where: {
        status: "PENDING",
      },
    })

    // Get low stock items
    const lowStockItems = await prisma.product.count({
      where: {
        batches: {
          some: {
            quantity: {
              lt: 10,
            },
          },
        },
      },
    })

    // Get expiring items (next 30 days)
    const expiringItems = await prisma.batch.count({
      where: {
        expiryDate: {
          lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          gte: new Date(),
        },
      },
    })

    // Get sales trend for last 7 days
    const salesTrend = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
      const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
      const endOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)

      const dailySales = await prisma.sale.aggregate({
        where: {
          createdAt: {
            gte: startOfDate,
            lt: endOfDate,
          },
        },
        _sum: {
          total: true,
        },
      })

      salesTrend.push({
        date: date.toISOString().split("T")[0],
        sales: dailySales._sum?.total || 0,
      })
    }

    // Get top products from actual sales data
    const topProductsData = await prisma.saleItem.groupBy({
      by: ['productId'],
      _sum: {
        quantity: true,
      },
      orderBy: {
        _sum: {
          quantity: 'desc',
        },
      },
      take: 5,
    })

    // Fetch product details for top products
    const topProducts = await Promise.all(
      topProductsData.map(async (item) => {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
          select: { name: true },
        })
        return {
          name: product?.name || 'Unknown Product',
          sales: item._sum.quantity || 0,
        }
      })
    )

    // Get recent activities from audit logs
    const auditLogs = await prisma.auditLog.findMany({
      take: 5,
      orderBy: { timestamp: 'desc' },
      include: {
        user: {
          select: { name: true },
        },
      },
    })

    const recentActivities = auditLogs.map((log) => ({
      id: log.id,
      type: log.action.toLowerCase(),
      description: `${log.action} on ${log.entity}${log.entityId ? ` (ID: ${log.entityId.substring(0, 8)}...)` : ''}`,
      timestamp: log.timestamp.toISOString(),
      user: log.user?.name || 'System',
    }))

    // System alerts based on actual data
    const alerts = []
    
    // Low stock alert
    if (lowStockItems > 0) {
      alerts.push({
        id: "low-stock",
        type: "warning" as const,
        message: `${lowStockItems} product${lowStockItems > 1 ? 's are' : ' is'} running low on stock`,
        timestamp: new Date().toISOString(),
      })
    }
    
    // Expiring items alert (within 7 days)
    const expiringWithin7Days = await prisma.batch.count({
      where: {
        expiryDate: {
          lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          gte: new Date(),
        },
      },
    })
    
    if (expiringWithin7Days > 0) {
      alerts.push({
        id: "expiring-soon",
        type: "error" as const,
        message: `${expiringWithin7Days} medication${expiringWithin7Days > 1 ? 's are' : ' is'} expiring within 7 days`,
        timestamp: new Date().toISOString(),
      })
    }
    
    // Pending prescriptions alert
    if (pendingPrescriptions > 0) {
      alerts.push({
        id: "pending-prescriptions",
        type: "info" as const,
        message: `${pendingPrescriptions} prescription${pendingPrescriptions > 1 ? 's' : ''} pending review`,
        timestamp: new Date().toISOString(),
      })
    }

    // AI Insights
    const aiInsights = [
      {
        id: "1",
        type: "forecast" as const,
        title: "Demand Spike Predicted",
        description: "Paracetamol demand expected to increase by 25% next week",
        confidence: 87,
      },
      {
        id: "2",
        type: "recommendation" as const,
        title: "Reorder Suggestion",
        description: "Consider reordering Ibuprofen 400mg - current stock will last 3 days",
        confidence: 92,
      },
      {
        id: "3",
        type: "alert" as const,
        title: "Seasonal Pattern",
        description: "Cold medication sales typically increase 40% in coming weeks",
        confidence: 78,
      },
    ]

    const dashboardData = {
      metrics: {
        totalSales: todaySales._sum?.total || 0,
        totalCustomers,
        totalProducts,
        pendingPrescriptions,
        lowStockItems,
        expiringItems,
      },
      salesTrend,
      topProducts,
      recentActivities,
      alerts,
      complianceScore: 85,
      aiInsights,
    }

    return NextResponse.json(dashboardData)
  } catch (error) {
    console.error("Error fetching dashboard data:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
