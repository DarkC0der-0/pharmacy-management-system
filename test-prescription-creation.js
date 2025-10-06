// Simple test script to verify prescription creation functionality
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testPrescriptionCreation() {
  try {
    console.log('Starting prescription creation test...');
    
    // 1. Find or create a test customer
    let customer = await prisma.customer.findFirst({
      where: { name: 'Test Customer' },
    });
    
    if (!customer) {
      console.log('Creating test customer...');
      customer = await prisma.customer.create({
        data: {
          name: 'Test Customer',
          email: 'test.customer@example.com',
          phone: '555-123-4567',
          dateOfBirth: new Date('1990-01-01'),
          address: '123 Test St',
          allergies: 'None',
        },
      });
    }
    console.log('Test customer ID:', customer.id);
    
    // 2. Find a product that requires prescription
    let product = await prisma.product.findFirst({
      where: { requiresPrescription: true },
    });
    
    if (!product) {
      console.log('Creating test product...');
      product = await prisma.product.create({
        data: {
          name: 'Test Medication',
          category: 'Antibiotics',
          dosageForm: 'Tablet',
          strength: '500mg',
          requiresPrescription: true,
          unitPrice: 10.0,
          sellingPrice: 15.0,
        },
      });
    }
    console.log('Test product ID:', product.id);
    
    // 3. Create a prescription
    const prescriptionNumber = `RX-TEST-${Date.now()}`;
    console.log('Creating prescription with number:', prescriptionNumber);
    
    const prescription = await prisma.prescription.create({
      data: {
        prescriptionNumber,
        customerId: customer.id,
        doctorName: 'Dr. Test Doctor',
        status: 'PENDING',
        prescriptionDate: new Date(),
        notes: 'Test prescription created via script',
        items: {
          create: [
            {
              productId: product.id,
              quantity: 30,
              dosage: '1 tablet daily',
              duration: 'Take for 30 days',
              isFulfilled: false,
            },
          ],
        },
      },
      include: {
        customer: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });
    
    console.log('Prescription created successfully:');
    console.log('ID:', prescription.id);
    console.log('Number:', prescription.prescriptionNumber);
    console.log('Customer:', prescription.customer.name);
    console.log('Doctor:', prescription.doctorName);
    console.log('Status:', prescription.status);
    console.log('Items:', prescription.items.map(item => ({
      product: item.product.name,
      dosage: item.dosage,
      quantity: item.quantity,
      instructions: item.duration,
    })));
    
    console.log('\nTest completed successfully!');
    return prescription;
  } catch (error) {
    console.error('Error in test:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testPrescriptionCreation();
