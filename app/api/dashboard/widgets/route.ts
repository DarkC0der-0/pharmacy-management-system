import { NextResponse } from 'next/server'

// Mock data for various dashboard widgets
export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const widgetId = url.searchParams.get('widgetId')
    
    // Return specific widget data if widgetId is provided
    if (widgetId) {
      const data = generateWidgetData(widgetId)
      return NextResponse.json({ success: true, data })
    }
    
    // Return all widget data if no widgetId is provided
    const allData = {
      medicationAdherence: generateWidgetData('medication-adherence'),
      pendingPrescriptions: generateWidgetData('pending-prescriptions'),
      expiringMedications: generateWidgetData('expiring-medications'),
      recentCustomers: generateWidgetData('recent-customers'),
      dailySchedule: generateWidgetData('daily-schedule'),
      posShortcuts: generateWidgetData('pos-shortcuts'),
      prescriptionMetrics: generateWidgetData('prescription-metrics'),
      recentTransactions: generateWidgetData('recent-transactions'),
      popularProducts: generateWidgetData('popular-products'),
      dailySales: generateWidgetData('daily-sales'),
      cashierMetrics: generateWidgetData('cashier-metrics'),
      supplierManagement: generateWidgetData('supplier-management'),
      complianceMonitoring: generateWidgetData('compliance-monitoring')
    }
    
    return NextResponse.json({ success: true, data: allData })
  } catch (error) {
    console.error('Dashboard API error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch dashboard data' },
      { status: 500 }
    )
  }
}

function generateWidgetData(widgetId: string) {
  switch (widgetId) {
    case 'medication-adherence':
      return generateMedicationAdherenceData()
    case 'pending-prescriptions':
      return generatePendingPrescriptionsData()
    case 'expiring-medications':
      return generateExpiringMedicationsData()
    case 'recent-customers':
      return generateRecentCustomersData()
    case 'daily-schedule':
      return generateDailyScheduleData()
    case 'pos-shortcuts':
      return generatePosShortcutsData()
    case 'prescription-metrics':
      return generatePrescriptionMetricsData()
    case 'recent-transactions':
      return generateRecentTransactionsData()
    case 'popular-products':
      return generatePopularProductsData()
    case 'daily-sales':
      return generateDailySalesData()
    case 'cashier-metrics':
      return generateCashierMetricsData()
    case 'supplier-management':
      return generateSupplierManagementData()
    case 'compliance-monitoring':
      return generateComplianceMonitoringData()
    default:
      return { message: 'No data available for this widget' }
  }
}

// Mock data generators for each widget
function generateMedicationAdherenceData() {
  const patients = [
    { id: 'P1001', name: 'John Smith', adherenceRate: 92, riskLevel: 'low' },
    { id: 'P1002', name: 'Maria Garcia', adherenceRate: 78, riskLevel: 'medium' },
    { id: 'P1003', name: 'Robert Johnson', adherenceRate: 65, riskLevel: 'high' },
    { id: 'P1004', name: 'Sarah Williams', adherenceRate: 88, riskLevel: 'low' },
    { id: 'P1005', name: 'David Brown', adherenceRate: 45, riskLevel: 'critical' }
  ]
  
  const medications = [
    { id: 'M1001', name: 'Lisinopril', patientId: 'P1001', nextDose: '2025-08-20T08:00:00Z', adherenceRate: 95 },
    { id: 'M1002', name: 'Metformin', patientId: 'P1002', nextDose: '2025-08-20T12:00:00Z', adherenceRate: 82 },
    { id: 'M1003', name: 'Atorvastatin', patientId: 'P1003', nextDose: '2025-08-20T18:00:00Z', adherenceRate: 60 },
    { id: 'M1004', name: 'Levothyroxine', patientId: 'P1004', nextDose: '2025-08-21T08:00:00Z', adherenceRate: 90 },
    { id: 'M1005', name: 'Amlodipine', patientId: 'P1005', nextDose: '2025-08-20T20:00:00Z', adherenceRate: 40 }
  ]
  
  const interventions = [
    { id: 'I1001', patientId: 'P1003', type: 'call', status: 'scheduled', date: '2025-08-21T10:00:00Z' },
    { id: 'I1002', patientId: 'P1005', type: 'message', status: 'completed', date: '2025-08-19T14:30:00Z' },
    { id: 'I1003', patientId: 'P1002', type: 'appointment', status: 'pending', date: '2025-08-22T15:00:00Z' }
  ]
  
  const trends = {
    weekly: [
      { date: '2025-08-13', rate: 76 },
      { date: '2025-08-14', rate: 78 },
      { date: '2025-08-15', rate: 75 },
      { date: '2025-08-16', rate: 80 },
      { date: '2025-08-17', rate: 82 },
      { date: '2025-08-18', rate: 79 },
      { date: '2025-08-19', rate: 81 }
    ],
    monthly: [
      { date: '2025-07-20', rate: 72 },
      { date: '2025-07-27', rate: 74 },
      { date: '2025-08-03', rate: 75 },
      { date: '2025-08-10', rate: 78 },
      { date: '2025-08-17', rate: 81 }
    ],
    quarterly: [
      { date: '2025-03-01', rate: 68 },
      { date: '2025-04-01', rate: 70 },
      { date: '2025-05-01', rate: 72 },
      { date: '2025-06-01', rate: 74 },
      { date: '2025-07-01', rate: 76 },
      { date: '2025-08-01', rate: 79 }
    ]
  }
  
  return {
    overallAdherenceRate: 81,
    atRiskPatients: 3,
    criticalPatients: 1,
    patients,
    medications,
    interventions,
    trends
  }
}

