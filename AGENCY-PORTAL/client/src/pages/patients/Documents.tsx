import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  FileText,
  Upload,
  Check,
  Clock,
  AlertCircle,
  AlertTriangle,
  Download,
  Eye,
  Trash2,
  RefreshCw,
  Send,
  Calendar,
  CheckCircle2,
  XCircle,
  MoreHorizontal,
  Loader2,
} from 'lucide-react'
import { usePatientDocuments, useUploadPatientDocument } from '@/hooks/usePatients'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// Types
interface Document {
  id: string
  name: string
  category: 'identity' | 'medical' | 'travel' | 'financial' | 'other'
  status: 'verified' | 'pending' | 'missing' | 'expired' | 'rejected'
  required: boolean
  uploadedAt?: string
  verifiedAt?: string
  verifiedBy?: string
  expiryDate?: string
  fileSize?: string
  fileType?: string
  notes?: string
}

interface PatientInfo {
  id: string
  name: string
  email: string
}

// Mock patient data
const mockPatient: PatientInfo = {
  id: '1',
  name: 'Ahmed Al-Hassan',
  email: 'ahmed@example.com',
}

// Mock documents data
const mockDocuments: Document[] = [
  // Identity Documents
  {
    id: '1',
    name: 'Passport Copy',
    category: 'identity',
    status: 'verified',
    required: true,
    uploadedAt: '2025-01-07',
    verifiedAt: '2025-01-07',
    verifiedBy: 'Sarah Johnson',
    expiryDate: '2028-06-15',
    fileSize: '2.4 MB',
    fileType: 'PDF',
  },
  {
    id: '2',
    name: 'National ID',
    category: 'identity',
    status: 'verified',
    required: true,
    uploadedAt: '2025-01-07',
    verifiedAt: '2025-01-08',
    verifiedBy: 'Sarah Johnson',
    fileSize: '1.8 MB',
    fileType: 'PDF',
  },
  {
    id: '3',
    name: 'Photo (Passport Size)',
    category: 'identity',
    status: 'pending',
    required: true,
    uploadedAt: '2025-01-10',
    fileSize: '500 KB',
    fileType: 'JPEG',
  },

  // Medical Documents
  {
    id: '4',
    name: 'Medical Reports',
    category: 'medical',
    status: 'verified',
    required: true,
    uploadedAt: '2025-01-08',
    verifiedAt: '2025-01-09',
    verifiedBy: 'Dr. Medical Review',
    fileSize: '5.2 MB',
    fileType: 'PDF',
  },
  {
    id: '5',
    name: 'Lab Results',
    category: 'medical',
    status: 'verified',
    required: true,
    uploadedAt: '2025-01-09',
    verifiedAt: '2025-01-09',
    verifiedBy: 'Dr. Medical Review',
    fileSize: '3.1 MB',
    fileType: 'PDF',
  },
  {
    id: '6',
    name: 'Imaging Scans (CT/MRI)',
    category: 'medical',
    status: 'pending',
    required: true,
    uploadedAt: '2025-01-12',
    fileSize: '45 MB',
    fileType: 'DICOM',
    notes: 'Awaiting radiologist review',
  },
  {
    id: '7',
    name: 'Previous Treatment Records',
    category: 'medical',
    status: 'missing',
    required: false,
  },

  // Travel Documents
  {
    id: '8',
    name: 'Visa Application',
    category: 'travel',
    status: 'pending',
    required: true,
    uploadedAt: '2025-01-14',
    fileSize: '1.2 MB',
    fileType: 'PDF',
    notes: 'Processing at embassy',
  },
  {
    id: '9',
    name: 'Travel Insurance',
    category: 'travel',
    status: 'missing',
    required: true,
  },
  {
    id: '10',
    name: 'Flight Itinerary',
    category: 'travel',
    status: 'missing',
    required: false,
  },

  // Financial Documents
  {
    id: '11',
    name: 'Bank Statement',
    category: 'financial',
    status: 'expired',
    required: true,
    uploadedAt: '2024-10-15',
    expiryDate: '2025-01-15',
    fileSize: '800 KB',
    fileType: 'PDF',
    notes: 'Statement older than 3 months',
  },
  {
    id: '12',
    name: 'Payment Receipt',
    category: 'financial',
    status: 'verified',
    required: true,
    uploadedAt: '2025-01-10',
    verifiedAt: '2025-01-10',
    verifiedBy: 'Finance Team',
    fileSize: '200 KB',
    fileType: 'PDF',
  },

  // Other
  {
    id: '13',
    name: 'Power of Attorney',
    category: 'other',
    status: 'missing',
    required: false,
  },
]

