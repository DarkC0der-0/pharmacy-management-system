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
    const search = searchParams.get("search") || ""

    const where = {
      AND: [
        search
          ? {
              OR: [
                { batchNumber: { contains: search, mode: "insensitive" as const } },
                { product: { name: { contains: search, mode: "insensitive" as const } } },
              ],
            }
          : {},
        { isActive: true },
      ],
    }

    const batches = await prisma.batch.findMany({
      where,
      include: {
        product: {
          select: {
            name: true,
            brand: true,
            strength: true,
          },
        },
        supplier: {
          select: {
            name: true,
          },
        },
      },
      orderBy: { expiryDate: "asc" },
    })

    return NextResponse.json(batches)
  } catch (error) {
    console.error("Error fetching batches:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const data = await request.json()

    const batch = await prisma.batch.create({
      data: {
        productId: data.productId,
        batchNumber: data.batchNumber,
        expiryDate: new Date(data.expiryDate),
        manufactureDate: data.manufactureDate ? new Date(data.manufactureDate) : null,
        quantity: Number.parseInt(data.quantity),
        costPrice: Number.parseFloat(data.costPrice),
        supplierId: data.supplierId || null,
      },
    })

    return NextResponse.json(batch, { status: 201 })
  } catch (error) {
    console.error("Error creating batch:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
