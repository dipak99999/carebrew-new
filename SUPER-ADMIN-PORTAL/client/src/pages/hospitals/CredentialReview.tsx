import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Download,
  AlertTriangle,
  Shield,
  Building2,
} from 'lucide-react'

// Mock credential data
const credentials = [
  {
    id: '1',
    hospital: 'Bumrungrad International',
    document: 'Hospital License',
    type: 'License',
    uploadedAt: '2024-03-01',
    expiryDate: '2025-03-01',
    status: 'Pending',
    reviewer: 'Unassigned',
  },
  {
    id: '2',
    hospital: 'Bumrungrad International',
    document: 'JCI Accreditation',
    type: 'Accreditation',
    uploadedAt: '2024-03-01',
    expiryDate: '2026-06-15',
    status: 'Approved',
    reviewer: 'John Doe',
  },
  {
    id: '3',
    hospital: 'Fortis Healthcare',
    document: 'NABH Certification',
    type: 'Accreditation',
    uploadedAt: '2024-02-28',
    expiryDate: '2025-12-31',
    status: 'Under Review',
    reviewer: 'Jane Smith',
  },
  {
    id: '4',
    hospital: 'Fortis Healthcare',
    document: 'Insurance Coverage',
    type: 'Insurance',
    uploadedAt: '2024-02-28',
    expiryDate: '2024-12-31',
    status: 'Expired',
    reviewer: 'Jane Smith',
  },
  {
    id: '5',
    hospital: 'Cleveland Clinic Abu Dhabi',
    document: 'Operating License',
    type: 'License',
    uploadedAt: '2024-03-05',
    expiryDate: '2026-01-15',
    status: 'Pending',
    reviewer: 'Unassigned',
  },
]

const stats = {
  pending: 15,
  approved: 89,
  rejected: 8,
  expired: 3,
}

export default function CredentialReview() {
  const [selectedTab, setSelectedTab] = useState('all')

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Approved':
        return <Badge variant="success">Approved</Badge>
      case 'Pending':
        return <Badge variant="warning">Pending</Badge>
      case 'Under Review':
        return <Badge variant="info">Under Review</Badge>
      case 'Rejected':
        return <Badge variant="destructive">Rejected</Badge>
      case 'Expired':
        return <Badge variant="destructive">Expired</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'License':
        return <Building2 className="h-4 w-4 text-primary" />
      case 'Accreditation':
        return <Shield className="h-4 w-4 text-success" />
      case 'Insurance':
        return <FileText className="h-4 w-4 text-info" />
      default:
        return <FileText className="h-4 w-4" />
    }
  }

  const filteredCredentials = selectedTab === 'all'
    ? credentials
    : credentials.filter((c) => c.status.toLowerCase().replace(' ', '-') === selectedTab)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Credential Review</h1>
        <p className="text-muted-foreground">
          Review and verify hospital credentials and certifications
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
                <Clock className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.pending}</p>
                <p className="text-xs text-muted-foreground">Pending Review</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                <CheckCircle2 className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.approved}</p>
                <p className="text-xs text-muted-foreground">Approved</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10">
                <XCircle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.rejected}</p>
                <p className="text-xs text-muted-foreground">Rejected</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.expired}</p>
                <p className="text-xs text-muted-foreground">Expired</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Credentials Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Credentials</CardTitle>
            <Tabs value={selectedTab} onValueChange={setSelectedTab}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="pending">Pending</TabsTrigger>
                <TabsTrigger value="under-review">Under Review</TabsTrigger>
                <TabsTrigger value="approved">Approved</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Hospital</TableHead>
                <TableHead>Document</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Uploaded</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Reviewer</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCredentials.map((cred) => (
                <TableRow key={cred.id}>
                  <TableCell className="font-medium">{cred.hospital}</TableCell>
                  <TableCell>{cred.document}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getTypeIcon(cred.type)}
                      <span className="text-sm">{cred.type}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{cred.uploadedAt}</TableCell>
                  <TableCell className="text-muted-foreground">{cred.expiryDate}</TableCell>
                  <TableCell>{getStatusBadge(cred.status)}</TableCell>
                  <TableCell className="text-muted-foreground">{cred.reviewer}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="ghost">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Download className="h-4 w-4" />
                      </Button>
                      {cred.status === 'Pending' && (
                        <>
                          <Button size="sm" variant="success">
                            <CheckCircle2 className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="destructive">
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
