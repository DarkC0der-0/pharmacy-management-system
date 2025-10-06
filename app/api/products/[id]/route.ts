import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check permissions (temporarily disabled for development)
    // if (session.user.permissions && !session.user.permissions.includes("product.update")) {
    //   return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    // }

    const data = await request.json()

    const product = await prisma.product.update({
      where: { id: params.id },
      data: {
        name: data.name,
        genericName: data.genericName,
        brand: data.brand,
        category: data.category,
        subcategory: data.subcategory,
        dosageForm: data.dosageForm,
        strength: data.strength,
        barcode: data.barcode,
        description: data.description,
        manufacturer: data.manufacturer,
        requiresPrescription: data.requiresPrescription,
        isControlledDrug: data.isControlledDrug,
        minStockLevel: data.minStockLevel,
        maxStockLevel: data.maxStockLevel,
        unitPrice: Number.parseFloat(data.unitPrice),
        sellingPrice: Number.parseFloat(data.sellingPrice),
        isActive: data.isActive,
      },
    })

    return NextResponse.json(product)
  } catch (error) {
    console.error("Error updating product:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check permissions (temporarily disabled for development)
    // if (session.user.permissions && !session.user.permissions.includes("product.delete")) {
    //   return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    // }

    // Soft delete by setting isActive to false
    const product = await prisma.product.update({
      where: { id: params.id },
      data: { isActive: false },
    })

    return NextResponse.json(product)
  } catch (error) {
    console.error("Error deleting product:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
