import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch all active batches for the product
    const batches = await prisma.batch.findMany({
      where: {
        productId: params.id,
        isActive: true,
        quantity: {
          gt: 0, // Only show batches with stock
        },
      },
      orderBy: {
        expiryDate: "asc", // Show batches expiring soonest first
      },
      select: {
        id: true,
        batchNumber: true,
        quantity: true,
        expiryDate: true,
        costPrice: true,
      },
    })

    return NextResponse.json(batches)
  } catch (error) {
    console.error("Error fetching product batches:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
