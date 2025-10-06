import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Update the purchase order status to APPROVED
    const updatedOrder = await prisma.purchaseOrder.update({
      where: { id: params.id },
      data: { status: "APPROVED" },
      include: {
        supplier: true,
        user: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: "UPDATE",
        entity: "purchase_order",
        entityId: params.id,
        oldValues: { status: "PENDING" },
        newValues: { status: "APPROVED" },
      },
    })

    return NextResponse.json(updatedOrder, { status: 200 })
  } catch (error: any) {
    console.error("Error approving purchase order:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
