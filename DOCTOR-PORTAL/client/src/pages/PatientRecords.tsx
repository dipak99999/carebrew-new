import { useState } from 'react'
import { formatDate, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
  Loader2,
} from 'lucide-react'
import {
  useRecords,
  useRecordStats,
  useMarkRecordAsReviewed,
  useDownloadRecord,
} from '@/hooks/useRecords'
import type { PatientRecord } from '@/lib/api/records.service'

type RecordType = 'lab' | 'imaging' | 'prescription' | 'report' | 'other'

const typeConfig: Record<RecordType, { label: string; icon: any; color: string }> = {
  lab: { label: 'Lab Report', icon: Activity, color: 'info' },
  imaging: { label: 'Imaging', icon: Image, color: 'primary' },
  prescription: { label: 'Prescription', icon: Pill, color: 'warning' },
  report: { label: 'Medical Report', icon: FileText, color: 'success' },
  other: { label: 'Other', icon: FileText, color: 'secondary' },
}

export default function PatientRecords() {
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  const { data: recordsData, isLoading } = useRecords({ search: searchQuery, type: typeFilter !== 'all' ? typeFilter : undefined })
  const { data: stats } = useRecordStats()
  const markAsReviewed = useMarkRecordAsReviewed()
  const downloadRecord = useDownloadRecord()

  const records = (() => { const d = recordsData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()

  const filteredRecords = records.filter((record) => {
    const matchesSearch =
      record.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.patientName.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = typeFilter === 'all' || record.type === typeFilter
    return matchesSearch && matchesType
  })

  const pendingReview = filteredRecords.filter((r) => !r.reviewed)
  const reviewedRecords = filteredRecords.filter((r) => r.reviewed)

  const handleMarkAsReviewed = (id: string) => {
    markAsReviewed.mutate(id)
  }

  const handleDownload = (id: string) => {
    downloadRecord.mutate(id)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Patient Records</h1>
          <p className="text-muted-foreground">View and manage shared patient documents</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-warning/10">
              <Clock className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.pendingReview || pendingReview.length}</p>
              <p className="text-sm text-muted-foreground">Pending Review</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10">
              <CheckCircle className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.reviewed || reviewedRecords.length}</p>
              <p className="text-sm text-muted-foreground">Reviewed</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.verified || 0}</p>
              <p className="text-sm text-muted-foreground">Verified</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-info/10">
              <FileText className="h-5 w-5 text-info" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.total || records.length}</p>
              <p className="text-sm text-muted-foreground">Total Records</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search records or patients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'lab', 'imaging', 'report', 'prescription'].map((type) => (
            <Button
              key={type}
              variant={typeFilter === type ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setTypeFilter(type)}
            >
              {type === 'all' ? 'All' : typeConfig[type as RecordType].label}
            </Button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending">
            Pending Review
            {pendingReview.length > 0 && (
              <Badge variant="warning" className="ml-2 h-5 px-1.5">{pendingReview.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="reviewed">Reviewed</TabsTrigger>
          <TabsTrigger value="all">All Records</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4 mt-6">
          {pendingReview.length === 0 ? (
            <div className="card-dashboard p-12 text-center">
              <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">All caught up!</h3>
              <p className="text-muted-foreground">No records pending review</p>
            </div>
          ) : (
            pendingReview.map((record) => {
              const config = typeConfig[record.type]
              const TypeIcon = config.icon
              return (
                <div key={record.id} className="card-dashboard p-4 border-warning/30">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg bg-${config.color}/10`}>
                      <TypeIcon className={`h-5 w-5 text-${config.color}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium">{record.title}</h3>
                        {record.verified && (
                          <Badge variant="verified" className="gap-1">
                            <Shield className="h-3 w-3" />
                            Verified
                          </Badge>
                        )}
                        <Badge variant="warning">Needs Review</Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {record.patientName}
                        </span>
                        <span>{config.label}</span>
                        <span>{getRelativeTime(record.uploadedAt || record.createdAt)}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleMarkAsReviewed(record.id)}
                        disabled={markAsReviewed.isPending}
                      >
                        Mark Reviewed
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </TabsContent>

        <TabsContent value="reviewed" className="space-y-4 mt-6">
          {reviewedRecords.length === 0 ? (
            <div className="card-dashboard p-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No reviewed records</h3>
              <p className="text-muted-foreground">Records you review will appear here</p>
            </div>
          ) : (
            reviewedRecords.map((record) => {
              const config = typeConfig[record.type]
              const TypeIcon = config.icon
              return (
                <div key={record.id} className="card-dashboard p-4">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg bg-${config.color}/10`}>
                      <TypeIcon className={`h-5 w-5 text-${config.color}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium">{record.title}</h3>
                        {record.verified && (
                          <Badge variant="verified" className="gap-1">
                            <Shield className="h-3 w-3" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {record.patientName}
                        </span>
                        <span>{config.label}</span>
                        <span>{formatDate(record.uploadedAt || record.createdAt)}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDownload(record.id)}
                        disabled={downloadRecord.isPending}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </TabsContent>

        <TabsContent value="all" className="space-y-4 mt-6">
          {filteredRecords.length === 0 ? (
            <div className="card-dashboard p-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No records found</h3>
              <p className="text-muted-foreground">Patient records will appear here when shared</p>
            </div>
          ) : (
            filteredRecords.map((record) => {
              const config = typeConfig[record.type]
              const TypeIcon = config.icon
              return (
                <div key={record.id} className="card-dashboard p-4">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg bg-${config.color}/10`}>
                      <TypeIcon className={`h-5 w-5 text-${config.color}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium">{record.title}</h3>
                        {record.verified && (
                          <Badge variant="verified" className="gap-1">
                            <Shield className="h-3 w-3" />
                            Verified
                          </Badge>
                        )}
                        {!record.reviewed && <Badge variant="warning">Pending</Badge>}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {record.patientName}
                        </span>
                        <span>{config.label}</span>
                        <span>{formatDate(record.uploadedAt || record.createdAt)}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDownload(record.id)}
                        disabled={downloadRecord.isPending}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
