import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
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

    const prescriptionId = params.id

    const prescription = await prisma.prescription.findUnique({
      where: { id: prescriptionId },
      include: {
        customer: {
          select: { id: true, name: true, email: true },
        },
        items: {
          include: {
            product: {
              select: { id: true, name: true, dosageForm: true, strength: true },
            },
          },
        },
      },
    })

    if (!prescription) {
      return NextResponse.json({ error: "Prescription not found" }, { status: 404 })
    }

    // Format the prescription data for the frontend
    const formattedPrescription = {
      id: prescription.id,
      prescriptionNumber: prescription.prescriptionNumber,
      customerId: prescription.customerId,
      customerName: prescription.customer.name,
      doctorName: prescription.doctorName,
      medications: prescription.items.map((item) => ({
        name: item.product.name,
        dosage: item.dosage,
        quantity: item.quantity,
        instructions: item.duration,
      })),
      status: prescription.status,
      createdAt: prescription.createdAt.toISOString(),
      prescriptionDate: prescription.prescriptionDate.toISOString(),
      notes: prescription.notes,
    }

    return NextResponse.json(formattedPrescription)
  } catch (error) {
    console.error("Error fetching prescription:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const data = await request.json()
    const prescriptionId = params.id

    // Check if prescription exists
    const existingPrescription = await prisma.prescription.findUnique({
      where: { id: prescriptionId },
      include: { items: true }
    })

    if (!existingPrescription) {
      return NextResponse.json({ error: "Prescription not found" }, { status: 404 })
    }

    // Use provided customerId if available, otherwise find or create customer by name
    let customerId = data.customerId
    
    if (!customerId && data.customerName) {
      let customer = await prisma.customer.findFirst({
        where: { name: data.customerName },
      })

      if (!customer) {
        customer = await prisma.customer.create({
          data: {
            name: data.customerName,
            email: `${data.customerName.toLowerCase().replace(/\s+/g, ".")}@example.com`,
            phone: "000-000-0000",
            dateOfBirth: new Date("1990-01-01"),
            address: "",
            allergies: "",
          },
        })
      }
      customerId = customer.id
    }

    // Find product IDs for each medication name
    const medicationItems = await Promise.all(
      data.medications.map(async (med: any) => {
        // Find the product by name
        const product = await prisma.product.findFirst({
          where: { name: med.name },
        })

        // If product not found, use a placeholder ID
        const productId = product?.id || "1"

        return {
          productId,
          quantity: med.quantity,
          dosage: med.dosage,
          duration: med.instructions || "As directed",
          isFulfilled: false
        }
      })
    )

    // Delete existing prescription items
    await prisma.prescriptionItem.deleteMany({
      where: { prescriptionId }
    })

    // Update prescription and create new items
    const updatedPrescription = await prisma.prescription.update({
      where: { id: prescriptionId },
      data: {
        prescriptionNumber: data.prescriptionNumber,
        customerId,
        doctorName: data.doctorName,
        status: data.status,
        notes: data.notes || "",
        items: {
          create: medicationItems,
        },
      },
      include: {
        customer: true,
        items: {
          include: {
            product: true
          }
        }
      }
    })

    return NextResponse.json(updatedPrescription)
  } catch (error) {
    console.error("Error updating prescription:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const prescriptionId = params.id

    // Check if prescription exists
    const existingPrescription = await prisma.prescription.findUnique({
      where: { id: prescriptionId }
    })

    if (!existingPrescription) {
      return NextResponse.json({ error: "Prescription not found" }, { status: 404 })
    }

    // Delete prescription items first
    await prisma.prescriptionItem.deleteMany({
      where: { prescriptionId }
    })

    // Delete the prescription
    await prisma.prescription.delete({
      where: { id: prescriptionId }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting prescription:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
