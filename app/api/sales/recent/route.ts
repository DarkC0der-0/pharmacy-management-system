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

    const { searchParams } = new URL(request.url)
    const timeFilter = searchParams.get("timeFilter") || "today"

    // Calculate date range based on time filter
    const now = new Date()
    let startDate: Date

    switch (timeFilter) {
      case "today":
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0)
        break
      case "week":
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case "month":
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        break
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0)
    }

    // Fetch recent sales
    const sales = await prisma.sale.findMany({
      where: {
        saleDate: {
          gte: startDate,
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        customer: true,
      },
      orderBy: { saleDate: "desc" },
      take: 50, // Limit to 50 most recent sales
    })

    // Transform the data to match the expected format
    const transformedSales = sales.map((sale) => ({
      id: sale.id,
      timestamp: sale.saleDate.toISOString(),
      customer: sale.customer
        ? {
            id: sale.customer.id,
            name: sale.customer.name,
          }
        : null,
      items: sale.items.map((item) => ({
        id: item.id,
        name: item.product.name,
        quantity: item.quantity,
        price: Number(item.unitPrice),
        discount: 0, // Add discount if you track it in the database
      })),
      total: Number(sale.total),
      paymentMethod: sale.paymentMethod,
      hasPrescription: sale.items.some((item) => item.product.requiresPrescription),
      hasControlledDrugs: sale.items.some((item) => item.product.isControlledDrug),
    }))

    return NextResponse.json(transformedSales)
  } catch (error) {
    console.error("Error fetching recent sales:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
