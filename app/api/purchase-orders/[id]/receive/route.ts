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

    const data = await request.json()
    console.log("Receiving order data:", data)

    // Process the received items in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Get the purchase order
      const purchaseOrder = await tx.purchaseOrder.findUnique({
        where: { id: params.id },
        include: {
          items: true,
        },
      })

      if (!purchaseOrder) {
        throw new Error("Purchase order not found")
      }

      // Update received quantities and create batches
      for (const receivedItem of data.items) {
        const orderItem = purchaseOrder.items.find(item => item.id === receivedItem.id)
        if (!orderItem) continue

        // Update the purchase order item's received quantity
        await tx.purchaseOrderItem.update({
          where: { id: receivedItem.id },
          data: {
            receivedQty: (orderItem.receivedQty || 0) + receivedItem.receivedQuantity,
          },
        })

        // Create a batch for the received items
        if (receivedItem.receivedQuantity > 0) {
          await tx.batch.create({
            data: {
              productId: orderItem.productId,
              batchNumber: receivedItem.batchNumber,
              quantity: receivedItem.receivedQuantity,
              costPrice: orderItem.unitPrice,
              expiryDate: new Date(receivedItem.expiryDate),
              isActive: true,
            },
          })
        }
      }

      // Check if all items are fully received
      const updatedItems = await tx.purchaseOrderItem.findMany({
        where: { purchaseOrderId: params.id },
      })

      const allFullyReceived = updatedItems.every(
        item => (item.receivedQty || 0) >= item.quantity
      )
      const someReceived = updatedItems.some(
        item => (item.receivedQty || 0) > 0
      )

      // Update purchase order status
      let newStatus = purchaseOrder.status
      if (allFullyReceived) {
        newStatus = "RECEIVED"
      } else if (someReceived) {
        newStatus = "PARTIALLY_RECEIVED"
      }

      const updatedOrder = await tx.purchaseOrder.update({
        where: { id: params.id },
        data: {
          status: newStatus,
          receivedDate: allFullyReceived ? new Date() : null,
        },
      })

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: "UPDATE",
          entity: "purchase_order",
          entityId: params.id,
          oldValues: { status: purchaseOrder.status },
          newValues: { 
            status: newStatus,
            receivedItems: data.items.length,
          },
        },
      })

      return updatedOrder
    })

    return NextResponse.json(result, { status: 200 })
  } catch (error: any) {
    console.error("Error receiving order:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
