import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Search,
  FileText,
  Image,
  Activity,
  Pill,
  Shield,
  Eye,
  Download,
  Clock,
  CheckCircle,
  User,
  Upload,
  Filter,
  Calendar,
  AlertCircle,
  File,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type RecordType = 'lab' | 'imaging' | 'prescription' | 'report' | 'other'
type RecordStatus = 'pending' | 'reviewed' | 'verified'

interface PatientRecord {
  id: string
  patientName: string
  patientId: string
  title: string
  type: RecordType
  status: RecordStatus
  uploadedAt: string
  fileSize: string
  fileType: string
  verified: boolean
  consentGranted: boolean
  notes?: string
}

const typeConfig: Record<RecordType, { label: string; icon: any; color: string }> = {
  lab: { label: 'Lab Report', icon: Activity, color: 'text-info' },
  imaging: { label: 'Imaging', icon: Image, color: 'text-primary' },
  prescription: { label: 'Prescription', icon: Pill, color: 'text-warning' },
  report: { label: 'Medical Report', icon: FileText, color: 'text-success' },
  other: { label: 'Other', icon: File, color: 'text-secondary' },
}

const statusConfig = {
  pending: { label: 'Pending Review', color: 'border-warning bg-warning/10 text-warning' },
  reviewed: { label: 'Reviewed', color: 'border-success bg-success/10 text-success' },
  verified: { label: 'Verified', color: 'border-primary bg-primary/10 text-primary' },
}

// Mock data
const mockRecords: PatientRecord[] = [
  {
    id: '1',
    patientName: 'Sarah Johnson',
    patientId: 'PT-2024-001',
    title: 'Complete Blood Count',
    type: 'lab',
    status: 'pending',
    uploadedAt: '2024-03-25',
    fileSize: '2.4 MB',
    fileType: 'PDF',
    verified: false,
    consentGranted: true,
  },
  {
    id: '2',
    patientName: 'Michael Chen',
    patientId: 'PT-2024-002',
    title: 'Chest X-Ray',
    type: 'imaging',
    status: 'pending',
    uploadedAt: '2024-03-24',
    fileSize: '8.7 MB',
    fileType: 'DICOM',
    verified: false,
    consentGranted: true,
  },
  {
    id: '3',
    patientName: 'Emma Davis',
    patientId: 'PT-2024-003',
    title: 'Previous Surgery Report',
    type: 'report',
    status: 'reviewed',
    uploadedAt: '2024-03-22',
    fileSize: '1.2 MB',
    fileType: 'PDF',
    verified: true,
    consentGranted: true,
    notes: 'Surgical history reviewed. No complications noted.',
  },
  {
    id: '4',
    patientName: 'James Wilson',
    patientId: 'PT-2024-004',
    title: 'Current Medications',
    type: 'prescription',
    status: 'verified',
    uploadedAt: '2024-03-20',
    fileSize: '0.8 MB',
    fileType: 'PDF',
    verified: true,
    consentGranted: true,
    notes: 'Medication list verified. Patient on beta blockers.',
  },
  {
    id: '5',
    patientName: 'Olivia Martinez',
    patientId: 'PT-2024-005',
    title: 'MRI Scan Report',
    type: 'imaging',
    status: 'reviewed',
    uploadedAt: '2024-03-18',
    fileSize: '15.3 MB',
    fileType: 'DICOM',
    verified: true,
    consentGranted: true,
  },
  {
    id: '6',
    patientName: 'David Brown',
    patientId: 'PT-2024-006',
    title: 'Lipid Profile',
    type: 'lab',
    status: 'pending',
    uploadedAt: '2024-03-26',
    fileSize: '1.8 MB',
    fileType: 'PDF',
    verified: false,
    consentGranted: false,
  },
]

