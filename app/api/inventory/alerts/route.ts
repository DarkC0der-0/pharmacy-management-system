import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get current date for expiry calculations
    const now = new Date()
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

    // Get products with current stock levels
    const products = await prisma.product.findMany({
      where: { isActive: true },
      include: {
        batches: {
          where: { isActive: true },
          select: { quantity: true },
        },
      },
    })

    // Calculate current stock and identify low/out of stock items
    const lowStock: any[] = []
    const outOfStock: any[] = []

    for (const product of products) {
      const currentStock = product.batches.reduce((sum, batch) => sum + batch.quantity, 0)

      if (currentStock === 0) {
        outOfStock.push({
          ...product,
          currentStock,
          lastStockDate: null, // You might want to track this separately
        })
      } else if (currentStock <= product.minStockLevel) {
        lowStock.push({
          ...product,
          currentStock,
        })
      }
    }

    // Get expiring batches
    const expiringSoon = await prisma.batch.findMany({
      where: {
        isActive: true,
        expiryDate: {
          gte: now,
          lte: thirtyDaysFromNow,
        },
      },
      include: {
        product: {
          select: {
            name: true,
            brand: true,
            strength: true,
          },
        },
      },
      orderBy: { expiryDate: "asc" },
    })

    // Add days left calculation
    const expiringSoonWithDays = expiringSoon.map((batch) => ({
      ...batch,
      daysLeft: Math.ceil((batch.expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
    }))

    // Get expired batches
    const expired = await prisma.batch.findMany({
      where: {
        isActive: true,
        expiryDate: {
          lt: now,
        },
      },
      include: {
        product: {
          select: {
            name: true,
            brand: true,
            strength: true,
          },
        },
      },
      orderBy: { expiryDate: "desc" },
    })

    return NextResponse.json({
      lowStock,
      outOfStock,
      expiringSoon: expiringSoonWithDays,
      expired,
    })
  } catch (error) {
    console.error("Error fetching alerts:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
