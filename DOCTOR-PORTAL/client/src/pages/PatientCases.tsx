import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Search,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  MessageSquare,
  Globe,
  Calendar,
  MapPin,
  Activity,
  Eye,
  ChevronRight,
  Filter,
  Download,
  Share2,
} from 'lucide-react'

// Mock Data
const mockCases = [
  {
    id: '1',
    patientName: 'Sarah Johnson',
    age: 45,
    gender: 'Female',
    location: 'New York, USA',
    inquiry: 'Cardiac Surgery Consultation',
    description: 'Patient requires urgent cardiac surgery consultation. History of hypertension.',
    status: 'new',
    urgency: 'high',
    createdAt: '2 hours ago',
    recordsCount: 3,
    consentGranted: true,
    unreadMessages: 2,
  },
  {
    id: '2',
    patientName: 'Mohammed Al-Rashid',
    age: 52,
    gender: 'Male',
    location: 'Dubai, UAE',
    inquiry: 'Orthopedic Surgery - Knee Replacement',
    description: 'Chronic knee pain, requiring knee replacement evaluation.',
    status: 'new',
    urgency: 'medium',
    createdAt: '5 hours ago',
    recordsCount: 5,
    consentGranted: true,
    unreadMessages: 0,
  },
  {
    id: '3',
    patientName: 'Emily Chen',
    age: 38,
    gender: 'Female',
    location: 'Singapore',
    inquiry: 'Oncology Consultation',
    description: 'Follow-up consultation for cancer treatment plan.',
    status: 'new',
    urgency: 'high',
    createdAt: '1 day ago',
    recordsCount: 0,
    consentGranted: false,
    unreadMessages: 1,
  },
  {
    id: '4',
    patientName: 'John Smith',
    age: 60,
    gender: 'Male',
    location: 'London, UK',
    inquiry: 'Hip Replacement Surgery',
    description: 'Patient undergoing hip replacement procedure.',
    status: 'active',
    urgency: 'medium',
    createdAt: '3 days ago',
    recordsCount: 8,
    consentGranted: true,
    unreadMessages: 0,
    progress: 65,
    stage: 'Treatment Plan Submitted',
  },
  {
    id: '5',
    patientName: 'Maria Garcia',
    age: 47,
    gender: 'Female',
    location: 'Madrid, Spain',
    inquiry: 'Spinal Fusion',
    description: 'Spinal fusion surgery in progress.',
    status: 'active',
    urgency: 'high',
    createdAt: '1 week ago',
    recordsCount: 12,
    consentGranted: true,
    unreadMessages: 1,
    progress: 40,
    stage: 'Pre-operative Assessment',
  },
  {
    id: '6',
    patientName: 'Robert Taylor',
    age: 55,
    gender: 'Male',
    location: 'Toronto, Canada',
    inquiry: 'Cardiac Bypass',
    description: 'Post-operative care following cardiac bypass surgery.',
    status: 'active',
    urgency: 'medium',
    createdAt: '2 weeks ago',
    recordsCount: 15,
    consentGranted: true,
    unreadMessages: 0,
    progress: 85,
    stage: 'Post-operative Care',
  },
]

const statusConfig = {
  new: { label: 'New Request', color: 'bg-blue-500/10 text-blue-600 border-blue-200', icon: Clock },
  active: { label: 'Active', color: 'bg-green-500/10 text-green-600 border-green-200', icon: Activity },
  completed: { label: 'Completed', color: 'bg-gray-500/10 text-gray-600 border-gray-200', icon: CheckCircle },
}

const urgencyConfig = {
  high: { label: 'High', color: 'bg-red-500/10 text-red-600 border-red-200' },
  medium: { label: 'Medium', color: 'bg-yellow-500/10 text-yellow-600 border-yellow-200' },
  low: { label: 'Low', color: 'bg-blue-500/10 text-blue-600 border-blue-200' },
}

