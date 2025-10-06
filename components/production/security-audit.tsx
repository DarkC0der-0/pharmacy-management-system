'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, XCircle, AlertTriangle, Shield } from 'lucide-react'

interface SecurityCheck {
  category: string
  item: string
  status: 'passed' | 'failed' | 'warning'
  description: string
}

const securityChecks: SecurityCheck[] = [
  { category: 'Authentication', item: 'Password hashing', status: 'passed', description: 'Using bcrypt with salt rounds' },
  { category: 'Authentication', item: 'Session management', status: 'passed', description: 'Secure session tokens' },
  { category: 'Authentication', item: 'Multi-factor auth', status: 'warning', description: 'MFA not enabled' },
  { category: 'Authorization', item: 'Role-based access', status: 'passed', description: 'RBAC implemented' },
  { category: 'Authorization', item: 'Permission checks', status: 'passed', description: 'All routes protected' },
  { category: 'Data Protection', item: 'HTTPS enabled', status: 'passed', description: 'SSL certificates valid' },
  { category: 'Data Protection', item: 'Data encryption', status: 'passed', description: 'Sensitive data encrypted' },
  { category: 'Data Protection', item: 'SQL injection', status: 'passed', description: 'Using Prisma ORM' },
  { category: 'Data Protection', item: 'XSS protection', status: 'passed', description: 'Input sanitization active' },
  { category: 'API Security', item: 'Rate limiting', status: 'passed', description: 'Rate limits configured' },
  { category: 'API Security', item: 'CORS policy', status: 'warning', description: 'Review CORS settings' },
  { category: 'API Security', item: 'API key rotation', status: 'passed', description: 'Keys rotated regularly' },
  { category: 'Dependencies', item: 'Vulnerability scan', status: 'passed', description: 'No critical vulnerabilities' },
  { category: 'Dependencies', item: 'Outdated packages', status: 'warning', description: '3 packages need updates' },
]

export function SecurityAudit() {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'passed':
        return <Badge className="bg-green-500">Passed</Badge>
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>
      case 'warning':
        return <Badge className="bg-yellow-500">Warning</Badge>
      default:
        return null
    }
  }

  const categories = Array.from(new Set(securityChecks.map(check => check.category)))
  const passedCount = securityChecks.filter(c => c.status === 'passed').length
  const failedCount = securityChecks.filter(c => c.status === 'failed').length
  const warningCount = securityChecks.filter(c => c.status === 'warning').length
  const securityScore = (passedCount / securityChecks.length) * 100

  return (
    <div className="space-y-6">
      {/* Security Summary */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Score</CardTitle>
            <Shield className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{securityScore.toFixed(0)}%</div>
            <p className="text-xs text-muted-foreground">{passedCount} of {securityChecks.length} checks</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Passed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{passedCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Warnings</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{warningCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{failedCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Security Checks by Category */}
      {categories.map(category => (
        <Card key={category}>
          <CardHeader>
            <CardTitle>{category}</CardTitle>
            <CardDescription>
              {securityChecks.filter(c => c.category === category && c.status === 'passed').length} of{' '}
              {securityChecks.filter(c => c.category === category).length} checks passed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {securityChecks
                .filter(check => check.category === category)
                .map((check, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(check.status)}
                      <div>
                        <p className="font-medium text-sm">{check.item}</p>
                        <p className="text-xs text-muted-foreground">{check.description}</p>
                      </div>
                    </div>
                    {getStatusBadge(check.status)}
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
