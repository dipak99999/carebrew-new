import { useState } from 'react'
import {
  Search,
  Plus,
  Shield,
  Award,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Upload,
  Eye,
  Download,
  Calendar,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn, formatDate } from '@/lib/utils'

// Mock credentials data
const mockCredentials = [
  {
    id: 'CRED-001',
    name: 'Hospital Operating License',
    issuer: 'Ministry of Health',
    category: 'License',
    issueDate: '2022-01-15',
    expiryDate: '2025-01-15',
    status: 'verified',
    blockchainHash: '0x7a8b9c...3d4e5f',
    documentUrl: '/documents/license.pdf',
  },
  {
    id: 'CRED-002',
    name: 'JCI Accreditation',
    issuer: 'Joint Commission International',
    category: 'Accreditation',
    issueDate: '2023-06-01',
    expiryDate: '2026-06-01',
    status: 'verified',
    blockchainHash: '0x1a2b3c...7d8e9f',
    documentUrl: '/documents/jci.pdf',
  },
  {
    id: 'CRED-003',
    name: 'ISO 9001:2015 Certification',
    issuer: 'International Organization for Standardization',
    category: 'Certification',
    issueDate: '2023-03-15',
    expiryDate: '2024-03-15',
    status: 'expiring_soon',
    blockchainHash: '0x4f5g6h...1j2k3l',
    documentUrl: '/documents/iso.pdf',
  },
  {
    id: 'CRED-004',
    name: 'Medical Waste Disposal Permit',
    issuer: 'Environmental Protection Agency',
    category: 'Permit',
    issueDate: '2022-08-01',
    expiryDate: '2024-01-01',
    status: 'expired',
    blockchainHash: '0x9m8n7o...6p5q4r',
    documentUrl: '/documents/waste.pdf',
  },
  {
    id: 'CRED-005',
    name: 'HIPAA Compliance Certificate',
    issuer: 'US Department of Health',
    category: 'Compliance',
    issueDate: '2023-09-01',
    expiryDate: '2024-09-01',
    status: 'verified',
    blockchainHash: '0x3s2t1u...0v9w8x',
    documentUrl: '/documents/hipaa.pdf',
  },
  {
    id: 'CRED-006',
    name: 'Fire Safety Certificate',
    issuer: 'Fire Department',
    category: 'Safety',
    issueDate: '2024-01-10',
    expiryDate: null,
    status: 'pending',
    blockchainHash: null,
    documentUrl: null,
  },
]

const statusConfig = {
  verified: { label: 'Verified', className: 'bg-success/15 text-success', icon: CheckCircle },
  pending: { label: 'Pending', className: 'bg-warning/15 text-warning', icon: Clock },
  expiring_soon: { label: 'Expiring Soon', className: 'bg-warning/15 text-warning', icon: AlertTriangle },
  expired: { label: 'Expired', className: 'bg-destructive/15 text-destructive', icon: XCircle },
}

const categories = ['All', 'License', 'Accreditation', 'Certification', 'Permit', 'Compliance', 'Safety']

export default function HospitalCredentials() {
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')

  const filteredCredentials = mockCredentials.filter((cred) => {
    const matchesSearch = cred.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === 'All' || cred.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const counts = {
    total: mockCredentials.length,
    verified: mockCredentials.filter((c) => c.status === 'verified').length,
    pending: mockCredentials.filter((c) => c.status === 'pending').length,
    expiring: mockCredentials.filter((c) => c.status === 'expiring_soon' || c.status === 'expired').length,
  }

  const complianceScore = Math.round((counts.verified / counts.total) * 100)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Hospital Credentials</h1>
          <p className="text-muted-foreground">Manage hospital licenses, accreditations, and certifications</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Credential
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Credentials</p>
                <p className="text-2xl font-bold">{counts.total}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <Shield className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Verified</p>
                <p className="text-2xl font-bold">{counts.verified}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">{counts.pending}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Clock className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Needs Attention</p>
                <p className="text-2xl font-bold">{counts.expiring}</p>
              </div>
              <div className="p-3 rounded-xl bg-destructive/10">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Compliance Score */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">Compliance Score</h3>
              <p className="text-sm text-muted-foreground">Based on verified credentials</p>
            </div>
            <div className="text-3xl font-bold text-primary">{complianceScore}%</div>
          </div>
          <Progress value={complianceScore} className="h-3" />
        </CardContent>
      </Card>

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search credentials..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <Tabs value={categoryFilter} onValueChange={setCategoryFilter}>
        <TabsList className="flex-wrap h-auto gap-2">
          {categories.map((cat) => (
            <TabsTrigger key={cat} value={cat}>
              {cat}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={categoryFilter} className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCredentials.map((cred) => {
              const statusCfg = statusConfig[cred.status as keyof typeof statusConfig]
              const StatusIcon = statusCfg.icon

              return (
                <Card key={cred.id} className="hover:border-primary/30 transition-colors">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <Award className="h-5 w-5 text-primary" />
                        </div>
                        <Badge variant="outline">{cred.category}</Badge>
                      </div>
                      <Badge className={cn('gap-1', statusCfg.className)}>
                        <StatusIcon className="h-3 w-3" />
                        {statusCfg.label}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg mt-3">{cred.name}</CardTitle>
                    <CardDescription>{cred.issuer}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Issue Date</p>
                        <p className="font-medium">{formatDate(cred.issueDate)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Expiry Date</p>
                        <p className={cn(
                          'font-medium',
                          cred.status === 'expired' && 'text-destructive',
                          cred.status === 'expiring_soon' && 'text-warning'
                        )}>
                          {cred.expiryDate ? formatDate(cred.expiryDate) : 'N/A'}
                        </p>
                      </div>
                    </div>

                    {cred.blockchainHash && (
                      <div className="flex items-center gap-2 text-xs">
                        <Shield className="h-3 w-3 text-primary" />
                        <span className="blockchain-badge">{cred.blockchainHash}</span>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      {cred.documentUrl ? (
                        <>
                          <Button variant="outline" size="sm" className="flex-1">
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          <Button variant="outline" size="sm" className="flex-1">
                            <Download className="h-4 w-4 mr-1" />
                            Download
                          </Button>
                        </>
                      ) : (
                        <Button size="sm" className="flex-1">
                          <Upload className="h-4 w-4 mr-1" />
                          Upload Document
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
