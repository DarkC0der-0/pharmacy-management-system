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

    // Fetch from audit logs since StockAdjustment model doesn't exist yet
    const adjustments = await prisma.auditLog.findMany({
      where: {
        action: "STOCK_ADJUSTMENT",
        ...(search
          ? {
              OR: [
                { entity: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        user: {
          select: {
            name: true,
          },
        },
      },
      orderBy: { timestamp: "desc" },
      take: 100,
    })

    // Transform audit logs to match expected format
    const transformedAdjustments = await Promise.all(
      adjustments.map(async (log) => {
        const batch = await prisma.batch.findUnique({
          where: { id: log.entityId },
          include: {
            product: {
              select: {
                name: true,
                brand: true,
                strength: true,
              },
            },
          },
        })

        return {
          id: log.id,
          product: batch?.product || { name: "Unknown", brand: "", strength: "" },
          batch: { batchNumber: (log.newValues as any)?.batchNumber || "N/A" },
          adjustmentType: (log.newValues as any)?.adjustmentType || "CORRECTION",
          quantity: Math.abs(
            ((log.newValues as any)?.quantity || 0) - ((log.oldValues as any)?.quantity || 0)
          ),
          reason: (log.newValues as any)?.reason || "",
          user: log.user,
          createdAt: log.timestamp.toISOString(),
        }
      })
    )

    return NextResponse.json(transformedAdjustments)
  } catch (error) {
    console.error("Error fetching stock adjustments:", error)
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
    console.log("Received adjustment data:", data)

    // Validate required fields
    if (!data.productId || !data.batchId || !data.adjustmentType || !data.quantity || !data.reason) {
      const missingFields = []
      if (!data.productId) missingFields.push("productId")
      if (!data.batchId) missingFields.push("batchId")
      if (!data.adjustmentType) missingFields.push("adjustmentType")
      if (!data.quantity) missingFields.push("quantity")
      if (!data.reason) missingFields.push("reason")

      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(", ")}` },
        { status: 400 }
      )
    }

    // Create adjustment and update batch quantity in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Get current batch
      const batch = await tx.batch.findUnique({
        where: { id: data.batchId },
      })

      if (!batch) {
        throw new Error("Batch not found")
      }

      // Calculate new quantity based on adjustment type
      let newQuantity = batch.quantity
      const adjustmentQuantity = Number.parseInt(data.quantity)

      switch (data.adjustmentType) {
        case "INCREASE":
          newQuantity += adjustmentQuantity
          break
        case "DECREASE":
          newQuantity -= adjustmentQuantity
          if (newQuantity < 0) {
            throw new Error("Adjustment would result in negative stock")
          }
          break
        case "CORRECTION":
          // For correction, the quantity is the new absolute value
          newQuantity = adjustmentQuantity
          break
      }

      // Update batch quantity
      await tx.batch.update({
        where: { id: data.batchId },
        data: { quantity: newQuantity },
      })

      // Get updated batch info for response
      const updatedBatch = await tx.batch.findUnique({
        where: { id: data.batchId },
        include: {
          product: {
            select: {
              name: true,
              brand: true,
              strength: true,
            },
          },
        },
      })

      const adjustment = {
        id: `adj-${Date.now()}`,
        productId: data.productId,
        batchId: data.batchId,
        adjustmentType: data.adjustmentType,
        quantity: adjustmentQuantity,
        reason: data.reason,
        product: updatedBatch?.product,
        batch: {
          batchNumber: updatedBatch?.batchNumber,
        },
        user: {
          name: session.user.name,
        },
        createdAt: new Date().toISOString(),
      }

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: "STOCK_ADJUSTMENT",
          entity: "batch",
          entityId: data.batchId,
          oldValues: { quantity: batch.quantity },
          newValues: { 
            quantity: newQuantity,
            adjustmentType: data.adjustmentType,
            reason: data.reason,
            batchNumber: batch.batchNumber,
          },
        },
      })

      return adjustment
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error: any) {
    console.error("Error creating stock adjustment:", error)
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