function generatePendingPrescriptionsData() {
  return {
    total: 12,
    urgent: 3,
    prescriptions: [
      { id: 'RX1001', patientName: 'Emily Davis', medication: 'Amoxicillin 500mg', status: 'pending', priority: 'high', receivedAt: '2025-08-19T14:30:00Z' },
      { id: 'RX1002', patientName: 'Michael Wilson', medication: 'Lisinopril 10mg', status: 'processing', priority: 'medium', receivedAt: '2025-08-19T15:45:00Z' },
      { id: 'RX1003', patientName: 'Jessica Taylor', medication: 'Metformin 1000mg', status: 'pending', priority: 'low', receivedAt: '2025-08-19T16:20:00Z' },
      { id: 'RX1004', patientName: 'Daniel Martinez', medication: 'Prednisone 20mg', status: 'pending', priority: 'high', receivedAt: '2025-08-19T16:50:00Z' },
      { id: 'RX1005', patientName: 'Amanda Johnson', medication: 'Sertraline 50mg', status: 'processing', priority: 'medium', receivedAt: '2025-08-19T17:15:00Z' }
    ]
  }
}

function generateExpiringMedicationsData() {
  return {
    total: 18,
    critical: 5,
    medications: [
      { id: 'MED1001', name: 'Amoxicillin 500mg', batchNumber: 'B12345', expiryDate: '2025-09-15', quantity: 120, location: 'Shelf A-3' },
      { id: 'MED1002', name: 'Lisinopril 10mg', batchNumber: 'B12346', expiryDate: '2025-09-10', quantity: 85, location: 'Shelf B-2' },
      { id: 'MED1003', name: 'Metformin 1000mg', batchNumber: 'B12347', expiryDate: '2025-09-05', quantity: 200, location: 'Shelf C-1' },
      { id: 'MED1004', name: 'Atorvastatin 20mg', batchNumber: 'B12348', expiryDate: '2025-09-01', quantity: 150, location: 'Shelf A-5' },
      { id: 'MED1005', name: 'Levothyroxine 50mcg', batchNumber: 'B12349', expiryDate: '2025-08-25', quantity: 100, location: 'Shelf D-4' }
    ]
  }
}

