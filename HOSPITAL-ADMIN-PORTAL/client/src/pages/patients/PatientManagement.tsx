import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Users, UserPlus, Activity, Search, Filter, Download, Plus, Eye, Edit, Trash2,
  MapPin, Clock, TrendingUp, UserCircle, Stethoscope, ArrowRight, CheckCircle,
  AlertCircle, Inbox, Bed, GitBranch, MoreHorizontal, MessageSquare, Loader2,
  Globe, DollarSign, Calendar,
} from 'lucide-react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { cn, formatDate, getInitials, getRelativeTime } from '@/lib/utils'
import { usePatients, useCreatePatient } from '@/hooks/usePatients'
import { useDoctors } from '@/hooks/useDoctors'
import { toast } from 'sonner'

const statusConfig: Record<string, { label: string; className: string }> = {
  inquiry: { label: 'Inquiry', className: 'bg-info/15 text-info' },
  active: { label: 'Active', className: 'bg-success/15 text-success' },
  admitted: { label: 'Admitted', className: 'bg-primary/15 text-primary' },
  consultation_booked: { label: 'Consultation', className: 'bg-warning/15 text-warning' },
  discharged: { label: 'Discharged', className: 'bg-muted text-muted-foreground' },
  follow_up: { label: 'Follow-up', className: 'bg-warning/15 text-warning' },
  inactive: { label: 'Inactive', className: 'bg-destructive/15 text-destructive' },
}

const priorityConfig: Record<string, { label: string; className: string; icon: any }> = {
  low: { label: 'Low', className: 'text-muted-foreground', icon: CheckCircle },
  medium: { label: 'Medium', className: 'text-info', icon: Activity },
  high: { label: 'High', className: 'text-warning', icon: AlertCircle },
  critical: { label: 'Critical', className: 'text-destructive', icon: AlertCircle },
}

