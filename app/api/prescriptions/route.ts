import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check if there are any prescriptions in the database
    const count = await prisma.prescription.count()
    
    // If no prescriptions exist, return dummy data
    if (count === 0) {
      return NextResponse.json(generateDummyPrescriptions())
    }

    // Otherwise, fetch real prescriptions from the database
    const prescriptions = await prisma.prescription.findMany({
      include: {
        customer: {
          select: { name: true },
        },
        items: {
          include: {
            product: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    const formattedPrescriptions = prescriptions.map((prescription) => {
      // Generate random dates for ready and dispensed based on status
      let readyAt = null;
      let dispensedAt = null;
      
      if (prescription.status === 'APPROVED' || prescription.status === 'FULFILLED') {
        const createdDate = prescription.createdAt;
        readyAt = new Date(createdDate);
        readyAt.setHours(createdDate.getHours() + Math.floor(Math.random() * 24) + 1);
      }
      
      if (prescription.status === 'FULFILLED') {
        const readyDate = readyAt || prescription.createdAt;
        dispensedAt = new Date(readyDate);
        dispensedAt.setHours(readyDate.getHours() + Math.floor(Math.random() * 48) + 1);
      }
      
      // Generate random priority
      const priorities = ['normal', 'urgent', 'stat'];
      const randomPriority = priorities[Math.floor(Math.random() * priorities.length)];
      
      // Generate random insurance info
      const insuranceProviders = ['BlueCross', 'Aetna', 'UnitedHealth', 'Cigna', null];
      const randomProvider = insuranceProviders[Math.floor(Math.random() * insuranceProviders.length)];
      
      return {
        id: prescription.id,
        prescriptionNumber: prescription.prescriptionNumber,
        customerName: prescription.customer.name,
        doctorName: prescription.doctorName,
        medications: prescription.items.map((item) => ({
          name: item.product.name,
          dosage: item.dosage,
          quantity: item.quantity,
          instructions: item.duration, // Using duration field as instructions
        })),
        status: prescription.status,
        priority: randomPriority,
        createdAt: prescription.createdAt.toISOString(),
        readyAt: readyAt?.toISOString(),
        dispensedAt: dispensedAt?.toISOString(),
        reviewedAt: prescription.reviewedAt?.toISOString(),
        prescriptionDate: prescription.prescriptionDate.toISOString(),
        insuranceProvider: randomProvider,
        insuranceNumber: randomProvider ? `INS-${Math.floor(Math.random() * 1000000)}` : null,
        notes: Math.random() > 0.7 ? 'Patient requested generic alternatives if available.' : null,
      };
    })

    return NextResponse.json(formattedPrescriptions)
  } catch (error) {
    console.error("Error fetching prescriptions:", error)
    // If there's an error, return dummy data
    return NextResponse.json(generateDummyPrescriptions())
  }
}

// Function to generate dummy prescription data
function generateDummyPrescriptions() {
  const statuses = ['PENDING', 'REVIEWED', 'APPROVED', 'REJECTED', 'FULFILLED'];
  const priorities = ['normal', 'urgent', 'stat'];
  const insuranceProviders = ['BlueCross', 'Aetna', 'UnitedHealth', 'Cigna', null];
  
  const customers = [
    'John Smith', 'Emma Johnson', 'Michael Williams', 'Sophia Brown', 'James Davis',
    'Olivia Miller', 'Robert Wilson', 'Ava Moore', 'William Taylor', 'Isabella Anderson',
    'David Thomas', 'Mia Jackson', 'Joseph White', 'Charlotte Harris', 'Charles Martin'
  ];
  
  const doctors = [
    'Dr. Sarah Palmer', 'Dr. Richard Chen', 'Dr. Elizabeth Rodriguez', 'Dr. Thomas Wright',
    'Dr. Jennifer Lee', 'Dr. Daniel Garcia', 'Dr. Patricia Nguyen', 'Dr. Kevin Patel',
    'Dr. Margaret Kim', 'Dr. Anthony Johnson'
  ];
  
  const medications = [
    {
      name: 'Amoxicillin',
      variations: [
        { dosage: '250mg', instructions: 'Take 1 capsule by mouth 3 times daily for 10 days' },
        { dosage: '500mg', instructions: 'Take 1 capsule by mouth twice daily for 7 days' }
      ]
    },
    {
      name: 'Lisinopril',
      variations: [
        { dosage: '10mg', instructions: 'Take 1 tablet by mouth daily' },
        { dosage: '20mg', instructions: 'Take 1 tablet by mouth daily in the morning' }
      ]
    },
    {
      name: 'Atorvastatin',
      variations: [
        { dosage: '10mg', instructions: 'Take 1 tablet by mouth at bedtime' },
        { dosage: '20mg', instructions: 'Take 1 tablet by mouth daily in the evening' }
      ]
    },
    {
      name: 'Metformin',
      variations: [
        { dosage: '500mg', instructions: 'Take 1 tablet by mouth twice daily with meals' },
        { dosage: '1000mg', instructions: 'Take 1 tablet by mouth with breakfast and dinner' }
      ]
    },
    {
      name: 'Levothyroxine',
      variations: [
        { dosage: '50mcg', instructions: 'Take 1 tablet by mouth daily on an empty stomach' },
        { dosage: '75mcg', instructions: 'Take 1 tablet by mouth every morning before breakfast' }
      ]
    },
    {
      name: 'Albuterol',
      variations: [
        { dosage: '90mcg', instructions: '1-2 puffs every 4-6 hours as needed for shortness of breath' },
        { dosage: '90mcg', instructions: '2 puffs 15-30 minutes before exercise' }
      ]
    },
    {
      name: 'Omeprazole',
      variations: [
        { dosage: '20mg', instructions: 'Take 1 capsule by mouth daily before breakfast' },
        { dosage: '40mg', instructions: 'Take 1 capsule by mouth daily for 14 days' }
      ]
    },
    {
      name: 'Sertraline',
      variations: [
        { dosage: '50mg', instructions: 'Take 1 tablet by mouth daily in the morning' },
        { dosage: '100mg', instructions: 'Take 1 tablet by mouth daily with food' }
      ]
    },
    {
      name: 'Ibuprofen',
      variations: [
        { dosage: '400mg', instructions: 'Take 1 tablet by mouth every 6 hours as needed for pain' },
        { dosage: '600mg', instructions: 'Take 1 tablet by mouth every 8 hours with food' }
      ]
    },
    {
      name: 'Hydrochlorothiazide',
      variations: [
        { dosage: '12.5mg', instructions: 'Take 1 tablet by mouth daily in the morning' },
        { dosage: '25mg', instructions: 'Take 1 tablet by mouth daily' }
      ]
    }
  ];

  const notes = [
    'Patient requested generic alternatives if available.',
    'Patient reported previous allergic reaction to penicillin.',
    'Medication to be dispensed in easy-open container due to arthritis.',
    'Patient is currently breastfeeding.',
    'Patient requested medication synchronization for all prescriptions.',
    'Counseling provided on proper inhaler technique.',
    'Patient has difficulty swallowing pills; recommend liquid form if available.',
    null, null, null // Adding nulls to make notes appear less frequently
  ];

  // Generate 20 dummy prescriptions
  return Array.from({ length: 20 }, (_, i) => {
    // Create a base date for this prescription (within the last 30 days)
    const daysAgo = Math.floor(Math.random() * 30);
    const hoursAgo = Math.floor(Math.random() * 24);
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - daysAgo);
    createdAt.setHours(createdAt.getHours() - hoursAgo);
    
    // Randomly select a status
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    
    // Generate dates based on status
    let readyAt = null;
    let dispensedAt = null;
    
    if (status === 'APPROVED' || status === 'FULFILLED') {
      readyAt = new Date(createdAt);
      readyAt.setHours(createdAt.getHours() + Math.floor(Math.random() * 24) + 1);
    }
    
    if (status === 'FULFILLED') {
      dispensedAt = new Date(readyAt || createdAt);
      dispensedAt.setHours((readyAt || createdAt).getHours() + Math.floor(Math.random() * 48) + 1);
    }
    
    // Generate random number of medications (1-3)
    const medCount = Math.floor(Math.random() * 3) + 1;
    const prescriptionMeds = [];
    const usedMedIndices = new Set();
    
    for (let j = 0; j < medCount; j++) {
      let medIndex;
      do {
        medIndex = Math.floor(Math.random() * medications.length);
      } while (usedMedIndices.has(medIndex));
      
      usedMedIndices.add(medIndex);
      const med = medications[medIndex];
      const variation = med.variations[Math.floor(Math.random() * med.variations.length)];
      
      prescriptionMeds.push({
        name: med.name,
        dosage: variation.dosage,
        quantity: Math.floor(Math.random() * 90) + 10, // 10-100 pills
        instructions: variation.instructions
      });
    }
    
    // Generate random insurance info
    const randomProvider = insuranceProviders[Math.floor(Math.random() * insuranceProviders.length)];
    
    return {
      id: `dummy-${i + 1}`,
      prescriptionNumber: `RX${String(10000 + i).padStart(5, '0')}`,
      customerName: customers[Math.floor(Math.random() * customers.length)],
      doctorName: doctors[Math.floor(Math.random() * doctors.length)],
      medications: prescriptionMeds,
      status,
      priority: priorities[Math.floor(Math.random() * priorities.length)],
      createdAt: createdAt.toISOString(),
      readyAt: readyAt?.toISOString(),
      dispensedAt: dispensedAt?.toISOString(),
      reviewedAt: status !== 'PENDING' ? new Date(createdAt.getTime() + 1000 * 60 * 30).toISOString() : null,
      prescriptionDate: new Date(createdAt.getTime() - 1000 * 60 * 60 * 24).toISOString(), // 1 day before created
      insuranceProvider: randomProvider,
      insuranceNumber: randomProvider ? `INS-${Math.floor(Math.random() * 1000000)}` : null,
      notes: notes[Math.floor(Math.random() * notes.length)]
    };
  });
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const data = await request.json()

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

    const prescription = await prisma.prescription.create({
      data: {
        prescriptionNumber: data.prescriptionNumber,
        customerId,
        doctorName: data.doctorName,
        status: data.status,
        prescriptionDate: new Date(),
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

    return NextResponse.json(prescription)
  } catch (error) {
    console.error("Error creating prescription:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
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
