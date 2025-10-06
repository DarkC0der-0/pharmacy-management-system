import axios from 'axios'
import { logger } from '../logger'
import { config } from '../config'

// Types for EHR integration
export interface EHRSystem {
  id: string
  name: string
  apiUrl: string
  apiKey?: string
  active: boolean
}

export interface PatientRecord {
  patientId: string
  externalId?: string
  firstName: string
  lastName: string
  dateOfBirth: Date
  gender: string
  contactInfo: {
    email?: string
    phone?: string
    address?: {
      street?: string
      city?: string
      state?: string
      postalCode?: string
      country?: string
    }
  }
  allergies?: string[]
  conditions?: Array<{
    name: string
    diagnosedDate?: Date
    status: 'active' | 'resolved' | 'inactive'
  }>
  medications?: Array<{
    name: string
    dosage: string
    frequency: string
    startDate: Date
    endDate?: Date
    prescribedBy: string
  }>
}

export interface MedicationHistory {
  patientId: string
  medications: Array<{
    name: string
    dosage: string
    frequency: string
    startDate: Date
    endDate?: Date
    prescribedBy: string
    pharmacy?: string
    notes?: string
  }>
}

export interface PrescriptionRecord {
  prescriptionId: string
  externalId?: string
  patientId: string
  doctorId: string
  doctorName: string
  issueDate: Date
  medications: Array<{
    name: string
    dosage: string
    quantity: number
    instructions: string
    refills: number
  }>
  status: 'active' | 'completed' | 'cancelled'
  notes?: string
}

/**
 * Get available EHR systems
 * @returns List of EHR systems
 */
export async function getEHRSystems(): Promise<EHRSystem[]> {
  try {
    // In a real system, this might come from a database
    // For now, we'll return from config
    return config.integrations.ehrSystems.map(ehr => ({
      id: ehr.id,
      name: ehr.name,
      apiUrl: ehr.apiUrl,
      active: ehr.enabled
    }))
  } catch (error) {
    logger.error('Failed to get EHR systems', { module: 'ehr', metadata: { error } })
    return []
  }
}

/**
 * Search for a patient in the EHR system
 * @param ehrSystemId EHR system ID
 * @param searchParams Search parameters
 * @returns List of matching patient records
 */
