import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Users,
  UserPlus,
  Activity,
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  Edit,
  Trash2,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Clock,
  TrendingUp,
  UserCircle,
  Stethoscope,
  ArrowRight,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Mock data - All Patients
const allPatientsData = [
  {
    id: 'P001',
    name: 'Sarah Johnson',
    age: 45,
    gender: 'Female',
    country: 'USA',
    procedure: 'Cardiac Surgery',
    status: 'Active',
    doctor: 'Dr. Smith',
    joinDate: '2024-01-15',
    contact: '+1-555-0123',
  },
  {
    id: 'P002',
    name: 'Ahmed Hassan',
    age: 52,
    gender: 'Male',
    country: 'UAE',
    procedure: 'Orthopedic',
    status: 'Inquiry',
    doctor: 'Dr. Patel',
    joinDate: '2024-02-20',
    contact: '+971-555-0456',
  },
  {
    id: 'P003',
    name: 'Maria Garcia',
    age: 38,
    gender: 'Female',
    country: 'Spain',
    procedure: 'Oncology',
    status: 'Discharged',
    doctor: 'Dr. Kumar',
    joinDate: '2024-01-10',
    contact: '+34-555-0789',
  },
]

// Mock data - New Inquiries
const newInquiriesData = [
  {
    id: 'INQ001',
    name: 'John Smith',
    age: 55,
    country: 'UK',
    procedure: 'Neurosurgery',
    urgency: 'High',
    receivedDate: '2024-03-25',
    source: 'Website',
    email: 'john@example.com',
  },
  {
    id: 'INQ002',
    name: 'Li Wei',
    age: 42,
    country: 'China',
    procedure: 'Cardiology',
    urgency: 'Medium',
    receivedDate: '2024-03-26',
    source: 'Referral',
    email: 'liwei@example.com',
  },
]

// Mock data - Active Admissions
const activeAdmissionsData = [
  {
    id: 'ADM001',
    patientName: 'Sarah Johnson',
    room: '305-A',
    admissionDate: '2024-03-20',
    procedure: 'Cardiac Surgery',
    doctor: 'Dr. Smith',
    status: 'In Treatment',
    daysAdmitted: 8,
  },
  {
    id: 'ADM002',
    patientName: 'Ahmed Hassan',
    room: '412-B',
    admissionDate: '2024-03-22',
    procedure: 'Orthopedic',
    doctor: 'Dr. Patel',
    status: 'Post-Op',
    daysAdmitted: 6,
  },
]

