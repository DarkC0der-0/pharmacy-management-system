import axios from 'axios'
import { logger } from '../logger'
import { config } from '../config'

// Types for insurance integration
export interface InsuranceProvider {
  id: string
  name: string
  code: string
  contactInfo: {
    phone: string
    email: string
    website?: string
  }
}

export interface InsuranceCoverage {
  providerId: string
  policyNumber: string
  memberName: string
  memberId: string
  groupNumber?: string
  coverageType: string
  startDate: Date
  endDate?: Date
  status: 'active' | 'inactive' | 'pending'
}

export interface ClaimSubmission {
  patientId: string
  prescriptionId: string
  providerId: string
  policyNumber: string
  memberId: string
  claimAmount: number
  serviceDate: Date
  items: Array<{
    productId: string
    quantity: number
    price: number
    covered: boolean
  }>
}

export interface ClaimResponse {
  claimId: string
  status: 'approved' | 'denied' | 'pending'
  approvedAmount?: number
  deniedReason?: string
  referenceNumber?: string
  processingDate?: Date
}

/**
 * Get insurance providers from the configured API
 * @returns List of insurance providers
 */
export async function getInsuranceProviders(): Promise<InsuranceProvider[]> {
  try {
    // Check if integration is enabled
    if (!config.integrations.insurance.enabled) {
      logger.warn('Insurance integration is disabled', { module: 'insurance' })
      return []
    }

    const response = await axios.get(`${config.integrations.insurance.apiUrl}/providers`, {
      headers: {
        'Authorization': `Bearer ${config.integrations.insurance.apiKey}`,
        'Content-Type': 'application/json'
      }
    })

    return response.data.providers
  } catch (error) {
    logger.error('Failed to get insurance providers', { module: 'insurance', metadata: { error } })
    
    // Return mock data in development mode
    if (process.env.NODE_ENV === 'development') {
      return getMockInsuranceProviders()
    }
    
    throw new Error('Failed to get insurance providers: ' + (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Verify insurance coverage for a patient
 * @param providerId Insurance provider ID
 * @param policyNumber Policy number
 * @param memberId Member ID
 * @returns Coverage details if valid
 */
export async function verifyInsuranceCoverage(
  providerId: string,
  policyNumber: string,
  memberId: string
): Promise<InsuranceCoverage | null> {
  try {
    // Check if integration is enabled
    if (!config.integrations.insurance.enabled) {
      logger.warn('Insurance integration is disabled', { module: 'insurance' })
      return null
    }

    const response = await axios.post(
      `${config.integrations.insurance.apiUrl}/verify-coverage`,
      {
        providerId,
        policyNumber,
        memberId
      },
      {
        headers: {
          'Authorization': `Bearer ${config.integrations.insurance.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    )

    if (response.data.valid) {
      return response.data.coverage
    }
    
    return null
  } catch (error) {
    logger.error('Failed to verify insurance coverage', { 
      module: 'insurance', 
      metadata: { error, providerId, policyNumber, memberId } 
    })
    
    // Return mock data in development mode
    if (process.env.NODE_ENV === 'development') {
      return getMockInsuranceCoverage(providerId, policyNumber, memberId)
    }
    
    return null
  }
}

/**
 * Submit an insurance claim
 * @param claim Claim submission data
 * @returns Claim response
 */
export async function submitInsuranceClaim(claim: ClaimSubmission): Promise<ClaimResponse> {
  try {
    // Check if integration is enabled
    if (!config.integrations.insurance.enabled) {
      logger.warn('Insurance integration is disabled', { module: 'insurance' })
      return {
        claimId: 'local-' + Date.now(),
        status: 'pending',
        processingDate: new Date()
      }
    }

    const response = await axios.post(
      `${config.integrations.insurance.apiUrl}/submit-claim`,
      claim,
      {
        headers: {
          'Authorization': `Bearer ${config.integrations.insurance.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    )

    return response.data
  } catch (error) {
    logger.error('Failed to submit insurance claim', { module: 'insurance', metadata: { error, claim } })
    
    // Return mock data in development mode
    if (process.env.NODE_ENV === 'development') {
      return getMockClaimResponse(claim)
    }
    
    throw new Error('Failed to submit insurance claim: ' + (error instanceof Error ? error.message : String(error)))
  }
}

/**
 * Check status of a submitted claim
 * @param claimId Claim ID
 * @returns Claim response
 */
export async function checkClaimStatus(claimId: string): Promise<ClaimResponse> {
  try {
    // Check if integration is enabled
    if (!config.integrations.insurance.enabled) {
      logger.warn('Insurance integration is disabled', { module: 'insurance' })
      return {
        claimId,
        status: 'pending'
      }
    }

    const response = await axios.get(
      `${config.integrations.insurance.apiUrl}/claim-status/${claimId}`,
      {
        headers: {
          'Authorization': `Bearer ${config.integrations.insurance.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    )

    return response.data
  } catch (error) {
    logger.error('Failed to check claim status', { module: 'insurance', metadata: { error, claimId } })
    
    // Return mock data in development mode
    if (process.env.NODE_ENV === 'development') {
      return {
        claimId,
        status: Math.random() > 0.3 ? 'approved' : 'pending',
        approvedAmount: Math.random() > 0.3 ? Math.floor(Math.random() * 1000) : undefined,
        processingDate: new Date()
      }
    }
    
    throw new Error('Failed to check claim status: ' + (error instanceof Error ? error.message : String(error)))
  }
}

// Mock data functions for development/testing
function getMockInsuranceProviders(): InsuranceProvider[] {
  return [
    {
      id: 'ins-1',
      name: 'HealthGuard Insurance',
      code: 'HGI',
      contactInfo: {
        phone: '1-800-555-1234',
        email: 'claims@healthguard.example.com',
        website: 'https://healthguard.example.com'
      }
    },
    {
      id: 'ins-2',
      name: 'MediCare Plus',
      code: 'MCP',
      contactInfo: {
        phone: '1-800-555-5678',
        email: 'support@medicare-plus.example.com',
        website: 'https://medicare-plus.example.com'
      }
    },
    {
      id: 'ins-3',
      name: 'National Health Partners',
      code: 'NHP',
      contactInfo: {
        phone: '1-800-555-9012',
        email: 'claims@nhp.example.com',
        website: 'https://nhp.example.com'
      }
    }
  ]
}

function getMockInsuranceCoverage(
  providerId: string,
  policyNumber: string,
  memberId: string
): InsuranceCoverage | null {
  // Simulate some invalid combinations
  if (policyNumber === '0000000' || memberId === '0000000') {
    return null
  }
  
  return {
    providerId,
    policyNumber,
    memberName: 'John Doe',
    memberId,
    groupNumber: 'GRP' + Math.floor(Math.random() * 10000),
    coverageType: 'Prescription',
    startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // 90 days ago
    status: 'active'
  }
}

function getMockClaimResponse(claim: ClaimSubmission): ClaimResponse {
  const approved = Math.random() > 0.2
  
  return {
    claimId: 'claim-' + Date.now(),
    status: approved ? 'approved' : 'pending',
    approvedAmount: approved ? claim.claimAmount * 0.8 : undefined,
    referenceNumber: approved ? 'REF' + Math.floor(Math.random() * 1000000) : undefined,
    processingDate: new Date()
  }
}