export async function searchPatients(
  ehrSystemId: string,
  searchParams: {
    firstName?: string
    lastName?: string
    dateOfBirth?: Date
    patientId?: string
    email?: string
    phone?: string
  }
): Promise<PatientRecord[]> {
  try {
    const ehrConfig = config.integrations.ehrSystems.find(s => s.id === ehrSystemId)
    
    if (!ehrConfig || !ehrConfig.enabled) {
      logger.warn('EHR integration is disabled or not found', { 
        module: 'ehr', 
        metadata: { ehrSystemId } 
      })
      return []
    }

    const response = await axios.post(
      `${ehrConfig.apiUrl}/patients/search`,
      searchParams,
      {
        headers: {
          'Authorization': `Bearer ${ehrConfig.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    )

    return response.data.patients
  } catch (error) {
    logger.error('Failed to search patients in EHR', { 
      module: 'ehr', 
      metadata: { error, ehrSystemId, searchParams } 
    })
    
    // Return mock data in development mode
    if (process.env.NODE_ENV === 'development') {
      return getMockPatients(searchParams)
    }
    
    throw new Error('Failed to search patients in EHR: ' + (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Get a patient's complete record from the EHR system
 * @param ehrSystemId EHR system ID
 * @param patientId Patient ID in the EHR system
 * @returns Patient record
 */
export async function getPatientRecord(ehrSystemId: string, patientId: string): Promise<PatientRecord | null> {
  try {
    const ehrConfig = config.integrations.ehrSystems.find(s => s.id === ehrSystemId)
    
    if (!ehrConfig || !ehrConfig.enabled) {
      logger.warn('EHR integration is disabled or not found', { 
        module: 'ehr', 
        metadata: { ehrSystemId } 
      })
      return null
    }

    const response = await axios.get(
      `${ehrConfig.apiUrl}/patients/${patientId}`,
      {
        headers: {
          'Authorization': `Bearer ${ehrConfig.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    )

    return response.data.patient
  } catch (error) {
    logger.error('Failed to get patient record from EHR', { 
      module: 'ehr', 
      metadata: { error, ehrSystemId, patientId } 
    })
    
    // Return mock data in development mode
    if (process.env.NODE_ENV === 'development') {
      return getMockPatientRecord(patientId)
    }
    
    return null
  }
}

/**
 * Get a patient's medication history from the EHR system
 * @param ehrSystemId EHR system ID
 * @param patientId Patient ID in the EHR system
 * @returns Medication history
 */
export async function getMedicationHistory(ehrSystemId: string, patientId: string): Promise<MedicationHistory | null> {
  try {
    const ehrConfig = config.integrations.ehrSystems.find(s => s.id === ehrSystemId)
    
    if (!ehrConfig || !ehrConfig.enabled) {
      logger.warn('EHR integration is disabled or not found', { 
        module: 'ehr', 
        metadata: { ehrSystemId } 
      })
      return null
    }

    const response = await axios.get(
      `${ehrConfig.apiUrl}/patients/${patientId}/medications`,
      {
        headers: {
          'Authorization': `Bearer ${ehrConfig.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    )

    return response.data
  } catch (error) {
    logger.error('Failed to get medication history from EHR', { 
      module: 'ehr', 
      metadata: { error, ehrSystemId, patientId } 
    })
    
    // Return mock data in development mode
    if (process.env.NODE_ENV === 'development') {
      return getMockMedicationHistory(patientId)
    }
    
    return null
  }
}

/**
 * Get a patient's prescriptions from the EHR system
 * @param ehrSystemId EHR system ID
 * @param patientId Patient ID in the EHR system
 * @returns List of prescription records
 */
export async function getPatientPrescriptions(
  ehrSystemId: string, 
  patientId: string
): Promise<PrescriptionRecord[]> {
  try {
    const ehrConfig = config.integrations.ehrSystems.find(s => s.id === ehrSystemId)
    
    if (!ehrConfig || !ehrConfig.enabled) {
      logger.warn('EHR integration is disabled or not found', { 
        module: 'ehr', 
        metadata: { ehrSystemId } 
      })
      return []
    }

    const response = await axios.get(
      `${ehrConfig.apiUrl}/patients/${patientId}/prescriptions`,
      {
        headers: {
          'Authorization': `Bearer ${ehrConfig.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    )

    return response.data.prescriptions
  } catch (error) {
    logger.error('Failed to get patient prescriptions from EHR', { 
      module: 'ehr', 
      metadata: { error, ehrSystemId, patientId } 
    })
    
    // Return mock data in development mode
    if (process.env.NODE_ENV === 'development') {
      return getMockPrescriptions(patientId)
    }
    
    return []
  }
}

/**
 * Send a filled prescription record back to the EHR system
 * @param ehrSystemId EHR system ID
 * @param prescriptionData Prescription data
 * @returns Success status
 */
export async function sendFilledPrescription(
  ehrSystemId: string,
  prescriptionData: {
    prescriptionId: string
    patientId: string
    filledDate: Date
    filledBy: string
    pharmacyId: string
    medications: Array<{
      name: string
      dosage: string
      quantity: number
      lotNumber?: string
      expiryDate?: Date
    }>
    notes?: string
  }
): Promise<{ success: boolean; message?: string }> {
  try {
    const ehrConfig = config.integrations.ehrSystems.find(s => s.id === ehrSystemId)
    
    if (!ehrConfig || !ehrConfig.enabled) {
      logger.warn('EHR integration is disabled or not found', { 
        module: 'ehr', 
        metadata: { ehrSystemId } 
      })
      return { success: false, message: 'EHR integration is disabled or not found' }
    }

    const response = await axios.post(
      `${ehrConfig.apiUrl}/prescriptions/filled`,
      prescriptionData,
      {
        headers: {
          'Authorization': `Bearer ${ehrConfig.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    )

    return { success: true, message: response.data.message }
  } catch (error) {
    logger.error('Failed to send filled prescription to EHR', { 
      module: 'ehr', 
      metadata: { error, ehrSystemId, prescriptionData } 
    })
    
    // In development mode, simulate success
    if (process.env.NODE_ENV === 'development') {
      return { success: true, message: 'Prescription filled status updated in EHR (mock)' }
    }
    
    return { 
      success: false, 
      message: 'Failed to send filled prescription: ' + (error instanceof Error ? error.message : String(error))
    }
  }
}

// Mock data functions for development/testing
function getMockPatients(searchParams: any): PatientRecord[] {
  const patients: PatientRecord[] = [
    {
      patientId: 'P10001',
      externalId: 'EHR-10001',
      firstName: 'John',
      lastName: 'Smith',
      dateOfBirth: new Date('1980-05-15'),
      gender: 'Male',
      contactInfo: {
        email: 'john.smith@example.com',
        phone: '555-123-4567',
        address: {
          street: '123 Main St',
          city: 'Anytown',
          state: 'CA',
          postalCode: '12345',
          country: 'USA'
        }
      },
      allergies: ['Penicillin', 'Peanuts']
    },
    {
      patientId: 'P10002',
      externalId: 'EHR-10002',
      firstName: 'Jane',
      lastName: 'Doe',
      dateOfBirth: new Date('1992-08-22'),
      gender: 'Female',
      contactInfo: {
        email: 'jane.doe@example.com',
        phone: '555-987-6543',
        address: {
          street: '456 Oak Ave',
          city: 'Somewhere',
          state: 'NY',
          postalCode: '67890',
          country: 'USA'
        }
      },
      allergies: ['Sulfa drugs']
    },
    {
      patientId: 'P10003',
      externalId: 'EHR-10003',
      firstName: 'Robert',
      lastName: 'Johnson',
      dateOfBirth: new Date('1975-11-30'),
      gender: 'Male',
      contactInfo: {
        email: 'robert.johnson@example.com',
        phone: '555-456-7890',
        address: {
          street: '789 Pine Rd',
          city: 'Elsewhere',
          state: 'TX',
          postalCode: '54321',
          country: 'USA'
        }
      }
    }
  ]
  
  // Filter based on search params
  return patients.filter(patient => {
    if (searchParams.patientId && patient.patientId !== searchParams.patientId) return false
    if (searchParams.firstName && !patient.firstName.toLowerCase().includes(searchParams.firstName.toLowerCase())) return false
    if (searchParams.lastName && !patient.lastName.toLowerCase().includes(searchParams.lastName.toLowerCase())) return false
    if (searchParams.email && (!patient.contactInfo.email || !patient.contactInfo.email.toLowerCase().includes(searchParams.email.toLowerCase()))) return false
    if (searchParams.phone && (!patient.contactInfo.phone || !patient.contactInfo.phone.includes(searchParams.phone))) return false
    
    // Date of birth comparison
    if (searchParams.dateOfBirth) {
      const searchDate = new Date(searchParams.dateOfBirth)
      if (patient.dateOfBirth.toDateString() !== searchDate.toDateString()) return false
    }
    
    return true
  })
}

function getMockPatientRecord(patientId: string): PatientRecord | null {
  const patients = getMockPatients({})
  const patient = patients.find(p => p.patientId === patientId)
  
  if (!patient) return null
  
  // Add more detailed information for the full record
  return {
    ...patient,
    conditions: [
      {
        name: 'Hypertension',
        diagnosedDate: new Date('2018-03-15'),
        status: 'active'
      },
      {
        name: 'Type 2 Diabetes',
        diagnosedDate: new Date('2019-07-22'),
        status: 'active'
      }
    ],
    medications: [
      {
        name: 'Lisinopril',
        dosage: '10mg',
        frequency: 'Once daily',
        startDate: new Date('2018-03-20'),
        prescribedBy: 'Dr. Michael Chen'
      },
      {
        name: 'Metformin',
        dosage: '500mg',
        frequency: 'Twice daily',
        startDate: new Date('2019-08-01'),
        prescribedBy: 'Dr. Sarah Johnson'
      }
    ]
  }
}

function getMockMedicationHistory(patientId: string): MedicationHistory | null {
  return {
    patientId,
    medications: [
      {
        name: 'Lisinopril',
        dosage: '10mg',
        frequency: 'Once daily',
        startDate: new Date('2018-03-20'),
        prescribedBy: 'Dr. Michael Chen',
        pharmacy: 'City Pharmacy'
      },
      {
        name: 'Metformin',
        dosage: '500mg',
        frequency: 'Twice daily',
        startDate: new Date('2019-08-01'),
        prescribedBy: 'Dr. Sarah Johnson',
        pharmacy: 'City Pharmacy'
      },
      {
        name: 'Atorvastatin',
        dosage: '20mg',
        frequency: 'Once daily at bedtime',
        startDate: new Date('2020-01-15'),
        endDate: new Date('2020-07-15'),
        prescribedBy: 'Dr. Michael Chen',
        pharmacy: 'MedPlus Pharmacy',
        notes: 'Discontinued due to muscle pain'
      }
    ]
  }
}

function getMockPrescriptions(patientId: string): PrescriptionRecord[] {
  return [
    {
      prescriptionId: 'RX10001',
      externalId: 'EHR-RX-10001',
      patientId,
      doctorId: 'D5001',
      doctorName: 'Dr. Michael Chen',
      issueDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      medications: [
        {
          name: 'Lisinopril',
          dosage: '10mg',
          quantity: 30,
          instructions: 'Take one tablet by mouth once daily',
          refills: 2
        }
      ],
      status: 'active',
      notes: 'Monitor blood pressure weekly'
    },
    {
      prescriptionId: 'RX10002',
      externalId: 'EHR-RX-10002',
      patientId,
      doctorId: 'D5002',
      doctorName: 'Dr. Sarah Johnson',
      issueDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
      medications: [
        {
          name: 'Metformin',
          dosage: '500mg',
          quantity: 60,
          instructions: 'Take one tablet by mouth twice daily with meals',
          refills: 3
        }
      ],
      status: 'active',
      notes: 'Monitor blood glucose levels'
    },
    {
      prescriptionId: 'RX10003',
      externalId: 'EHR-RX-10003',
      patientId,
      doctorId: 'D5001',
      doctorName: 'Dr. Michael Chen',
      issueDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // 90 days ago
      medications: [
        {
          name: 'Amoxicillin',
          dosage: '500mg',
          quantity: 21,
          instructions: 'Take one capsule by mouth three times daily for 7 days',
          refills: 0
        }
      ],
      status: 'completed',
      notes: 'For sinus infection'
    }
  ]
}
