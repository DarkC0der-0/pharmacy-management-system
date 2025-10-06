import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  // Create roles
  const adminRole = await prisma.role.create({
    data: {
      name: "admin",
      description: "System Administrator",
      permissions: [
        "user.create",
        "user.read",
        "user.update",
        "user.delete",
        "product.create",
        "product.read",
        "product.update",
        "product.delete",
        "sale.create",
        "sale.read",
        "sale.update",
        "sale.delete",
        "purchase.create",
        "purchase.read",
        "purchase.update",
        "purchase.delete",
        "customer.create",
        "customer.read",
        "customer.update",
        "customer.delete",
        "prescription.create",
        "prescription.read",
        "prescription.update",
        "prescription.delete",
        "report.read",
        "audit.read",
      ],
    },
  })

  const pharmacistRole = await prisma.role.create({
    data: {
      name: "pharmacist",
      description: "Licensed Pharmacist",
      permissions: [
        "product.read",
        "product.update",
        "sale.create",
        "sale.read",
        "customer.create",
        "customer.read",
        "customer.update",
        "prescription.create",
        "prescription.read",
        "prescription.update",
        "report.read",
      ],
    },
  })

  const cashierRole = await prisma.role.create({
    data: {
      name: "cashier",
      description: "Sales Cashier",
      permissions: ["product.read", "sale.create", "sale.read", "customer.read"],
    },
  })

  const deliveryRole = await prisma.role.create({
    data: {
      name: "delivery_agent",
      description: "Delivery Agent",
      permissions: ["delivery.read", "delivery.update"],
    },
  })

  // Create admin user
  const hashedPassword = await bcrypt.hash("admin123", 12)
  const adminUser = await prisma.user.create({
    data: {
      email: "admin@pharmacy.com",
      name: "System Administrator",
      password: hashedPassword,
      roleId: adminRole.id,
    },
  })

  // Create sample pharmacist
  const pharmacistPassword = await bcrypt.hash("pharmacist123", 12)
  const pharmacistUser = await prisma.user.create({
    data: {
      email: "pharmacist@pharmacy.com",
      name: "Dr. Sarah Johnson",
      password: pharmacistPassword,
      roleId: pharmacistRole.id,
    },
  })

  // Create suppliers
  const supplier1 = await prisma.supplier.create({
    data: {
      name: "MediSupply Corp",
      contactPerson: "John Smith",
      email: "orders@medisupply.com",
      phone: "+1-555-0123",
      address: "123 Medical District",
      city: "New York",
      country: "USA",
      paymentTerms: "Net 30",
    },
  })

  const supplier2 = await prisma.supplier.create({
    data: {
      name: "PharmaCorp International",
      contactPerson: "Maria Garcia",
      email: "sales@pharmacorp.com",
      phone: "+1-555-0456",
      address: "456 Pharma Avenue",
      city: "Chicago",
      country: "USA",
      paymentTerms: "Net 15",
    },
  })

  // Create sample products
  const products = [
    {
      name: "Paracetamol",
      genericName: "Acetaminophen",
      brand: "Tylenol",
      category: "Analgesics",
      subcategory: "Non-opioid analgesics",
      dosageForm: "tablet",
      strength: "500mg",
      barcode: "1234567890123",
      description: "Pain reliever and fever reducer",
      manufacturer: "Johnson & Johnson",
      requiresPrescription: false,
      isControlledDrug: false,
      minStockLevel: 50,
      maxStockLevel: 500,
      unitPrice: 0.25,
      sellingPrice: 0.5,
    },
    {
      name: "Amoxicillin",
      genericName: "Amoxicillin",
      brand: "Amoxil",
      category: "Antibiotics",
      subcategory: "Penicillins",
      dosageForm: "capsule",
      strength: "250mg",
      barcode: "2345678901234",
      description: "Antibiotic for bacterial infections",
      manufacturer: "GlaxoSmithKline",
      requiresPrescription: true,
      isControlledDrug: false,
      minStockLevel: 30,
      maxStockLevel: 200,
      unitPrice: 1.5,
      sellingPrice: 3.0,
    },
    {
      name: "Lisinopril",
      genericName: "Lisinopril",
      brand: "Prinivil",
      category: "Cardiovascular",
      subcategory: "ACE Inhibitors",
      dosageForm: "tablet",
      strength: "10mg",
      barcode: "3456789012345",
      description: "ACE inhibitor for high blood pressure",
      manufacturer: "Merck",
      requiresPrescription: true,
      isControlledDrug: false,
      minStockLevel: 25,
      maxStockLevel: 150,
      unitPrice: 2.0,
      sellingPrice: 4.5,
    },
    {
      name: "Morphine Sulfate",
      genericName: "Morphine Sulfate",
      brand: "MS Contin",
      category: "Analgesics",
      subcategory: "Opioid analgesics",
      dosageForm: "tablet",
      strength: "15mg",
      barcode: "4567890123456",
      description: "Controlled substance for severe pain",
      manufacturer: "Purdue Pharma",
      requiresPrescription: true,
      isControlledDrug: true,
      minStockLevel: 10,
      maxStockLevel: 50,
      unitPrice: 5.0,
      sellingPrice: 12.0,
    },
  ]

  for (const productData of products) {
    const product = await prisma.product.create({
      data: productData,
    })

    // Create batches for each product
    await prisma.batch.create({
      data: {
        productId: product.id,
        batchNumber: `BATCH-${product.id.slice(-6)}-001`,
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
        manufactureDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        quantity: 100,
        costPrice: productData.unitPrice,
        supplierId: Math.random() > 0.5 ? supplier1.id : supplier2.id,
      },
    })
  }

  // Create sample customers
  const customers = [
    {
      name: "Alice Johnson",
      email: "alice@email.com",
      phone: "+1-555-1001",
      dateOfBirth: new Date("1985-03-15"),
      address: "789 Oak Street",
      city: "New York",
      allergies: "Penicillin",
      chronicConditions: "Hypertension",
    },
    {
      name: "Bob Smith",
      email: "bob@email.com",
      phone: "+1-555-1002",
      dateOfBirth: new Date("1978-07-22"),
      address: "321 Pine Avenue",
      city: "Chicago",
      allergies: "None known",
      chronicConditions: "Diabetes Type 2",
    },
  ]

  for (const customerData of customers) {
    await prisma.customer.create({
      data: customerData,
    })
  }

  // Create sample drug interactions
  const paracetamol = await prisma.product.findFirst({
    where: { name: "Paracetamol" },
  })
  const morphine = await prisma.product.findFirst({
    where: { name: "Morphine Sulfate" },
  })

  if (paracetamol && morphine) {
    await prisma.drugInteraction.create({
      data: {
        productId: paracetamol.id,
        interactsWithId: morphine.id,
        severity: "MODERATE",
        description: "May increase risk of liver toxicity when used together in high doses",
      },
    })
  }

  console.log("Database seeded successfully!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