function generateRecentCustomersData() {
  return {
    total: 45,
    newToday: 8,
    customers: [
      { id: 'C1001', name: 'Jennifer Adams', lastVisit: '2025-08-19T17:30:00Z', prescriptions: 3, status: 'active' },
      { id: 'C1002', name: 'Thomas Wilson', lastVisit: '2025-08-19T16:45:00Z', prescriptions: 1, status: 'active' },
      { id: 'C1003', name: 'Sarah Johnson', lastVisit: '2025-08-19T15:20:00Z', prescriptions: 2, status: 'active' },
      { id: 'C1004', name: 'Robert Brown', lastVisit: '2025-08-19T14:10:00Z', prescriptions: 0, status: 'new' },
      { id: 'C1005', name: 'Maria Garcia', lastVisit: '2025-08-19T13:50:00Z', prescriptions: 4, status: 'active' }
    ]
  }
}

function generateDailyScheduleData() {
  return {
    total: 12,
    completed: 5,
    upcoming: 7,
    events: [
      { id: 'E1001', title: 'Medication Review - John Smith', time: '2025-08-20T09:00:00Z', duration: 30, status: 'upcoming', type: 'appointment' },
      { id: 'E1002', title: 'Inventory Check', time: '2025-08-20T10:30:00Z', duration: 60, status: 'upcoming', type: 'task' },
      { id: 'E1003', title: 'Staff Meeting', time: '2025-08-20T13:00:00Z', duration: 45, status: 'upcoming', type: 'meeting' },
      { id: 'E1004', title: 'Vaccine Clinic', time: '2025-08-20T14:30:00Z', duration: 120, status: 'upcoming', type: 'event' },
      { id: 'E1005', title: 'Order Processing', time: '2025-08-20T17:00:00Z', duration: 60, status: 'upcoming', type: 'task' }
    ]
  }
}

function generatePosShortcutsData() {
  return {
    shortcuts: [
      { id: 'S1001', name: 'New Prescription', icon: 'file-plus', route: '/pos/prescription/new' },
      { id: 'S1002', name: 'Refill Request', icon: 'repeat', route: '/pos/prescription/refill' },
      { id: 'S1003', name: 'OTC Sale', icon: 'shopping-cart', route: '/pos/sale/otc' },
      { id: 'S1004', name: 'Customer Search', icon: 'search', route: '/pos/customer/search' },
      { id: 'S1005', name: 'Daily Report', icon: 'bar-chart', route: '/pos/reports/daily' },
      { id: 'S1006', name: 'Inventory Check', icon: 'package', route: '/pos/inventory/check' }
    ]
  }
}

function generatePrescriptionMetricsData() {
  return {
    total: 245,
    filled: 210,
    pending: 35,
    averageFillTime: 18, // minutes
    categories: {
      antibiotics: 45,
      cardiovascular: 62,
      diabetes: 38,
      painRelief: 29,
      respiratory: 33,
      other: 38
    },
    trends: {
      weekly: [
        { date: '2025-08-13', count: 32 },
        { date: '2025-08-14', count: 38 },
        { date: '2025-08-15', count: 35 },
        { date: '2025-08-16', count: 28 },
        { date: '2025-08-17', count: 22 },
        { date: '2025-08-18', count: 42 },
        { date: '2025-08-19', count: 48 }
      ]
    }
  }
}

function generateRecentTransactionsData() {
  return {
    total: 38,
    totalAmount: 2845.75,
    transactions: [
      { id: 'T1001', customerName: 'John Smith', amount: 125.50, items: 3, time: '2025-08-19T17:45:00Z', type: 'prescription' },
      { id: 'T1002', customerName: 'Maria Garcia', amount: 45.25, items: 2, time: '2025-08-19T17:30:00Z', type: 'otc' },
      { id: 'T1003', customerName: 'Robert Johnson', amount: 210.75, items: 4, time: '2025-08-19T17:15:00Z', type: 'prescription' },
      { id: 'T1004', customerName: 'Sarah Williams', amount: 18.99, items: 1, time: '2025-08-19T17:00:00Z', type: 'otc' },
      { id: 'T1005', customerName: 'David Brown', amount: 156.80, items: 3, time: '2025-08-19T16:45:00Z', type: 'prescription' }
    ]
  }
}

