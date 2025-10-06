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
    const category = searchParams.get("category")
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "50")

    const where = {
      AND: [
        search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" as const } },
                { genericName: { contains: search, mode: "insensitive" as const } },
                { brand: { contains: search, mode: "insensitive" as const } },
                { barcode: { contains: search, mode: "insensitive" as const } },
              ],
            }
          : {},
        category ? { category } : {},
        { isActive: true },
      ],
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          batches: {
            where: { isActive: true },
            select: { quantity: true },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { name: "asc" },
      }),
      prisma.product.count({ where }),
    ])

    // Calculate current stock for each product
    const productsWithStock = products.map((product) => ({
      ...product,
      currentStock: product.batches.reduce((sum, batch) => sum + batch.quantity, 0),
    }))

    return NextResponse.json({
      products: productsWithStock,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching products:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check permissions (allow if permissions array doesn't exist or includes product.create)
    // Temporarily disabled for development - uncomment in production
    // if (session.user.permissions && !session.user.permissions.includes("product.create")) {
    //   return NextResponse.json({ error: "Forbidden - Missing product.create permission" }, { status: 403 })
    // }

    const data = await request.json()
    console.log("Received product data:", data)

    // Validate required fields
    if (!data.name || !data.category || !data.dosageForm || !data.unitPrice || !data.sellingPrice) {
      const missingFields = []
      if (!data.name) missingFields.push("name")
      if (!data.category) missingFields.push("category")
      if (!data.dosageForm) missingFields.push("dosageForm")
      if (!data.unitPrice) missingFields.push("unitPrice")
      if (!data.sellingPrice) missingFields.push("sellingPrice")
      
      console.error("Missing required fields:", missingFields)
      return NextResponse.json({ 
        error: `Missing required fields: ${missingFields.join(", ")}` 
      }, { status: 400 })
    }

    // Create product with initial batch in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create the product
      const product = await tx.product.create({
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
          requiresPrescription: data.requiresPrescription || false,
          isControlledDrug: data.isControlledDrug || false,
          minStockLevel: data.minStockLevel || 10,
          maxStockLevel: data.maxStockLevel || 1000,
          unitPrice: Number.parseFloat(data.unitPrice),
          sellingPrice: Number.parseFloat(data.sellingPrice),
          isActive: data.isActive !== false,
        },
      })

      // Create initial batch if quantity is provided
      if (data.quantity && Number.parseInt(data.quantity) > 0) {
        const expiryDate = data.expiryDate 
          ? new Date(data.expiryDate) 
          : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // Default: 1 year from now

        await tx.batch.create({
          data: {
            productId: product.id,
            batchNumber: `BATCH-${Date.now()}`,
            quantity: Number.parseInt(data.quantity),
            costPrice: Number.parseFloat(data.unitPrice),
            expiryDate: expiryDate,
            isActive: true,
          },
        })
      }

      return product
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error) {
    console.error("Error creating product:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