const categoryConfig = {
  identity: { label: 'Identity Documents', icon: FileText },
  medical: { label: 'Medical Documents', icon: FileText },
  travel: { label: 'Travel Documents', icon: FileText },
  financial: { label: 'Financial Documents', icon: FileText },
  other: { label: 'Other Documents', icon: FileText },
}

const statusConfig = {
  verified: {
    label: 'Verified',
    variant: 'success' as const,
    icon: CheckCircle2,
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
  },
  pending: {
    label: 'Pending Review',
    variant: 'warning' as const,
    icon: Clock,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
  },
  missing: {
    label: 'Missing',
    variant: 'destructive' as const,
    icon: AlertCircle,
    color: 'text-red-500',
    bgColor: 'bg-red-500/10',
  },
  expired: {
    label: 'Expired',
    variant: 'destructive' as const,
    icon: AlertTriangle,
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/10',
  },
  rejected: {
    label: 'Rejected',
    variant: 'destructive' as const,
    icon: XCircle,
    color: 'text-red-500',
    bgColor: 'bg-red-500/10',
  },
}

export default function Documents() {
  const { id } = useParams<{ id: string }>()
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [requestDocDialogOpen, setRequestDocDialogOpen] = useState(false)
  const [selectedDocumentType, setSelectedDocumentType] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const { data: documentsData, isLoading, isError } = usePatientDocuments(id)
  const uploadDocument = useUploadPatientDocument()

  const patient = { id: id || '', name: documentsData?.patientName || 'Patient', email: documentsData?.patientEmail || '' }
  const documents = documentsData?.documents || []

  const handleFileUpload = async (file: File, documentType: string) => {
    if (!id) return

    try {
      await uploadDocument.mutateAsync({
        patientId: id,
        file,
        documentType,
      })
      setSelectedFile(null)
    } catch (error) {
      // Error handled by hook
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Loading documents...</p>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <Card className="p-6">
        <div className="text-center space-y-4">
          <AlertCircle className="h-12 w-12 mx-auto text-destructive" />
          <h3 className="text-lg font-semibold">Failed to load documents</h3>
          <p className="text-muted-foreground">Please try refreshing the page</p>
        </div>
      </Card>
    )
  }

  // Calculate statistics
  const totalDocs = documents.length
  const verifiedDocs = documents.filter((d) => d.status === 'verified').length
  const pendingDocs = documents.filter((d) => d.status === 'pending').length
  const missingDocs = documents.filter((d) => d.status === 'missing').length
  const expiredDocs = documents.filter((d) => d.status === 'expired').length
  const requiredDocs = documents.filter((d) => d.required)
  const requiredVerified = requiredDocs.filter((d) => d.status === 'verified').length
  const completionPercentage = (requiredVerified / requiredDocs.length) * 100

  // Filter documents by category
  const filteredDocuments =
    activeCategory === 'all'
      ? documents
      : documents.filter((d) => d.category === activeCategory)

  // Group documents by category for the all view
  const groupedDocuments = documents.reduce((acc, doc) => {
    if (!acc[doc.category]) {
      acc[doc.category] = []
    }
    acc[doc.category].push(doc)
    return acc
  }, {} as Record<string, Document[]>)

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const isExpiringSoon = (expiryDate?: string) => {
    if (!expiryDate) return false
    const expiry = new Date(expiryDate)
    const today = new Date()
    const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return diffDays > 0 && diffDays <= 30
  }

  const DocumentRow = ({ doc }: { doc: Document }) => {
    const status = statusConfig[doc.status]
    const StatusIcon = status.icon

    return (
      <div className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors">
        <div className="flex items-center gap-4">
          <div className={`p-2 rounded-lg ${status.bgColor}`}>
            <StatusIcon className={`h-5 w-5 ${status.color}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium">{doc.name}</span>
              {doc.required && (
                <Badge variant="outline" className="text-xs">
                  Required
                </Badge>
              )}
              {isExpiringSoon(doc.expiryDate) && (
                <Badge variant="warning" className="text-xs">
                  Expiring Soon
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
              {doc.uploadedAt && (
                <span>Uploaded: {formatDate(doc.uploadedAt)}</span>
              )}
              {doc.fileSize && <span>{doc.fileSize}</span>}
              {doc.fileType && <span>{doc.fileType}</span>}
            </div>
            {doc.notes && (
              <p className="text-sm text-muted-foreground mt-1 italic">{doc.notes}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={status.variant}>{status.label}</Badge>

          {doc.status !== 'missing' && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Eye className="mr-2 h-4 w-4" />
                  View Document
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </DropdownMenuItem>
                {doc.status === 'pending' && (
                  <>
                    <DropdownMenuItem className="text-green-600">
                      <Check className="mr-2 h-4 w-4" />
                      Verify
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600">
                      <XCircle className="mr-2 h-4 w-4" />
                      Reject
                    </DropdownMenuItem>
                  </>
                )}
                {(doc.status === 'expired' || doc.status === 'rejected') && (
                  <DropdownMenuItem>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Request Update
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem className="text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {doc.status === 'missing' && (
            <Button variant="outline" size="sm">
              <Send className="mr-2 h-4 w-4" />
              Request
            </Button>
          )}
        </div>
      </div>
    )
  }

  const DocumentCard = ({ doc }: { doc: Document }) => {
    const status = statusConfig[doc.status]
    const StatusIcon = status.icon

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className={`p-2 rounded-lg ${status.bgColor}`}>
              <StatusIcon className={`h-5 w-5 ${status.color}`} />
            </div>
            <Badge variant={status.variant}>{status.label}</Badge>
          </div>

          <h3 className="font-medium mb-1">{doc.name}</h3>

          <div className="flex items-center gap-2 mb-3">
            {doc.required && (
              <Badge variant="outline" className="text-xs">
                Required
              </Badge>
            )}
            {doc.fileType && (
              <Badge variant="secondary" className="text-xs">
                {doc.fileType}
              </Badge>
            )}
          </div>

          {doc.uploadedAt && (
            <p className="text-sm text-muted-foreground mb-1">
              Uploaded: {formatDate(doc.uploadedAt)}
            </p>
          )}

          {doc.expiryDate && (
            <p className={`text-sm ${isExpiringSoon(doc.expiryDate) ? 'text-orange-500' : 'text-muted-foreground'}`}>
              Expires: {formatDate(doc.expiryDate)}
            </p>
          )}

          {doc.status === 'verified' && doc.verifiedBy && (
            <div className="flex items-center gap-2 mt-3 pt-3 border-t">
              <Avatar className="h-6 w-6">
                <AvatarFallback className="text-xs">
                  {getInitials(doc.verifiedBy)}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground">
                Verified by {doc.verifiedBy}
              </span>
            </div>
          )}

          {doc.status === 'missing' && (
            <Button variant="outline" size="sm" className="w-full mt-3">
              <Send className="mr-2 h-4 w-4" />
              Request Document
            </Button>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to={`/patients/${id}`}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Patient Documents</h1>
            <p className="text-muted-foreground">{patient.name}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Dialog open={requestDocDialogOpen} onOpenChange={setRequestDocDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Send className="mr-2 h-4 w-4" />
                Request Document
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Document</DialogTitle>
                <DialogDescription>
                  Send a request to the patient for a specific document.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Document Type</label>
                  <Select value={selectedDocumentType} onValueChange={setSelectedDocumentType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select document type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="passport">Passport Copy</SelectItem>
                      <SelectItem value="medical_reports">Medical Reports</SelectItem>
                      <SelectItem value="lab_results">Lab Results</SelectItem>
                      <SelectItem value="insurance">Travel Insurance</SelectItem>
                      <SelectItem value="bank_statement">Bank Statement</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setRequestDocDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setRequestDocDialogOpen(false)}>
                  <Send className="mr-2 h-4 w-4" />
                  Send Request
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button>
            <Upload className="mr-2 h-4 w-4" />
            Upload Document
          </Button>
        </div>
      </div>

      {/* Statistics Overview */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-2xl font-bold">{totalDocs}</p>
              </div>
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Verified</p>
                <p className="text-2xl font-bold text-green-500">{verifiedDocs}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-500">{pendingDocs}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Missing</p>
                <p className="text-2xl font-bold text-red-500">{missingDocs}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Expired</p>
                <p className="text-2xl font-bold text-orange-500">{expiredDocs}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Completion Progress */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Required Documents Progress</CardTitle>
              <CardDescription>
                {requiredVerified} of {requiredDocs.length} required documents verified
              </CardDescription>
            </div>
            <span className="text-2xl font-bold">{Math.round(completionPercentage)}%</span>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={completionPercentage} className="h-3" />
        </CardContent>
      </Card>

      {/* Expiry Tracking Alert */}
      {documents.some((d) => isExpiringSoon(d.expiryDate) || d.status === 'expired') && (
        <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              <div>
                <h4 className="font-medium text-orange-700 dark:text-orange-400">
                  Document Expiry Alert
                </h4>
                <p className="text-sm text-orange-600 dark:text-orange-300">
                  {expiredDocs} document(s) have expired and{' '}
                  {documents.filter((d) => isExpiringSoon(d.expiryDate)).length} document(s) will
                  expire within 30 days.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Documents List */}
      <Card>
        <Tabs value={activeCategory} onValueChange={setActiveCategory}>
          <CardHeader>
            <TabsList className="w-full justify-start overflow-x-auto">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="identity">Identity</TabsTrigger>
              <TabsTrigger value="medical">Medical</TabsTrigger>
              <TabsTrigger value="travel">Travel</TabsTrigger>
              <TabsTrigger value="financial">Financial</TabsTrigger>
              <TabsTrigger value="other">Other</TabsTrigger>
            </TabsList>
          </CardHeader>

          <CardContent>
            <TabsContent value="all" className="mt-0 space-y-6">
              {Object.entries(groupedDocuments).map(([category, docs]) => (
                <div key={category}>
                  <h3 className="font-medium mb-3 flex items-center gap-2">
                    {categoryConfig[category as keyof typeof categoryConfig].label}
                    <Badge variant="secondary" className="text-xs">
                      {docs.length}
                    </Badge>
                  </h3>
                  <div className="space-y-2">
                    {docs.map((doc) => (
                      <DocumentRow key={doc.id} doc={doc} />
                    ))}
                  </div>
                  <Separator className="mt-4" />
                </div>
              ))}
            </TabsContent>

            {['identity', 'medical', 'travel', 'financial', 'other'].map((category) => (
              <TabsContent key={category} value={category} className="mt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredDocuments.map((doc) => (
                    <DocumentCard key={doc.id} doc={doc} />
                  ))}
                </div>
                {filteredDocuments.length === 0 && (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No documents in this category</h3>
                    <p className="text-muted-foreground mb-4">
                      Upload or request documents to see them here.
                    </p>
                    <Button variant="outline">
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Document
                    </Button>
                  </div>
                )}
              </TabsContent>
            ))}
          </CardContent>
        </Tabs>
      </Card>

      {/* Required Documents Checklist */}
      <Card>
        <CardHeader>
          <CardTitle>Required Documents Checklist</CardTitle>
          <CardDescription>Essential documents needed for the patient journey</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {requiredDocs.map((doc) => {
              const status = statusConfig[doc.status]
              return (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div className="flex items-center gap-3">
                    {doc.status === 'verified' ? (
                      <Check className="h-5 w-5 text-green-500" />
                    ) : doc.status === 'pending' ? (
                      <Clock className="h-5 w-5 text-yellow-500" />
                    ) : doc.status === 'expired' ? (
                      <AlertTriangle className="h-5 w-5 text-orange-500" />
                    ) : (
                      <div className="h-5 w-5 rounded-full border-2 border-muted-foreground" />
                    )}
                    <span
                      className={`${
                        doc.status === 'verified' ? 'line-through text-muted-foreground' : ''
                      }`}
                    >
                      {doc.name}
                    </span>
                  </div>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
