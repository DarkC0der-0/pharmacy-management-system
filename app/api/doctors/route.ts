import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get unique doctor names from prescriptions
    const prescriptions = await prisma.prescription.findMany({
      select: {
        doctorName: true,
      },
      distinct: ['doctorName'],
      where: {
        doctorName: {
          not: "",
        },
      },
    })

    // If no doctors found in prescriptions, return some default doctor names
    if (prescriptions.length === 0) {
      return NextResponse.json([
        { id: "1", name: "Dr. Sarah Palmer" },
        { id: "2", name: "Dr. Richard Chen" },
        { id: "3", name: "Dr. Elizabeth Rodriguez" },
        { id: "4", name: "Dr. Thomas Wright" },
        { id: "5", name: "Dr. Jennifer Lee" },
        { id: "6", name: "Dr. Daniel Garcia" },
        { id: "7", name: "Dr. Patricia Nguyen" },
        { id: "8", name: "Dr. Kevin Patel" },
        { id: "9", name: "Dr. Margaret Kim" },
        { id: "10", name: "Dr. Anthony Johnson" }
      ])
    }

    // Format the doctor names
    const doctors = prescriptions.map((prescription, index) => ({
      id: (index + 1).toString(),
      name: prescription.doctorName
    }))

    return NextResponse.json(doctors)
  } catch (error) {
    console.error("Error fetching doctors:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