export default function PatientRecords() {
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [activeTab, setActiveTab] = useState('all')

  // Calculate stats
  const stats = {
    total: mockRecords.length,
    pending: mockRecords.filter((r) => r.status === 'pending').length,
    reviewed: mockRecords.filter((r) => r.status === 'reviewed').length,
    verified: mockRecords.filter((r) => r.status === 'verified').length,
  }

  // Filter records
  const filteredRecords = mockRecords.filter((record) => {
    const matchesSearch =
      record.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.patientId.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = typeFilter === 'all' || record.type === typeFilter
    const matchesStatus = statusFilter === 'all' || record.status === statusFilter
    const matchesTab =
      activeTab === 'all' ||
      (activeTab === 'pending' && record.status === 'pending') ||
      (activeTab === 'reviewed' && record.status === 'reviewed') ||
      (activeTab === 'verified' && record.status === 'verified')
    return matchesSearch && matchesType && matchesStatus && matchesTab
  })

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Patient Records</h1>
          <p className="text-muted-foreground mt-1">View patient-shared medical documents and clinical notes</p>
        </div>
        <Button className="gap-2">
          <Upload className="h-4 w-4" />
          Request Records
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Total Records</p>
                <p className="text-3xl font-bold mt-2">{stats.total}</p>
                <p className="text-xs text-muted-foreground mt-1">All shared documents</p>
              </div>
              <div className="p-4 rounded-2xl bg-info/10">
                <FileText className="h-6 w-6 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Pending Review</p>
                <p className="text-3xl font-bold mt-2">{stats.pending}</p>
                <p className="text-xs text-warning mt-1">Needs your attention</p>
              </div>
              <div className="p-4 rounded-2xl bg-warning/10">
                <Clock className="h-6 w-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Reviewed</p>
                <p className="text-3xl font-bold mt-2">{stats.reviewed}</p>
                <p className="text-xs text-success mt-1">Completed reviews</p>
              </div>
              <div className="p-4 rounded-2xl bg-success/10">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Verified</p>
                <p className="text-3xl font-bold mt-2">{stats.verified}</p>
                <p className="text-xs text-primary mt-1">Blockchain verified</p>
              </div>
              <div className="p-4 rounded-2xl bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search records, patients, or IDs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Record Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="lab">Lab Reports</SelectItem>
                  <SelectItem value="imaging">Imaging</SelectItem>
                  <SelectItem value="prescription">Prescriptions</SelectItem>
                  <SelectItem value="report">Medical Reports</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending Review</SelectItem>
                  <SelectItem value="reviewed">Reviewed</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Advanced Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs with Records */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all" className="gap-2">
            All Records
            <Badge variant="secondary" className="ml-1">
              {stats.total}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="pending" className="gap-2">
            Pending Review
            {stats.pending > 0 && (
              <Badge variant="secondary" className="ml-1 bg-warning/20 text-warning">
                {stats.pending}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="reviewed" className="gap-2">
            Reviewed
            <Badge variant="secondary" className="ml-1">
              {stats.reviewed}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="verified" className="gap-2">
            Verified
            <Badge variant="secondary" className="ml-1">
              {stats.verified}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {filteredRecords.length === 0 ? (
            <Card>
              <CardContent className="pt-12 pb-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No records found</h3>
                <p className="text-muted-foreground">
                  {searchQuery || typeFilter !== 'all' || statusFilter !== 'all'
                    ? 'Try adjusting your filters'
                    : 'Patient records will appear here when shared'}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredRecords.map((record) => {
                const typeInfo = typeConfig[record.type]
                const TypeIcon = typeInfo.icon
                const statusInfo = statusConfig[record.status]

                return (
                  <Card
                    key={record.id}
                    className="hover:shadow-lg hover:border-primary/50 transition-all cursor-pointer"
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                        {/* Patient Avatar */}
                        <Avatar className="h-14 w-14 ring-2 ring-primary/10">
                          <AvatarFallback className="text-base font-semibold bg-gradient-to-br from-primary/20 to-primary/10">
                            {record.patientName
                              .split(' ')
                              .map((n) => n[0])
                              .join('')}
                          </AvatarFallback>
                        </Avatar>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          {/* Header */}
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-lg">{record.title}</h3>
                                <Badge className={cn('text-xs border', statusInfo.color)}>
                                  {statusInfo.label}
                                </Badge>
                                {record.verified && (
                                  <Badge
                                    variant="outline"
                                    className="text-xs gap-1 border-primary text-primary"
                                  >
                                    <Shield className="h-3 w-3" />
                                    Verified
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1 font-medium">
                                  <User className="h-3 w-3" />
                                  {record.patientName}
                                </span>
                                <span className="text-xs">•</span>
                                <span className="text-xs">{record.patientId}</span>
                              </div>
                            </div>
                          </div>

                          {/* Record Details */}
                          <div className="flex items-center gap-6 text-sm mb-3">
                            <div className="flex items-center gap-2">
                              <div className="p-2 rounded-lg bg-muted">
                                <TypeIcon className={cn('h-4 w-4', typeInfo.color)} />
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Type</p>
                                <p className="font-medium">{typeInfo.label}</p>
                              </div>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">File</p>
                              <p className="font-medium">
                                {record.fileType} • {record.fileSize}
                              </p>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-muted-foreground" />
                              <div>
                                <p className="text-xs text-muted-foreground">Uploaded</p>
                                <p className="font-medium">
                                  {new Date(record.uploadedAt).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                  })}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Clinical Notes */}
                          {record.notes && (
                            <div className="p-3 rounded-lg bg-muted/50 mb-3">
                              <p className="text-xs font-medium text-muted-foreground mb-1">
                                Clinical Notes:
                              </p>
                              <p className="text-sm">{record.notes}</p>
                            </div>
                          )}

                          {/* Footer */}
                          <div className="flex items-center justify-between pt-3 border-t">
                            <div className="flex items-center gap-3">
                              {record.consentGranted ? (
                                <div className="flex items-center gap-1 text-xs text-success">
                                  <CheckCircle className="h-3 w-3" />
                                  <span>Consent granted</span>
                                </div>
                              ) : (
                                <Badge
                                  variant="outline"
                                  className="text-xs gap-1 border-warning text-warning"
                                >
                                  <AlertCircle className="h-3 w-3" />
                                  No consent
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="sm" className="gap-2">
                                <Eye className="h-4 w-4" />
                                View
                              </Button>
                              <Button variant="outline" size="sm" className="gap-2">
                                <Download className="h-4 w-4" />
                                Download
                              </Button>
                              {record.status === 'pending' && (
                                <Button size="sm" className="gap-2">
                                  <CheckCircle className="h-4 w-4" />
                                  Mark Reviewed
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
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
