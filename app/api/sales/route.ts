import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const data = await request.json()

    // Generate sale number
    const saleCount = await prisma.sale.count()
    const saleNumber = `SALE-${String(saleCount + 1).padStart(6, "0")}`

    // Create sale with items in a transaction
    const sale = await prisma.$transaction(async (tx) => {
      // Create the sale
      const newSale = await tx.sale.create({
        data: {
          saleNumber,
          customerId: data.customerId,
          userId: session.user.id,
          subtotal: data.subtotal,
          tax: data.tax,
          total: data.total,
          paymentMethod: data.paymentMethod,
          paymentStatus: "COMPLETED",
        },
      })

      // Create sale items and update stock
      for (const item of data.items) {
        await tx.saleItem.create({
          data: {
            saleId: newSale.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            total: item.total,
          },
        })

        // Update stock by reducing from oldest batches first (FIFO)
        const batches = await tx.batch.findMany({
          where: {
            productId: item.productId,
            isActive: true,
            quantity: { gt: 0 },
          },
          orderBy: { expiryDate: "asc" },
        })

        let remainingQuantity = item.quantity
        for (const batch of batches) {
          if (remainingQuantity <= 0) break

          const quantityToReduce = Math.min(batch.quantity, remainingQuantity)

          await tx.batch.update({
            where: { id: batch.id },
            data: { quantity: batch.quantity - quantityToReduce },
          })

          remainingQuantity -= quantityToReduce
        }

        // Create audit log for stock reduction
        await tx.auditLog.create({
          data: {
            userId: session.user.id,
            action: "SALE",
            entity: "product",
            entityId: item.productId,
            newValues: {
              saleId: newSale.id,
              quantitySold: item.quantity,
              saleNumber,
            },
          },
        })
      }

      return newSale
    })

    // Fetch the complete sale with items for response
    const completeSale = await prisma.sale.findUnique({
      where: { id: sale.id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        customer: true,
      },
    })

    return NextResponse.json(completeSale, { status: 201 })
  } catch (error) {
    console.error("Error processing sale:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "50")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    const where: any = {}

    if (startDate && endDate) {
      where.saleDate = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      }
    }

    const [sales, total] = await Promise.all([
      prisma.sale.findMany({
        where,
        include: {
          items: {
            include: {
              product: true,
            },
          },
          customer: true,
          user: {
            select: {
              name: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { saleDate: "desc" },
      }),
      prisma.sale.count({ where }),
    ])

    return NextResponse.json({
      sales,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching sales:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
