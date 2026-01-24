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
  Loader2,
  Trash2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn, formatDate } from '@/lib/utils'
import {
  useCredentials,
  useDeleteCredential,
  useComplianceScore,
  type Credential
} from '@/hooks/useCompliance'

const statusConfig = {
  active: { label: 'Verified', className: 'bg-success/15 text-success', icon: CheckCircle },
  pending_renewal: { label: 'Pending', className: 'bg-warning/15 text-warning', icon: Clock },
  expired: { label: 'Expired', className: 'bg-destructive/15 text-destructive', icon: XCircle },
  suspended: { label: 'Suspended', className: 'bg-warning/15 text-warning', icon: AlertTriangle },
  revoked: { label: 'Revoked', className: 'bg-destructive/15 text-destructive', icon: XCircle },
}

const categories = ['All', 'License', 'Accreditation', 'Certification', 'Permit', 'Compliance', 'Safety']

// Helper to determine credential status
const getCredentialStatus = (cred: Credential): keyof typeof statusConfig => {
  return cred.status
}

// Helper to get credential category from name
const getCredentialCategory = (name: string): string => {
  if (name.toLowerCase().includes('license')) return 'License'
  if (name.toLowerCase().includes('accreditation')) return 'Accreditation'
  if (name.toLowerCase().includes('certification') || name.toLowerCase().includes('certificate')) return 'Certification'
  if (name.toLowerCase().includes('permit')) return 'Permit'
  if (name.toLowerCase().includes('compliance') || name.toLowerCase().includes('hipaa')) return 'Compliance'
  if (name.toLowerCase().includes('safety') || name.toLowerCase().includes('fire')) return 'Safety'
  return 'Other'
}

export default function HospitalCredentials() {
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')

  // Fetch hospital credentials
  const { data: credentials = [], isLoading, error } = useCredentials({ type: 'hospital' })
  const { data: complianceScoreData } = useComplianceScore()
  const deleteCredential = useDeleteCredential()

  const filteredCredentials = credentials.filter((cred) => {
    const matchesSearch = cred.name.toLowerCase().includes(searchQuery.toLowerCase())
    const credCategory = getCredentialCategory(cred.name)
    const matchesCategory = categoryFilter === 'All' || credCategory === categoryFilter
    return matchesSearch && matchesCategory
  })

  const counts = {
    total: credentials.length,
    verified: credentials.filter((c) => c.isVerified).length,
    pending: credentials.filter((c) => c.status === 'pending_renewal').length,
    expiring: credentials.filter((c) => c.status === 'expired' || c.status === 'suspended').length,
  }

  const complianceScore = complianceScoreData?.categories.credentials.score || 0

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this credential?')) {
      await deleteCredential.mutateAsync(id)
    }
  }

  if (error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-destructive">
              <XCircle className="h-12 w-12 mx-auto mb-4" />
              <p>Failed to load credentials. Please try again later.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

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
            <div className="text-3xl font-bold text-primary">
              {isLoading ? <Loader2 className="h-8 w-8 animate-spin" /> : `${Math.round(complianceScore)}%`}
            </div>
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
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredCredentials.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center text-muted-foreground py-8">
                  <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No credentials found</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCredentials.map((cred) => {
                const status = getCredentialStatus(cred)
                const statusCfg = statusConfig[status]
                const StatusIcon = statusCfg.icon
                const category = getCredentialCategory(cred.name)

                return (
                  <Card key={cred.id} className="hover:border-primary/30 transition-colors">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-lg bg-primary/10">
                            <Award className="h-5 w-5 text-primary" />
                          </div>
                          <Badge variant="outline">{category}</Badge>
                        </div>
                        <Badge className={cn('gap-1', statusCfg.className)}>
                          <StatusIcon className="h-3 w-3" />
                          {statusCfg.label}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg mt-3">{cred.name}</CardTitle>
                      <CardDescription>{cred.issuingAuthority}</CardDescription>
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
                            cred.status === 'pending_renewal' && 'text-warning'
                          )}>
                            {formatDate(cred.expiryDate)}
                          </p>
                        </div>
                      </div>

                      {cred.isVerified && cred.blockchainHash && (
                        <div className="flex items-center gap-2 text-xs">
                          <Shield className="h-3 w-3 text-primary" />
                          <span className="blockchain-badge">{cred.blockchainHash.substring(0, 20)}...</span>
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
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(cred.id)}
                          disabled={deleteCredential.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
