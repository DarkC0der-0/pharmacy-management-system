#!/usr/bin/env tsx

/**
 * Environment Variables Verification Script
 * Checks all required environment variables are set
 */

console.log('🔍 Verifying Environment Variables...\n')

interface EnvCheck {
  name: string
  required: boolean
  description: string
}

const envChecks: EnvCheck[] = [
  // Django Backend
  { name: 'NEXT_PUBLIC_DJANGO_API_URL', required: true, description: 'Django API URL (public)' },
  { name: 'DJANGO_API_URL', required: true, description: 'Django API URL (server)' },
  { name: 'DJANGO_API_KEY', required: true, description: 'Django API authentication key' },
  
  // NextAuth
  { name: 'NEXTAUTH_SECRET', required: true, description: 'NextAuth secret key' },
  { name: 'NEXTAUTH_URL', required: true, description: 'Application URL' },
  
  // Database
  { name: 'DATABASE_URL', required: false, description: 'Prisma database URL (SQLite default)' },
  
  // AWS S3
  { name: 'AWS_ACCESS_KEY_ID', required: false, description: 'AWS access key' },
  { name: 'AWS_SECRET_ACCESS_KEY', required: false, description: 'AWS secret key' },
  { name: 'AWS_S3_BUCKET', required: false, description: 'S3 bucket name' },
  { name: 'AWS_REGION', required: false, description: 'AWS region' },
  
  // Redis
  { name: 'REDIS_URL', required: false, description: 'Redis cache URL' },
  
  // Stripe
  { name: 'STRIPE_SECRET_KEY', required: false, description: 'Stripe secret key' },
  { name: 'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', required: false, description: 'Stripe publishable key' },
  
  // SendGrid
  { name: 'SENDGRID_API_KEY', required: false, description: 'SendGrid API key' },
  { name: 'SENDGRID_FROM_EMAIL', required: false, description: 'SendGrid from email' },
  
  // Twilio
  { name: 'TWILIO_ACCOUNT_SID', required: false, description: 'Twilio account SID' },
  { name: 'TWILIO_AUTH_TOKEN', required: false, description: 'Twilio auth token' },
  { name: 'TWILIO_PHONE_NUMBER', required: false, description: 'Twilio phone number' },
]

let requiredMissing = 0
let requiredPresent = 0
let optionalPresent = 0
let optionalMissing = 0

console.log('📋 REQUIRED VARIABLES:\n')

envChecks.filter(check => check.required).forEach(check => {
  const value = process.env[check.name]
  if (value) {
    console.log(`✅ ${check.name}`)
    console.log(`   ${check.description}`)
    console.log(`   Value: ${value.substring(0, 20)}${value.length > 20 ? '...' : ''}\n`)
    requiredPresent++
  } else {
    console.log(`❌ ${check.name} - MISSING`)
    console.log(`   ${check.description}\n`)
    requiredMissing++
  }
})

console.log('\n📋 OPTIONAL VARIABLES:\n')

envChecks.filter(check => !check.required).forEach(check => {
  const value = process.env[check.name]
  if (value) {
    console.log(`✅ ${check.name}`)
    console.log(`   ${check.description}\n`)
    optionalPresent++
  } else {
    console.log(`⚪ ${check.name} - Not set`)
    console.log(`   ${check.description}\n`)
    optionalMissing++
  }
})

// Summary
console.log('='.repeat(60))
console.log('📊 SUMMARY')
console.log('='.repeat(60))
console.log(`Required Variables: ${requiredPresent}/${requiredPresent + requiredMissing} set`)
console.log(`Optional Variables: ${optionalPresent}/${optionalPresent + optionalMissing} set`)
console.log('='.repeat(60))

if (requiredMissing > 0) {
  console.log('\n❌ MISSING REQUIRED VARIABLES!')
  console.log('\n📝 Action Required:')
  console.log('   1. Copy ENV_TEMPLATE.md to .env.local')
  console.log('   2. Fill in all required variables')
  console.log('   3. Run this script again\n')
  process.exit(1)
} else {
  console.log('\n✅ ALL REQUIRED VARIABLES ARE SET!')
  
  if (optionalMissing > 0) {
    console.log(`\n⚠️  ${optionalMissing} optional variables not set.`)
    console.log('   Some features may not work:')
    if (!process.env.AWS_ACCESS_KEY_ID) console.log('   - File uploads (S3)')
    if (!process.env.REDIS_URL) console.log('   - Caching (Redis)')
    if (!process.env.STRIPE_SECRET_KEY) console.log('   - Payments (Stripe)')
    if (!process.env.SENDGRID_API_KEY) console.log('   - Email notifications')
    if (!process.env.TWILIO_ACCOUNT_SID) console.log('   - SMS notifications')
  } else {
    console.log('\n🎉 ALL VARIABLES ARE SET!')
    console.log('✅ System is fully configured!')
  }
  
  console.log('\n')
  process.exit(0)
}
