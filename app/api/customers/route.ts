import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { JsonValue } from "@prisma/client/runtime/library"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const customers = await prisma.customer.findMany({
      include: {
        sales: {
          select: {
            total: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    // Generate realistic loyalty points for customers if not in schema
    const generateLoyaltyPoints = (customer: { sales: { createdAt: Date; total: number }[] } & { address: string | null; name: string; email: string | null; id: string; allergies: string | null; isActive: boolean; createdAt: Date; updatedAt: Date; phone: string | null; dateOfBirth: Date | null; city: string | null; emergencyContact: string | null; chronicConditions: string | null; insuranceInfo: JsonValue | null }) => {
      // Base loyalty points on total purchases and customer history
      const totalPurchases = customer.sales.reduce((sum, sale) => sum + sale.total, 0);
      const daysSinceCreation = Math.floor((new Date().getTime() - customer.createdAt.getTime()) / (1000 * 60 * 60 * 24));
      
      // Generate points based on purchases and longevity
      return Math.floor(totalPurchases * 0.5) + Math.floor(daysSinceCreation / 30) * 10;
    };
    
    const customersWithStats = customers.map((customer) => {
      // Parse allergies from string to array if it exists
      let allergiesArray = [];
      try {
        if (customer.allergies) {
          allergiesArray = JSON.parse(customer.allergies);
        }
      } catch (e) {
        // If parsing fails, use empty array
        console.error("Error parsing allergies:", e);
      }
      
      // Parse insurance info if it exists
      let insuranceProvider = null;
      try {
        if (customer.insuranceInfo) {
          // Handle both string and object formats
          if (typeof customer.insuranceInfo === 'string') {
            try {
              const insuranceData = JSON.parse(customer.insuranceInfo);
              insuranceProvider = insuranceData.provider || null;
            } catch (parseError) {
              // If it's not valid JSON, use it directly
              insuranceProvider = customer.insuranceInfo;
            }
          } else if (typeof customer.insuranceInfo === 'object' && customer.insuranceInfo !== null) {
            // If it's already an object
            // Use type assertion to tell TypeScript this is a record with string keys
            const insuranceObject = customer.insuranceInfo as Record<string, any>;
            insuranceProvider = insuranceObject.provider || null;
          }
        }
      } catch (e) {
        console.error("Error parsing insurance info:", e);
      }
      
      // Calculate total purchases from sales
      const totalPurchases = customer.sales.reduce((sum, sale) => sum + sale.total, 0);
      
      // Generate realistic loyalty points
      const loyaltyPoints = generateLoyaltyPoints(customer);
      
      return {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        dateOfBirth: customer.dateOfBirth ? customer.dateOfBirth.toISOString() : null,
        address: customer.address,
        allergies: allergiesArray,
        insuranceProvider: insuranceProvider,
        loyaltyPoints: loyaltyPoints,
        totalPurchases: totalPurchases,
        lastVisit:
          customer.sales.length > 0 ? customer.sales[0].createdAt.toISOString() : customer.createdAt.toISOString(),
      };
    })

    return NextResponse.json(customersWithStats)
  } catch (error) {
    console.error("Error fetching customers:", error)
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
    
    // Validate required fields
    if (!data.name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }
    if (!data.email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }
    if (!data.phone) {
      return NextResponse.json({ error: "Phone is required" }, { status: 400 })
    }

    // Set default values for optional fields
    const dateOfBirth = data.dateOfBirth ? new Date(data.dateOfBirth) : new Date()
    // Convert allergies array to string for storage
    const allergiesString = Array.isArray(data.allergies) ? JSON.stringify(data.allergies) : null
    
    const customer = await prisma.customer.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        dateOfBirth: dateOfBirth,
        address: data.address || "",
        allergies: allergiesString,
        insuranceInfo: data.insuranceInfo || null,
      },
    })

    return NextResponse.json(customer)
  } catch (error) {
    console.error("Error creating customer:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// PUT endpoint has been moved to /api/customers/[id]/route.ts
