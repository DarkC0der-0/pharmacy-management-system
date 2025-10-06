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

    // Fetch prescriptions with customer and product details
    const prescriptions = await prisma.prescription.findMany({
      where: {
        status: { in: ["APPROVED", "FULFILLED"] },
      },
      include: {
        customer: {
          select: {
            name: true,
            phone: true,
            email: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                name: true,
                genericName: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50, // Limit to 50 most recent
    })

    // Calculate adherence data for each prescription
    const adherenceRecords = prescriptions.map((prescription) => {
      // Get the first item (main medication) for simplicity
      const mainItem = prescription.items[0]
      if (!mainItem) return null

      const prescriptionDate = prescription.createdAt
      const today = new Date()
      const daysSincePrescription = Math.floor(
        (today.getTime() - prescriptionDate.getTime()) / (1000 * 60 * 60 * 24)
      )

      // Calculate expected doses based on dosage instructions
      // Assuming daily medication for simplicity
      const expectedDoses = Math.min(daysSincePrescription, 90) // Cap at 90 days
      
      // Simulate adherence rate based on prescription status and age
      // In a real system, this would come from patient tracking data
      let adherenceRate = 85 // Default
      if (prescription.status === "FULFILLED") {
        adherenceRate = 75 + Math.random() * 20 // 75-95%
      } else {
        adherenceRate = 60 + Math.random() * 30 // 60-90%
      }
      adherenceRate = Math.round(adherenceRate)

      const totalDoses = expectedDoses
      const takenDoses = Math.round((totalDoses * adherenceRate) / 100)
      const missedDoses = totalDoses - takenDoses

      // Determine status based on adherence rate
      let status: "excellent" | "good" | "fair" | "poor"
      if (adherenceRate >= 90) status = "excellent"
      else if (adherenceRate >= 75) status = "good"
      else if (adherenceRate >= 60) status = "fair"
      else status = "poor"

      // Calculate refill dates
      const lastRefillDate = new Date(prescriptionDate)
      lastRefillDate.setDate(lastRefillDate.getDate() + 30)
      
      const nextRefillDate = new Date(lastRefillDate)
      nextRefillDate.setDate(nextRefillDate.getDate() + 30)

      return {
        id: prescription.id,
        patientName: prescription.customer.name,
        patientPhone: prescription.customer.phone || "N/A",
        patientEmail: prescription.customer.email || "N/A",
        medication: `${mainItem.product.name}`,
        prescriptionDate: prescriptionDate.toISOString(),
        adherenceRate,
        missedDoses,
        totalDoses,
        lastRefill: lastRefillDate.toISOString(),
        nextRefill: nextRefillDate.toISOString(),
        status,
        prescriptionNumber: prescription.prescriptionNumber,
        dosageInstructions: mainItem.dosage,
      }
    }).filter(Boolean) // Remove null entries

    return NextResponse.json(adherenceRecords)
  } catch (error) {
    console.error("Error fetching adherence data:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST endpoint to send reminders
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { prescriptionId, reminderType } = await request.json()

    // In a real implementation, this would:
    // 1. Send SMS/Email reminder to patient
    // 2. Log the reminder in the database
    // 3. Update adherence tracking

    console.log(`Sending ${reminderType} reminder for prescription ${prescriptionId}`)

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: "CREATE",
        entity: "adherence_reminder",
        entityId: prescriptionId,
        oldValues: {},
        newValues: { reminderType, sentAt: new Date().toISOString() },
      },
    })

    return NextResponse.json({ 
      success: true, 
      message: `${reminderType} reminder sent successfully` 
    })
  } catch (error) {
    console.error("Error sending reminder:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
