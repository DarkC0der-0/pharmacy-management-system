import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check various compliance items
    const complianceItems = [
      {
        id: "dea-registration",
        title: "DEA Registration",
        description: "Drug Enforcement Administration registration for controlled substances",
        status: "compliant" as const,
        lastChecked: new Date().toISOString(),
        nextDue: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 100,
      },
      {
        id: "state-license",
        title: "State Pharmacy License",
        description: "Valid state pharmacy operating license",
        status: "compliant" as const,
        lastChecked: new Date().toISOString(),
        nextDue: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 100,
      },
      {
        id: "controlled-substances",
        title: "Controlled Substances Inventory",
        description: "Proper tracking and reporting of controlled substances",
        status: "warning" as const,
        lastChecked: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        nextDue: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 75,
      },
      {
        id: "expired-medications",
        title: "Expired Medication Disposal",
        description: "Proper disposal of expired medications according to regulations",
        status: "critical" as const,
        lastChecked: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        nextDue: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 25,
      },
      {
        id: "hipaa-compliance",
        title: "HIPAA Compliance",
        description: "Patient privacy and data protection compliance",
        status: "compliant" as const,
        lastChecked: new Date().toISOString(),
        nextDue: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 100,
      },
      {
        id: "temperature-monitoring",
        title: "Temperature Monitoring",
        description: "Proper storage temperature monitoring for medications",
        status: "warning" as const,
        lastChecked: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        nextDue: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        progress: 80,
      },
    ]

    return NextResponse.json(complianceItems)
  } catch (error) {
    console.error("Error fetching compliance data:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
