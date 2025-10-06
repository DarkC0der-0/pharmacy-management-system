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

    // Analyze sales trends by category
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000)

    // Get sales by category for last 30 days
    const recentSales = await prisma.saleItem.groupBy({
      by: ['productId'],
      where: {
        sale: {
          createdAt: { gte: thirtyDaysAgo },
        },
      },
      _sum: {
        quantity: true,
      },
    })

    // Get sales by category for previous 30 days
    const previousSales = await prisma.saleItem.groupBy({
      by: ['productId'],
      where: {
        sale: {
          createdAt: {
            gte: sixtyDaysAgo,
            lt: thirtyDaysAgo,
          },
        },
      },
      _sum: {
        quantity: true,
      },
    })

    // Get product categories
    const products = await prisma.product.findMany({
      select: {
        id: true,
        category: true,
      },
    })

    // Group by category
    const categoryTrends = new Map<string, { recent: number; previous: number }>()

    recentSales.forEach((sale) => {
      const product = products.find((p) => p.id === sale.productId)
      if (product && product.category) {
        const current = categoryTrends.get(product.category) || { recent: 0, previous: 0 }
        current.recent += sale._sum.quantity || 0
        categoryTrends.set(product.category, current)
      }
    })

    previousSales.forEach((sale) => {
      const product = products.find((p) => p.id === sale.productId)
      if (product && product.category) {
        const current = categoryTrends.get(product.category) || { recent: 0, previous: 0 }
        current.previous += sale._sum.quantity || 0
        categoryTrends.set(product.category, current)
      }
    })

    // Calculate trends
    const trends = Array.from(categoryTrends.entries()).map(([category, data]) => {
      const change = data.previous > 0 
        ? ((data.recent - data.previous) / data.previous) * 100 
        : data.recent > 0 ? 100 : 0

      let trend: "increasing" | "decreasing" | "stable"
      if (Math.abs(change) < 5) {
        trend = "stable"
      } else if (change > 0) {
        trend = "increasing"
      } else {
        trend = "decreasing"
      }

      // Generate factors based on trend
      const factors = []
      if (trend === "increasing") {
        factors.push("Higher customer demand")
        factors.push("Seasonal increase")
        factors.push("Marketing effectiveness")
      } else if (trend === "decreasing") {
        factors.push("Lower customer demand")
        factors.push("Seasonal decline")
        factors.push("Competition impact")
      } else {
        factors.push("Steady demand")
        factors.push("Consistent sales pattern")
      }

      return {
        category,
        trend,
        change: Math.round(Math.abs(change)),
        factors,
      }
    })

    return NextResponse.json(trends)
  } catch (error) {
    console.error("Error fetching market trends:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