export default function PatientManagement() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('all-patients')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [inquirySearch, setInquirySearch] = useState('')
  const [admissionSearch, setAdmissionSearch] = useState('')
  const [selectedPatient, setSelectedPatient] = useState('')
  const [selectedDoctor, setSelectedDoctor] = useState('')
  const [selectedPriority, setSelectedPriority] = useState('')

  // Add Patient Dialog
  const [showAddPatient, setShowAddPatient] = useState(false)
  const [newPatient, setNewPatient] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    dateOfBirth: '', gender: '' as string,
    address: '', city: '', state: '', country: '', postalCode: '',
    source: 'direct', notes: '',
  })
  const createPatientMutation = useCreatePatient()

  const handleCreatePatient = async () => {
    if (!newPatient.firstName || !newPatient.lastName || !newPatient.email) {
      toast.error('Please fill in required fields (First Name, Last Name, Email)')
      return
    }
    try {
      await createPatientMutation.mutateAsync(newPatient as any)
      setShowAddPatient(false)
      setNewPatient({ firstName: '', lastName: '', email: '', phone: '', dateOfBirth: '', gender: '', address: '', city: '', state: '', country: '', postalCode: '', source: 'direct', notes: '' })
    } catch (err) {
      // Error handled by hook
    }
  }

  const updateField = (field: string, value: string) => {
    setNewPatient(prev => ({ ...prev, [field]: value }))
  }

  // Dynamic data from API
  const { data: allPatientsData, isLoading: loadingAll } = usePatients({
    search: searchQuery || undefined,
    status: statusFilter !== 'all' ? statusFilter : undefined,
    limit: 50,
  })
  const { data: inquiryData, isLoading: loadingInquiries } = usePatients({
    stage: 'inquiry',
    search: inquirySearch || undefined,
  })
  const { data: admissionData, isLoading: loadingAdmissions } = usePatients({
    status: 'active',
    search: admissionSearch || undefined,
  })
  const { data: doctorsData } = useDoctors()

  // Safely extract arrays
  const extract = (d: any) => { const v = d?.data; return Array.isArray(v) ? v : Array.isArray(v?.data) ? v.data : [] }
  const allPatients = extract(allPatientsData)
  const inquiries = extract(inquiryData)
  const admissions = extract(admissionData)
  const doctors = extract(doctorsData)

  const totalAll = allPatientsData?.meta?.total || allPatients.length
  const totalInquiries = inquiryData?.meta?.total || inquiries.length
  const totalAdmissions = admissionData?.meta?.total || admissions.length

  const stats = [
    { title: 'Total Patients', value: totalAll, icon: Users, color: 'text-blue-500', bgColor: 'bg-blue-500/10' },
    { title: 'New Inquiries', value: totalInquiries, icon: UserPlus, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
    { title: 'Active Admissions', value: totalAdmissions, icon: Activity, color: 'text-purple-500', bgColor: 'bg-purple-500/10' },
    { title: 'Doctors', value: doctors.length, icon: Stethoscope, color: 'text-orange-500', bgColor: 'bg-orange-500/10' },
  ]

  const LoadingSpinner = () => (
    <div className="flex items-center justify-center py-12">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  )

  const EmptyState = ({ message }: { message: string }) => (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Users className="h-12 w-12 text-muted-foreground mb-3" />
      <p className="text-muted-foreground">{message}</p>
    </div>
  )

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
            Patient Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage all patients from inquiry to discharge and follow-up
          </p>
        </div>
        <Button className="gap-2" onClick={() => setShowAddPatient(true)}>
          <Plus className="h-4 w-4" />
          Add New Patient
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <div className={cn('p-3 rounded-xl', stat.bgColor)}>
                  <stat.icon className={cn('h-6 w-6', stat.color)} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* TABBED SECTIONS */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="h-auto p-1 bg-muted/50 rounded-xl flex-wrap">
          <TabsTrigger value="all-patients" className="gap-2 data-[state=active]:bg-card rounded-lg px-4 py-2.5">
            <Users className="h-4 w-4" />
            All Patients
            <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] px-1.5 text-[10px]">{totalAll}</Badge>
          </TabsTrigger>
          <TabsTrigger value="inquiries" className="gap-2 data-[state=active]:bg-card rounded-lg px-4 py-2.5">
            <Inbox className="h-4 w-4" />
            New Inquiries
            {totalInquiries > 0 && (
              <Badge className="ml-1 h-5 min-w-[20px] px-1.5 text-[10px] bg-primary">{totalInquiries}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="admissions" className="gap-2 data-[state=active]:bg-card rounded-lg px-4 py-2.5">
            <Bed className="h-4 w-4" />
            Active Admissions
            <Badge variant="secondary" className="ml-1 h-5 min-w-[20px] px-1.5 text-[10px]">{totalAdmissions}</Badge>
          </TabsTrigger>
          <TabsTrigger value="journey" className="gap-2 data-[state=active]:bg-card rounded-lg px-4 py-2.5">
            <GitBranch className="h-4 w-4" />
            Patient Journey
          </TabsTrigger>
          <TabsTrigger value="assign" className="gap-2 data-[state=active]:bg-card rounded-lg px-4 py-2.5">
            <UserCircle className="h-4 w-4" />
            Assign Doctor
          </TabsTrigger>
        </TabsList>

        {/* ═══════════════ TAB: ALL PATIENTS ═══════════════ */}
        <TabsContent value="all-patients" className="mt-0">
          <Card className="border-border/50 bg-card/30 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-blue-500/10">
                    <Users className="h-5 w-5 text-blue-500" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">All Patients</CardTitle>
                    <CardDescription>Complete list of all patients with filtering options</CardDescription>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm"><Filter className="h-4 w-4 mr-2" />Filter</Button>
                  <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-2" />Export</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-4 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input placeholder="Search patients by name, ID, or procedure..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full md:w-[180px]"><SelectValue placeholder="All Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="inquiry">Inquiry</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="admitted">Admitted</SelectItem>
                    <SelectItem value="discharged">Discharged</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {loadingAll ? <LoadingSpinner /> : allPatients.length === 0 ? <EmptyState message="No patients found" /> : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Patient ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Age/Gender</TableHead>
                        <TableHead>Country</TableHead>
                        <TableHead>Procedure</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Doctor</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {allPatients.map((p: any) => (
                        <TableRow key={p.id} className="cursor-pointer hover:bg-muted/30" onClick={() => navigate(`/patients/${p.id}`)}>
                          <TableCell className="font-mono text-sm">{p.patientNumber || p.id?.slice(0, 8)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="bg-primary/10 text-primary text-xs">{getInitials(`${p.firstName || ''} ${p.lastName || ''}`)}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{p.firstName} {p.lastName}</p>
                                <p className="text-xs text-muted-foreground">{p.phone || p.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{p.age || '-'} / {p.gender || '-'}</TableCell>
                          <TableCell><span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{p.nationality || p.country || '-'}</span></TableCell>
                          <TableCell>{p.procedure || p.currentStage || '-'}</TableCell>
                          <TableCell>
                            <Badge className={cn('text-xs', statusConfig[p.currentStage || p.status]?.className || 'bg-muted')}>
                              {statusConfig[p.currentStage || p.status]?.label || p.currentStage || p.status || '-'}
                            </Badge>
                          </TableCell>
                          <TableCell>{p.assignedDoctorName || '-'}</TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/patients/${p.id}`)}><Eye className="h-4 w-4" /></Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/patients/${p.id}`)}><Edit className="h-4 w-4" /></Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"><Trash2 className="h-4 w-4" /></Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══════════════ TAB: NEW INQUIRIES ═══════════════ */}
        <TabsContent value="inquiries" className="mt-0">
          <Card className="border-border/50 bg-card/30 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/10">
                    <UserPlus className="h-5 w-5 text-emerald-500" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">New Inquiries</CardTitle>
                    <CardDescription>Incoming treatment requests awaiting review</CardDescription>
                  </div>
                </div>
                {totalInquiries > 0 && <Badge className="bg-primary">{totalInquiries} Pending</Badge>}
              </div>
            </CardHeader>
            <CardContent>
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Search inquiries..." value={inquirySearch} onChange={(e) => setInquirySearch(e.target.value)} className="pl-10" />
              </div>

              {loadingInquiries ? <LoadingSpinner /> : inquiries.length === 0 ? <EmptyState message="No new inquiries" /> : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Inquiry ID</TableHead>
                        <TableHead>Patient Name</TableHead>
                        <TableHead>Age/Country</TableHead>
                        <TableHead>Procedure</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Received</TableHead>
                        <TableHead>Source</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {inquiries.map((inq: any) => {
                        const pConfig = priorityConfig[inq.priority] || priorityConfig.medium
                        const PriorityIcon = pConfig.icon
                        return (
                          <TableRow key={inq.id}>
                            <TableCell className="font-mono text-sm">{inq.patientNumber || inq.id?.slice(0, 8)}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar className="h-8 w-8">
                                  <AvatarFallback className="bg-emerald-500/10 text-emerald-500 text-xs">{getInitials(`${inq.firstName || ''} ${inq.lastName || ''}`)}</AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium">{inq.firstName} {inq.lastName}</p>
                                  <p className="text-xs text-muted-foreground">{inq.email}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>{inq.age || '-'} / {inq.nationality || inq.country || '-'}</TableCell>
                            <TableCell>{inq.procedure || '-'}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className={cn('gap-1', pConfig.className)}>
                                <PriorityIcon className="h-3 w-3" />
                                {pConfig.label}
                              </Badge>
                            </TableCell>
                            <TableCell>{inq.createdAt ? getRelativeTime(inq.createdAt) : '-'}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="gap-1 text-xs">
                                <Globe className="h-3 w-3" />
                                {inq.source || 'Online'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button size="sm" variant="outline" onClick={() => navigate(`/patients/${inq.id}`)}><Eye className="h-3.5 w-3.5 mr-1" />View</Button>
                                <Button size="sm" onClick={() => navigate(`/treatments/create?patientId=${inq.id}`)}>
                                  <Stethoscope className="h-3.5 w-3.5 mr-1" />Create Proposal
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══════════════ TAB: ACTIVE ADMISSIONS ═══════════════ */}
        <TabsContent value="admissions" className="mt-0">
          <Card className="border-border/50 bg-card/30 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-purple-500/10">
                    <Bed className="h-5 w-5 text-purple-500" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Active Admissions</CardTitle>
                    <CardDescription>Currently admitted patients in treatment</CardDescription>
                  </div>
                </div>
                <Button><Bed className="h-4 w-4 mr-2" />New Admission</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Search admissions..." value={admissionSearch} onChange={(e) => setAdmissionSearch(e.target.value)} className="pl-10" />
              </div>

              {loadingAdmissions ? <LoadingSpinner /> : admissions.length === 0 ? <EmptyState message="No active admissions" /> : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Admission ID</TableHead>
                        <TableHead>Patient Name</TableHead>
                        <TableHead>Procedure</TableHead>
                        <TableHead>Doctor</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Admitted</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {admissions.map((adm: any) => (
                        <TableRow key={adm.id}>
                          <TableCell className="font-mono text-sm">{adm.patientNumber || adm.id?.slice(0, 8)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="bg-purple-500/10 text-purple-500 text-xs">{getInitials(`${adm.firstName || ''} ${adm.lastName || ''}`)}</AvatarFallback>
                              </Avatar>
                              <p className="font-medium">{adm.firstName} {adm.lastName}</p>
                            </div>
                          </TableCell>
                          <TableCell>{adm.procedure || '-'}</TableCell>
                          <TableCell>{adm.assignedDoctorName || '-'}</TableCell>
                          <TableCell>
                            <Badge className={cn('text-xs', statusConfig[adm.currentStage || adm.status]?.className || 'bg-success/15 text-success')}>
                              {statusConfig[adm.currentStage || adm.status]?.label || 'Active'}
                            </Badge>
                          </TableCell>
                          <TableCell>{adm.createdAt ? formatDate(adm.createdAt) : '-'}</TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => navigate(`/patients/${adm.id}`)}><Eye className="h-4 w-4 mr-2" />View Patient</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => navigate(`/patients/${adm.id}/journey`)}><GitBranch className="h-4 w-4 mr-2" />View Journey</DropdownMenuItem>
                                <DropdownMenuItem><MessageSquare className="h-4 w-4 mr-2" />Send Message</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══════════════ TAB: PATIENT JOURNEY ═══════════════ */}
        <TabsContent value="journey" className="mt-0">
          <Card className="border-border/50 bg-card/30 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-orange-500/10">
                  <GitBranch className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <CardTitle>Patient Journey Tracking</CardTitle>
                  <CardDescription>Track patient progress through treatment stages</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Select a patient to view journey */}
              <div className="mb-6">
                <Select onValueChange={(val) => navigate(`/patients/${val}/journey`)}>
                  <SelectTrigger><SelectValue placeholder="Select a patient to view journey..." /></SelectTrigger>
                  <SelectContent>
                    {allPatients.map((p: any) => (
                      <SelectItem key={p.id} value={p.id}>{p.firstName} {p.lastName} - {p.currentStage || 'inquiry'}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Journey stages overview */}
              <div className="space-y-4">
                {[
                  { stage: 'Inquiry Received', icon: Inbox, description: 'Patient submits treatment request' },
                  { stage: 'Proposal Sent', icon: Stethoscope, description: 'Hospital creates and sends treatment proposal' },
                  { stage: 'Proposal Accepted', icon: CheckCircle, description: 'Patient reviews and accepts the proposal' },
                  { stage: 'Treatment Started', icon: Activity, description: 'Treatment begins at the hospital' },
                  { stage: 'Recovery', icon: TrendingUp, description: 'Patient in post-treatment recovery' },
                  { stage: 'Discharge', icon: ArrowRight, description: 'Patient discharged from hospital' },
                  { stage: 'Follow-up', icon: Calendar, description: 'Post-discharge follow-up appointments' },
                ].map((s, index) => (
                  <div key={index} className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/30 transition-colors">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <s.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{s.stage}</p>
                      <p className="text-sm text-muted-foreground">{s.description}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">{index + 1}/7</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══════════════ TAB: ASSIGN DOCTOR ═══════════════ */}
        <TabsContent value="assign" className="mt-0">
          <Card className="border-border/50 bg-card/30 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-500/10">
                  <UserCircle className="h-5 w-5 text-indigo-500" />
                </div>
                <div>
                  <CardTitle>Assign Doctor to Patient</CardTitle>
                  <CardDescription>Allocate specialists to patient cases</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 max-w-lg">
              <div className="space-y-2">
                <label className="text-sm font-medium">Select Patient</label>
                <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                  <SelectTrigger><SelectValue placeholder="Choose patient..." /></SelectTrigger>
                  <SelectContent>
                    {allPatients.map((p: any) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.firstName} {p.lastName} {p.procedure ? `- ${p.procedure}` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Select Doctor</label>
                <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
                  <SelectTrigger><SelectValue placeholder="Choose doctor..." /></SelectTrigger>
                  <SelectContent>
                    {doctors.length > 0 ? doctors.map((d: any) => (
                      <SelectItem key={d.id} value={d.id}>
                        Dr. {d.firstName} {d.lastName} {d.specialty ? `- ${d.specialty}` : ''}
                      </SelectItem>
                    )) : (
                      <>
                        <SelectItem value="dr-1">Dr. Smith - Cardiology</SelectItem>
                        <SelectItem value="dr-2">Dr. Patel - Orthopedics</SelectItem>
                        <SelectItem value="dr-3">Dr. Kumar - Oncology</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Priority Level</label>
                <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                  <SelectTrigger><SelectValue placeholder="Select priority..." /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High Priority</SelectItem>
                    <SelectItem value="medium">Medium Priority</SelectItem>
                    <SelectItem value="low">Low Priority</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button className="w-full gap-2" disabled={!selectedPatient || !selectedDoctor}>
                <UserCircle className="h-4 w-4" />
                Assign Doctor
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ═══════════════ ADD PATIENT DIALOG ═══════════════ */}
      <Dialog open={showAddPatient} onOpenChange={setShowAddPatient}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" />
              Add New Patient
            </DialogTitle>
            <DialogDescription>Register a new patient in the system</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Personal Info */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>First Name *</Label>
                <Input placeholder="First name" value={newPatient.firstName} onChange={(e) => updateField('firstName', e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Last Name *</Label>
                <Input placeholder="Last name" value={newPatient.lastName} onChange={(e) => updateField('lastName', e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Email *</Label>
                <Input type="email" placeholder="patient@example.com" value={newPatient.email} onChange={(e) => updateField('email', e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input placeholder="+1-555-0000" value={newPatient.phone} onChange={(e) => updateField('phone', e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Date of Birth</Label>
                <Input type="date" value={newPatient.dateOfBirth} onChange={(e) => updateField('dateOfBirth', e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Gender</Label>
                <Select value={newPatient.gender} onValueChange={(v) => updateField('gender', v)}>
                  <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Address */}
            <div className="space-y-1.5">
              <Label>Address</Label>
              <Input placeholder="Street address" value={newPatient.address} onChange={(e) => updateField('address', e.target.value)} />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label>City</Label>
                <Input placeholder="City" value={newPatient.city} onChange={(e) => updateField('city', e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Country</Label>
                <Input placeholder="Country" value={newPatient.country} onChange={(e) => updateField('country', e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Postal Code</Label>
                <Input placeholder="Postal code" value={newPatient.postalCode} onChange={(e) => updateField('postalCode', e.target.value)} />
              </div>
            </div>

            {/* Source */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Source</Label>
                <Select value={newPatient.source} onValueChange={(v) => updateField('source', v)}>
                  <SelectTrigger><SelectValue placeholder="How they found us" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="direct">Direct</SelectItem>
                    <SelectItem value="website">Website</SelectItem>
                    <SelectItem value="online">Online Portal</SelectItem>
                    <SelectItem value="referral">Referral</SelectItem>
                    <SelectItem value="partner">Partner</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <Label>Notes</Label>
              <Input placeholder="Any additional notes..." value={newPatient.notes} onChange={(e) => updateField('notes', e.target.value)} />
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowAddPatient(false)}>Cancel</Button>
            <Button onClick={handleCreatePatient} disabled={createPatientMutation.isPending} className="gap-2">
              {createPatientMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {createPatientMutation.isPending ? 'Creating...' : 'Add Patient'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
