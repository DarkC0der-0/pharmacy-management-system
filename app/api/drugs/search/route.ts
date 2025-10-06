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
    const query = searchParams.get("q")?.toLowerCase() || ""

    if (!query || query.length < 2) {
      return NextResponse.json([])
    }

    // Search products from database
    const products = await prisma.product.findMany({
      where: {
        AND: [
          {
            OR: [
              { name: { contains: query } },
              { genericName: { contains: query } },
              { brand: { contains: query } },
            ],
          },
          { isActive: true },
        ],
      },
      select: {
        id: true,
        name: true,
        genericName: true,
        category: true,
      },
      take: 20,
      orderBy: { name: "asc" },
    })

    return NextResponse.json(products)
  } catch (error) {
    console.error("Error searching drugs:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
