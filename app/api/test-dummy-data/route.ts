import { NextResponse } from "next/server"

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
    }
  ];

  const notes = [
    'Patient requested generic alternatives if available.',
    'Patient reported previous allergic reaction to penicillin.',
    'Medication to be dispensed in easy-open container due to arthritis.',
    'Patient is currently breastfeeding.',
    'Patient requested medication synchronization for all prescriptions.',
    null, null // Adding nulls to make notes appear less frequently
  ];

  // Generate 10 dummy prescriptions
  return Array.from({ length: 10 }, (_, i) => {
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

export async function GET() {
  try {
    // Return dummy data
    return NextResponse.json(generateDummyPrescriptions())
  } catch (error) {
    console.error("Error generating dummy data:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
