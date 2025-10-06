import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const notifications = []

    // 1. Low Stock Alerts - Products below minimum stock level
    const lowStockProducts = await prisma.product.findMany({
      where: {
        isActive: true,
      },
      include: {
        batches: {
          where: { isActive: true },
          select: { quantity: true },
        },
      },
    })

    const lowStockItems = lowStockProducts.filter((product) => {
      const totalStock = product.batches.reduce((sum, batch) => sum + batch.quantity, 0)
      return totalStock < product.minStockLevel
    })

    if (lowStockItems.length > 0) {
      notifications.push({
        id: "low-stock",
        type: "alert",
        icon: "AlertTriangle",
        color: "red",
        title: "Low Stock Alert",
        description: `${lowStockItems.length} products below minimum stock level`,
        timestamp: new Date().toISOString(),
        link: "/inventory/products",
      })
    }

    // 2. Expiring Products - Products expiring in next 30 days
    const thirtyDaysFromNow = new Date()
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)

    const expiringBatches = await prisma.batch.findMany({
      where: {
        isActive: true,
        quantity: { gt: 0 },
        expiryDate: {
          lte: thirtyDaysFromNow,
          gte: new Date(),
        },
      },
      include: {
        product: {
          select: { name: true },
        },
      },
    })

    if (expiringBatches.length > 0) {
      notifications.push({
        id: "expiring-products",
        type: "warning",
        icon: "Calendar",
        color: "orange",
        title: "Products Expiring Soon",
        description: `${expiringBatches.length} batches expiring in next 30 days`,
        timestamp: new Date().toISOString(),
        link: "/inventory/products",
      })
    }

    // 3. Pending Purchase Orders
    const pendingOrders = await prisma.purchaseOrder.count({
      where: { status: "PENDING" },
    })

    if (pendingOrders > 0) {
      notifications.push({
        id: "pending-orders",
        type: "info",
        icon: "Package",
        color: "blue",
        title: "Pending Purchase Orders",
        description: `${pendingOrders} purchase orders awaiting approval`,
        timestamp: new Date().toISOString(),
        link: "/purchases/orders",
      })
    }

    // 4. Orders Ready to Receive
    const ordersToReceive = await prisma.purchaseOrder.count({
      where: {
        OR: [
          { status: "APPROVED" },
          { status: "ORDERED" },
          { status: "PARTIALLY_RECEIVED" },
        ],
      },
    })

    if (ordersToReceive > 0) {
      notifications.push({
        id: "orders-to-receive",
        type: "info",
        icon: "Truck",
        color: "blue",
        title: "Orders Ready to Receive",
        description: `${ordersToReceive} purchase orders ready for goods receipt`,
        timestamp: new Date().toISOString(),
        link: "/purchases/receiving",
      })
    }

    // 5. Recent Sales Performance - Last 24 hours
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)

    const recentSales = await prisma.sale.findMany({
      where: {
        createdAt: { gte: yesterday },
      },
      select: {
        subtotal: true,
        discount: true,
        tax: true,
      },
    })

    const totalSales = recentSales.reduce((sum, sale) => sum + (sale.subtotal - sale.discount + sale.tax), 0)

    if (recentSales.length > 0) {
      notifications.push({
        id: "daily-sales",
        type: "success",
        icon: "TrendingUp",
        color: "green",
        title: "Daily Sales Update",
        description: `${recentSales.length} sales totaling $${totalSales.toFixed(2)} in last 24h`,
        timestamp: new Date().toISOString(),
        link: "/reports",
      })
    }

    // 6. Recent Audit Logs - Last 24 hours (important actions)
    const recentAudits = await prisma.auditLog.findMany({
      where: {
        timestamp: { gte: yesterday },
        action: { in: ["CREATE", "UPDATE", "DELETE"] },
      },
      include: {
        user: {
          select: { name: true },
        },
      },
      orderBy: { timestamp: "desc" },
      take: 5,
    })

    recentAudits.forEach((audit) => {
      notifications.push({
        id: `audit-${audit.id}`,
        type: "info",
        icon: "Activity",
        color: "gray",
        title: `${audit.action} - ${audit.entity}`,
        description: `By ${audit.user.name}`,
        timestamp: audit.timestamp.toISOString(),
        link: "/reports",
      })
    })

    // Sort by timestamp (newest first)
    notifications.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

    return NextResponse.json(notifications.slice(0, 10)) // Return top 10
  } catch (error) {
    console.error("Error fetching notifications:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
