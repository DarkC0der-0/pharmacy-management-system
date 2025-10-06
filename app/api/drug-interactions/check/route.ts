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

    const { drugIds } = await request.json()

    console.log("Checking interactions for drug IDs:", drugIds)

    if (!drugIds || drugIds.length < 2) {
      return NextResponse.json([])
    }

    // Fetch drug interactions from database
    const interactions = await prisma.drugInteraction.findMany({
      where: {
        AND: [
          { productId: { in: drugIds } },
          { interactsWithId: { in: drugIds } },
        ],
      },
      include: {
        product: {
          select: {
            name: true,
            genericName: true,
          },
        },
        interactsWith: {
          select: {
            name: true,
            genericName: true,
          },
        },
      },
    })

    console.log("Found interactions:", interactions.length)

    // Transform to expected format
    const formattedInteractions = interactions.map((interaction) => ({
      id: interaction.id,
      drug1: interaction.product.name,
      drug2: interaction.interactsWith.name,
      severity: interaction.severity.toLowerCase() as "minor" | "moderate" | "major",
      description: interaction.description || "No description available",
      clinicalEffect: interaction.description || "Clinical effect not specified",
      management: "Consult healthcare provider for guidance",
    }))

    return NextResponse.json(formattedInteractions)
  } catch (error) {
    console.error("Error checking drug interactions:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