export default function PatientManagement() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const stats = [
    {
      title: 'Total Patients',
      value: '3',
      change: '+12%',
      trend: 'up',
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'New Inquiries',
      value: '2',
      change: '+5',
      trend: 'up',
      icon: UserPlus,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
    },
    {
      title: 'Active Admissions',
      value: '2',
      change: '+3',
      trend: 'up',
      icon: Activity,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: 'Avg. Stay',
      value: '7 days',
      change: '-2 days',
      trend: 'down',
      icon: Clock,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
    },
  ]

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
        <Button className="gap-2">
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
                  <div className="flex items-center gap-1">
                    <TrendingUp
                      className={cn(
                        'h-4 w-4',
                        stat.trend === 'up' ? 'text-emerald-500' : 'text-red-500'
                      )}
                    />
                    <span
                      className={cn(
                        'text-sm font-medium',
                        stat.trend === 'up' ? 'text-emerald-500' : 'text-red-500'
                      )}
                    >
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div className={cn('p-3 rounded-xl', stat.bgColor)}>
                  <stat.icon className={cn('h-6 w-6', stat.color)} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ALL PATIENTS SECTION */}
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
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filter */}
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search patients by name, ID, or procedure..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inquiry">Inquiry</SelectItem>
                <SelectItem value="discharged">Discharged</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Patients Table */}
          <div className="rounded-lg border border-border/50 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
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
                {allPatientsData.map((patient) => (
                  <TableRow key={patient.id} className="hover:bg-muted/30">
                    <TableCell className="font-medium">{patient.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <UserCircle className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{patient.name}</p>
                          <p className="text-xs text-muted-foreground">{patient.contact}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {patient.age} / {patient.gender}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        <span>{patient.country}</span>
                      </div>
                    </TableCell>
                    <TableCell>{patient.procedure}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          patient.status === 'Active'
                            ? 'default'
                            : patient.status === 'Inquiry'
                            ? 'secondary'
                            : 'outline'
                        }
                      >
                        {patient.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{patient.doctor}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* NEW INQUIRIES SECTION */}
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
            <Badge variant="destructive" className="h-6">
              {newInquiriesData.length} Pending
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border/50 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Inquiry ID</TableHead>
                  <TableHead>Patient Name</TableHead>
                  <TableHead>Age/Country</TableHead>
                  <TableHead>Procedure</TableHead>
                  <TableHead>Urgency</TableHead>
                  <TableHead>Received</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {newInquiriesData.map((inquiry) => (
                  <TableRow key={inquiry.id} className="hover:bg-muted/30">
                    <TableCell className="font-medium">{inquiry.id}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{inquiry.name}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {inquiry.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      {inquiry.age} / {inquiry.country}
                    </TableCell>
                    <TableCell>{inquiry.procedure}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          inquiry.urgency === 'High'
                            ? 'destructive'
                            : inquiry.urgency === 'Medium'
                            ? 'default'
                            : 'secondary'
                        }
                      >
                        {inquiry.urgency}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Calendar className="h-3 w-3 text-muted-foreground" />
                        {inquiry.receivedDate}
                      </div>
                    </TableCell>
                    <TableCell>{inquiry.source}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="default">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Accept
                        </Button>
                        <Button size="sm" variant="outline">
                          <FileText className="h-4 w-4 mr-1" />
                          Review
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* ACTIVE ADMISSIONS SECTION */}
      <Card className="border-border/50 bg-card/30 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/10">
                <Activity className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <CardTitle className="text-xl">Active Admissions</CardTitle>
                <CardDescription>Currently admitted patients in treatment</CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border/50 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Admission ID</TableHead>
                  <TableHead>Patient Name</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Admission Date</TableHead>
                  <TableHead>Procedure</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Days</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeAdmissionsData.map((admission) => (
                  <TableRow key={admission.id} className="hover:bg-muted/30">
                    <TableCell className="font-medium">{admission.id}</TableCell>
                    <TableCell className="font-medium">{admission.patientName}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{admission.room}</Badge>
                    </TableCell>
                    <TableCell>{admission.admissionDate}</TableCell>
                    <TableCell>{admission.procedure}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Stethoscope className="h-3 w-3 text-muted-foreground" />
                        <span>{admission.doctor}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="default">{admission.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{admission.daysAdmitted} days</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <FileText className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* PATIENT JOURNEY & ASSIGN DOCTOR SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Patient Journey */}
        <Card className="border-border/50 bg-card/30 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-orange-500/10">
                <ArrowRight className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <CardTitle>Patient Journey Tracking</CardTitle>
                <CardDescription>Track patient progress through treatment stages</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { stage: 'Inquiry Received', status: 'completed', date: '2024-03-20' },
                { stage: 'Proposal Sent', status: 'completed', date: '2024-03-21' },
                { stage: 'Proposal Accepted', status: 'completed', date: '2024-03-22' },
                { stage: 'Treatment Started', status: 'current', date: '2024-03-25' },
                { stage: 'Recovery', status: 'pending', date: '-' },
                { stage: 'Discharge', status: 'pending', date: '-' },
                { stage: 'Follow-up', status: 'pending', date: '-' },
              ].map((stage, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div
                    className={cn(
                      'h-8 w-8 rounded-full flex items-center justify-center',
                      stage.status === 'completed'
                        ? 'bg-emerald-500/20 text-emerald-500'
                        : stage.status === 'current'
                        ? 'bg-blue-500/20 text-blue-500'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {stage.status === 'completed' ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : stage.status === 'current' ? (
                      <Activity className="h-4 w-4" />
                    ) : (
                      <AlertCircle className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{stage.stage}</p>
                    <p className="text-xs text-muted-foreground">{stage.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Assign Doctor */}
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
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Patient</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Choose patient..." />
                </SelectTrigger>
                <SelectContent>
                  {allPatientsData.map((patient) => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.name} - {patient.procedure}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Select Doctor</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Choose doctor..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dr-smith">Dr. Smith - Cardiology</SelectItem>
                  <SelectItem value="dr-patel">Dr. Patel - Orthopedics</SelectItem>
                  <SelectItem value="dr-kumar">Dr. Kumar - Oncology</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Priority Level</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select priority..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High Priority</SelectItem>
                  <SelectItem value="medium">Medium Priority</SelectItem>
                  <SelectItem value="low">Low Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button className="w-full gap-2">
              <UserCircle className="h-4 w-4" />
              Assign Doctor
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