function generatePopularProductsData() {
  return {
    products: [
      { id: 'P1001', name: 'Acetaminophen 500mg', sales: 145, revenue: 725.00, trend: 'up' },
      { id: 'P1002', name: 'Multivitamin Daily', sales: 132, revenue: 924.00, trend: 'up' },
      { id: 'P1003', name: 'Ibuprofen 200mg', sales: 118, revenue: 590.00, trend: 'stable' },
      { id: 'P1004', name: 'Allergy Relief', sales: 95, revenue: 855.00, trend: 'up' },
      { id: 'P1005', name: 'First Aid Kit', sales: 78, revenue: 1170.00, trend: 'down' }
    ],
    categories: {
      painRelief: 263,
      coldAndFlu: 187,
      vitamins: 215,
      firstAid: 132,
      digestive: 156
    }
  }
}

function generateDailySalesData() {
  return {
    today: 3245.75,
    yesterday: 2987.50,
    growth: 8.64,
    categories: {
      prescription: 2145.25,
      otc: 875.50,
      other: 225.00
    },
    hourly: [
      { hour: 9, amount: 345.75 },
      { hour: 10, amount: 425.50 },
      { hour: 11, amount: 512.25 },
      { hour: 12, amount: 387.75 },
      { hour: 13, amount: 298.50 },
      { hour: 14, amount: 345.25 },
      { hour: 15, amount: 425.75 },
      { hour: 16, amount: 505.00 }
    ]
  }
}

function generateCashierMetricsData() {
  return {
    cashiers: [
      { id: 'E1001', name: 'Jennifer Adams', transactions: 42, amount: 1245.75, averageTime: 3.2 },
      { id: 'E1002', name: 'Thomas Wilson', transactions: 38, amount: 1125.50, averageTime: 3.5 },
      { id: 'E1003', name: 'Sarah Johnson', transactions: 45, amount: 1345.25, averageTime: 2.8 }
    ],
    totals: {
      transactions: 125,
      amount: 3716.50,
      averageTime: 3.2
    }
  }
}

function generateSupplierManagementData() {
  return {
    suppliers: [
      { id: 'S1001', name: 'PharmaCorp Inc.', status: 'active', lastOrder: '2025-08-15', pendingOrders: 2, reliability: 98 },
      { id: 'S1002', name: 'MediSupply Co.', status: 'active', lastOrder: '2025-08-10', pendingOrders: 1, reliability: 95 },
      { id: 'S1003', name: 'Global Pharma Solutions', status: 'inactive', lastOrder: '2025-07-22', pendingOrders: 0, reliability: 92 },
      { id: 'S1004', name: 'HealthMed Distributors', status: 'active', lastOrder: '2025-08-18', pendingOrders: 3, reliability: 97 },
      { id: 'S1005', name: 'BioTech Supplies', status: 'warning', lastOrder: '2025-07-30', pendingOrders: 1, reliability: 85 }
    ],
    stats: {
      total: 12,
      active: 9,
      inactive: 3,
      pendingOrders: 8,
      delayedOrders: 2
    }
  }
}

function generateComplianceMonitoringData() {
  return {
    stats: {
      total: 24,
      compliant: 18,
      nonCompliant: 4,
      pending: 2,
      complianceRate: 75
    },
    categories: [
      { name: 'regulatory', compliant: 5, total: 6, rate: 83.3 },
      { name: 'safety', compliant: 4, total: 6, rate: 66.7 },
      { name: 'quality', compliant: 5, total: 6, rate: 83.3 },
      { name: 'operational', compliant: 4, total: 6, rate: 66.7 }
    ],
    upcomingDeadlines: [
      { id: 'C1001', name: 'DEA License Renewal', category: 'regulatory', dueDate: '2025-09-15', risk: 'high' },
      { id: 'C1002', name: 'Staff Safety Training', category: 'safety', dueDate: '2025-09-10', risk: 'medium' },
      { id: 'C1003', name: 'Quality Assurance Audit', category: 'quality', dueDate: '2025-09-05', risk: 'medium' }
    ],
    issues: [
      { id: 'C1004', name: 'Controlled Substance Inventory', category: 'regulatory', status: 'non_compliant', risk: 'critical' },
      { id: 'C1005', name: 'Emergency Protocol Review', category: 'safety', status: 'expired', risk: 'high' }
    ]
  }
}