export default function PatientCases() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [urgencyFilter, setUrgencyFilter] = useState<string>('all')
  const [activeTab, setActiveTab] = useState('all')

  const filteredCases = mockCases.filter((caseItem) => {
    const matchesSearch =
      caseItem.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      caseItem.inquiry.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || caseItem.status === statusFilter
    const matchesUrgency = urgencyFilter === 'all' || caseItem.urgency === urgencyFilter
    const matchesTab =
      activeTab === 'all' ||
      (activeTab === 'new' && caseItem.status === 'new') ||
      (activeTab === 'active' && caseItem.status === 'active') ||
      (activeTab === 'completed' && caseItem.status === 'completed')
    return matchesSearch && matchesStatus && matchesUrgency && matchesTab
  })

  const newCases = mockCases.filter((c) => c.status === 'new')
  const activeCases = mockCases.filter((c) => c.status === 'active')
  const completedCases = mockCases.filter((c) => c.status === 'completed')

  const stats = {
    total: mockCases.length,
    new: newCases.length,
    active: activeCases.length,
    completed: completedCases.length,
  }

  const CaseCard = ({ caseData }: { caseData: typeof mockCases[0] }) => {
    const status = statusConfig[caseData.status as keyof typeof statusConfig]
    const urgency = urgencyConfig[caseData.urgency as keyof typeof urgencyConfig]
    const StatusIcon = status.icon

    return (
      <Link to={`/doctor/cases/${caseData.id}`} className="block">
        <Card className="hover:shadow-lg hover:border-primary/50 transition-all">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              {/* Avatar */}
              <Avatar className="h-14 w-14 ring-2 ring-primary/10">
                <AvatarFallback className="text-base font-semibold bg-gradient-to-br from-primary/20 to-primary/10">
                  {caseData.patientName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </AvatarFallback>
              </Avatar>

              {/* Content */}
              <div className="flex-1 min-w-0">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-lg">{caseData.patientName}</h3>
                      <Badge className={cn('text-xs border', urgency.color)}>{urgency.label}</Badge>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span>
                        {caseData.age} years • {caseData.gender}
                      </span>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        <span>{caseData.location}</span>
                      </div>
                    </div>
                  </div>
                  <Badge className={cn('text-xs border gap-1', status.color)}>
                    <StatusIcon className="h-3 w-3" />
                    {status.label}
                  </Badge>
                </div>

                {/* Inquiry */}
                <div className="mb-3">
                  <h4 className="font-medium text-sm mb-1">{caseData.inquiry}</h4>
                  <p className="text-sm text-muted-foreground line-clamp-2">{caseData.description}</p>
                </div>

                {/* Progress Bar (for active cases) */}
                {caseData.status === 'active' && caseData.progress !== undefined && (
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-muted-foreground">{caseData.stage}</span>
                      <span className="font-medium">{caseData.progress}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-success transition-all"
                        style={{ width: `${caseData.progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{caseData.createdAt}</span>
                    </div>
                    {caseData.recordsCount > 0 ? (
                      <div className="flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        <span>{caseData.recordsCount} records</span>
                      </div>
                    ) : (
                      <Badge variant="outline" className="text-xs gap-1">
                        <AlertCircle className="h-3 w-3" />
                        No records
                      </Badge>
                    )}
                    {caseData.consentGranted ? (
                      <div className="flex items-center gap-1 text-success">
                        <CheckCircle className="h-3 w-3" />
                        <span>Consent granted</span>
                      </div>
                    ) : (
                      <Badge variant="outline" className="text-xs gap-1 border-warning text-warning">
                        <AlertCircle className="h-3 w-3" />
                        No consent
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {caseData.unreadMessages > 0 && (
                      <Badge className="bg-red-500/10 text-red-600 border-red-200 border text-xs gap-1">
                        <MessageSquare className="h-3 w-3" />
                        {caseData.unreadMessages}
                      </Badge>
                    )}
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Patient Cases</h1>
          <p className="text-muted-foreground mt-1">Manage patient inquiries and active cases</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="lg">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="lg">
            <Filter className="h-4 w-4 mr-2" />
            Advanced Filters
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">New Requests</p>
                <p className="text-3xl font-bold mt-2">{stats.new}</p>
                <p className="text-xs text-info mt-1">Incoming treatment inquiries</p>
              </div>
              <div className="p-4 rounded-2xl bg-info/10">
                <Clock className="h-6 w-6 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Active Cases</p>
                <p className="text-3xl font-bold mt-2">{stats.active}</p>
                <p className="text-xs text-success mt-1">Patients currently under care</p>
              </div>
              <div className="p-4 rounded-2xl bg-success/10">
                <Activity className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Total Cases</p>
                <p className="text-3xl font-bold mt-2">{stats.total}</p>
                <p className="text-xs text-primary mt-1">All time patient cases</p>
              </div>
              <div className="p-4 rounded-2xl bg-primary/10">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Completed</p>
                <p className="text-3xl font-bold mt-2">{stats.completed}</p>
                <p className="text-xs text-muted-foreground mt-1">Successfully completed</p>
              </div>
              <div className="p-4 rounded-2xl bg-muted">
                <CheckCircle className="h-6 w-6 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search patients, procedures, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="new">New Requests</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={urgencyFilter} onValueChange={setUrgencyFilter}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="All Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all" className="gap-2">
            All Cases
            <Badge variant="secondary" className="h-5 px-2">
              {stats.total}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="new" className="gap-2">
            New Requests
            {stats.new > 0 && (
              <Badge className="h-5 px-2 bg-info/10 text-info border-info/20 border">{stats.new}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="active" className="gap-2">
            Active
            {stats.active > 0 && (
              <Badge className="h-5 px-2 bg-success/10 text-success border-success/20 border">{stats.active}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="completed" className="gap-2">
            Completed
            {stats.completed > 0 && <Badge variant="secondary" className="h-5 px-2">{stats.completed}</Badge>}
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4 mt-6">
          {filteredCases.length === 0 ? (
            <Card>
              <CardContent className="pt-12 pb-12 text-center">
                <Users className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-semibold mb-2">No cases found</h3>
                <p className="text-muted-foreground">Try adjusting your search or filters</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredCases.map((caseItem) => (
                <CaseCard key={caseItem.id} caseData={caseItem} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
