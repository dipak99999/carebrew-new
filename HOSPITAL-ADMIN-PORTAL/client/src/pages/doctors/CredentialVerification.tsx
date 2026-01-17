import { useState } from 'react'
import {
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Eye,
  Download,
  Shield,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn, formatDate, getInitials } from '@/lib/utils'

// Mock credentials data
const mockCredentials = [
  {
    id: 'CRED-001',
    doctor: { id: 'DOC-001', name: 'Dr. Sarah Chen' },
    type: 'Medical License',
    issuer: 'State Medical Board',
    issueDate: '2020-06-15',
    expiryDate: '2025-06-30',
    status: 'verified',
    blockchainHash: '0x7a8b9c...3d4e5f',
  },
  {
    id: 'CRED-002',
    doctor: { id: 'DOC-005', name: 'Dr. Amanda Foster' },
    type: 'Board Certification',
    issuer: 'American Board of Oncology',
    issueDate: '2022-01-10',
    expiryDate: '2027-01-10',
    status: 'pending',
    blockchainHash: null,
  },
  {
    id: 'CRED-003',
    doctor: { id: 'DOC-002', name: 'Dr. Michael Patel' },
    type: 'Medical License',
    issuer: 'State Medical Board',
    issueDate: '2018-03-20',
    expiryDate: '2024-03-20',
    status: 'expiring_soon',
    blockchainHash: '0x1a2b3c...7d8e9f',
  },
  {
    id: 'CRED-004',
    doctor: { id: 'DOC-003', name: 'Dr. Emily Watson' },
    type: 'Malpractice Insurance',
    issuer: 'Medical Insurance Corp',
    issueDate: '2023-01-01',
    expiryDate: '2024-01-01',
    status: 'expired',
    blockchainHash: '0x4f5g6h...1j2k3l',
  },
]

const statusConfig = {
  verified: { label: 'Verified', className: 'bg-success/15 text-success', icon: CheckCircle },
  pending: { label: 'Pending', className: 'bg-warning/15 text-warning', icon: Clock },
  expiring_soon: { label: 'Expiring Soon', className: 'bg-warning/15 text-warning', icon: AlertTriangle },
  expired: { label: 'Expired', className: 'bg-destructive/15 text-destructive', icon: XCircle },
  rejected: { label: 'Rejected', className: 'bg-destructive/15 text-destructive', icon: XCircle },
}

export default function CredentialVerification() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('all')

  const filteredCredentials = mockCredentials.filter((cred) => {
    const matchesSearch = cred.doctor.name.toLowerCase().includes(searchQuery.toLowerCase())
    if (activeTab === 'all') return matchesSearch
    return matchesSearch && cred.status === activeTab
  })

  const counts = {
    all: mockCredentials.length,
    pending: mockCredentials.filter((c) => c.status === 'pending').length,
    expiring_soon: mockCredentials.filter((c) => c.status === 'expiring_soon').length,
    expired: mockCredentials.filter((c) => c.status === 'expired').length,
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Credential Verification</h1>
          <p className="text-muted-foreground">Manage and verify doctor credentials</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Credentials</p>
                <p className="text-2xl font-bold">{counts.all}</p>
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
                <p className="text-sm text-muted-foreground">Pending Review</p>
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
                <p className="text-sm text-muted-foreground">Expiring Soon</p>
                <p className="text-2xl font-bold">{counts.expiring_soon}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <AlertTriangle className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Expired</p>
                <p className="text-2xl font-bold">{counts.expired}</p>
              </div>
              <div className="p-3 rounded-xl bg-destructive/10">
                <XCircle className="h-5 w-5 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search & Tabs */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by doctor name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({counts.pending})</TabsTrigger>
          <TabsTrigger value="expiring_soon">Expiring ({counts.expiring_soon})</TabsTrigger>
          <TabsTrigger value="expired">Expired ({counts.expired})</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Credential Type</TableHead>
                    <TableHead>Issuer</TableHead>
                    <TableHead>Issue Date</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Blockchain</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCredentials.map((cred) => {
                    const StatusIcon = statusConfig[cred.status as keyof typeof statusConfig].icon
                    return (
                      <TableRow key={cred.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="text-xs">
                                {getInitials(cred.doctor.name)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{cred.doctor.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>{cred.type}</TableCell>
                        <TableCell className="text-muted-foreground">{cred.issuer}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDate(cred.issueDate)}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDate(cred.expiryDate)}
                        </TableCell>
                        <TableCell>
                          <Badge className={cn('gap-1', statusConfig[cred.status as keyof typeof statusConfig].className)}>
                            <StatusIcon className="h-3 w-3" />
                            {statusConfig[cred.status as keyof typeof statusConfig].label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {cred.blockchainHash ? (
                            <span className="blockchain-badge">
                              <Shield className="h-3 w-3" />
                              {cred.blockchainHash}
                            </span>
                          ) : (
                            <span className="text-muted-foreground text-sm">Not verified</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
