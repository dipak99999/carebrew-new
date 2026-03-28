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
  ShieldCheck,
  BarChart3,
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  Edit,
  Trash2,
  Mail,
  Phone,
  Award,
  Calendar,
  Clock,
  TrendingUp,
  Stethoscope,
  CheckCircle,
  XCircle,
  AlertCircle,
  Star,
  Upload,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Link } from 'react-router-dom'

// Mock data - All Doctors
const allDoctorsData = [
  {
    id: 'DOC001',
    name: 'Dr. John Smith',
    specialty: 'Cardiology',
    qualifications: 'MD, FACC',
    experience: 15,
    status: 'Active',
    verified: true,
    rating: 4.8,
    patients: 145,
    email: 'john.smith@hospital.com',
    phone: '+1-555-0123',
    joinDate: '2020-01-15',
  },
  {
    id: 'DOC002',
    name: 'Dr. Sarah Patel',
    specialty: 'Orthopedics',
    qualifications: 'MD, MS Ortho',
    experience: 12,
    status: 'Active',
    verified: true,
    rating: 4.9,
    patients: 128,
    email: 'sarah.patel@hospital.com',
    phone: '+1-555-0456',
    joinDate: '2019-06-20',
  },
  {
    id: 'DOC003',
    name: 'Dr. Rajesh Kumar',
    specialty: 'Oncology',
    qualifications: 'MD, DM Medical Oncology',
    experience: 10,
    status: 'Pending Verification',
    verified: false,
    rating: 4.7,
    patients: 98,
    email: 'rajesh.kumar@hospital.com',
    phone: '+1-555-0789',
    joinDate: '2024-03-01',
  },
]

// Mock data - Credential Verification
const credentialVerificationData = [
  {
    id: 'CRED001',
    doctorName: 'Dr. Rajesh Kumar',
    documentType: 'Medical License',
    submittedDate: '2024-03-10',
    status: 'Under Review',
    expiryDate: '2026-12-31',
  },
  {
    id: 'CRED002',
    doctorName: 'Dr. John Smith',
    documentType: 'Board Certification',
    submittedDate: '2024-02-15',
    status: 'Verified',
    expiryDate: '2025-12-31',
  },
]

// Mock data - Performance Metrics
const performanceData = [
  {
    doctorName: 'Dr. John Smith',
    specialty: 'Cardiology',
    totalPatients: 145,
    monthlyPatients: 18,
    rating: 4.8,
    successRate: 96,
    avgTreatmentTime: 45,
  },
  {
    doctorName: 'Dr. Sarah Patel',
    specialty: 'Orthopedics',
    totalPatients: 128,
    monthlyPatients: 15,
    rating: 4.9,
    successRate: 98,
    avgTreatmentTime: 60,
  },
]

export default function DoctorDirectory() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const stats = [
    {
      title: 'Total Doctors',
      value: '3',
      change: '+1',
      trend: 'up',
      icon: Users,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
    },
    {
      title: 'Active Doctors',
      value: '2',
      change: '0',
      trend: 'up',
      icon: Stethoscope,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Verified',
      value: '2',
      change: '+1',
      trend: 'up',
      icon: ShieldCheck,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: 'Pending Verification',
      value: '1',
      change: '+1',
      trend: 'up',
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
            Doctor Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage affiliated doctors, credentials, and performance
          </p>
        </div>
        <Button className="gap-2" asChild>
          <Link to="/hospital/doctors/add">
            <Plus className="h-4 w-4" />
            Add New Doctor
          </Link>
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

      {/* DOCTOR DIRECTORY SECTION */}
      <Card className="border-border/50 bg-card/30 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/10">
                <Users className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <CardTitle className="text-xl">Doctor Directory</CardTitle>
                <CardDescription>All affiliated doctors with complete profiles</CardDescription>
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
                placeholder="Search doctors by name, specialty, or ID..."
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
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Doctors Table */}
          <div className="rounded-lg border border-border/50 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Doctor ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Specialty</TableHead>
                  <TableHead>Experience</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Patients</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allDoctorsData.map((doctor) => (
                  <TableRow key={doctor.id} className="hover:bg-muted/30">
                    <TableCell className="font-medium">{doctor.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Stethoscope className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{doctor.name}</p>
                          <p className="text-xs text-muted-foreground">{doctor.qualifications}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{doctor.specialty}</TableCell>
                    <TableCell>{doctor.experience} years</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                        <span className="font-medium">{doctor.rating}</span>
                      </div>
                    </TableCell>
                    <TableCell>{doctor.patients}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            doctor.status === 'Active'
                              ? 'default'
                              : doctor.status === 'Pending Verification'
                              ? 'secondary'
                              : 'outline'
                          }
                        >
                          {doctor.status}
                        </Badge>
                        {doctor.verified && (
                          <CheckCircle className="h-4 w-4 text-emerald-500" />
                        )}
                      </div>
                    </TableCell>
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

      {/* CREDENTIAL VERIFICATION SECTION */}
      <Card className="border-border/50 bg-card/30 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/10">
                <ShieldCheck className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <CardTitle className="text-xl">Credential Verification</CardTitle>
                <CardDescription>Submit and track credential verification status</CardDescription>
              </div>
            </div>
            <Button variant="outline" size="sm">
              <Upload className="h-4 w-4 mr-2" />
              Upload Document
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border/50 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Credential ID</TableHead>
                  <TableHead>Doctor Name</TableHead>
                  <TableHead>Document Type</TableHead>
                  <TableHead>Submitted Date</TableHead>
                  <TableHead>Expiry Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {credentialVerificationData.map((cred) => (
                  <TableRow key={cred.id} className="hover:bg-muted/30">
                    <TableCell className="font-medium">{cred.id}</TableCell>
                    <TableCell className="font-medium">{cred.doctorName}</TableCell>
                    <TableCell>{cred.documentType}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-muted-foreground" />
                        {cred.submittedDate}
                      </div>
                    </TableCell>
                    <TableCell>{cred.expiryDate}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          cred.status === 'Verified'
                            ? 'default'
                            : cred.status === 'Under Review'
                            ? 'secondary'
                            : 'destructive'
                        }
                      >
                        {cred.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        {cred.status === 'Under Review' && (
                          <Button size="sm" variant="default">
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Verify
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* PERFORMANCE METRICS SECTION */}
      <Card className="border-border/50 bg-card/30 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10">
              <BarChart3 className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <CardTitle className="text-xl">Performance Metrics</CardTitle>
              <CardDescription>Doctor-wise patient volume, ratings, and success rates</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border/50 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Doctor Name</TableHead>
                  <TableHead>Specialty</TableHead>
                  <TableHead>Total Patients</TableHead>
                  <TableHead>Monthly Patients</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Success Rate</TableHead>
                  <TableHead>Avg Treatment Time</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {performanceData.map((perf, index) => (
                  <TableRow key={index} className="hover:bg-muted/30">
                    <TableCell className="font-medium">{perf.doctorName}</TableCell>
                    <TableCell>{perf.specialty}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{perf.totalPatients}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{perf.monthlyPatients}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                        <span className="font-medium">{perf.rating}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-muted rounded-full h-2">
                          <div
                            className="bg-emerald-500 h-2 rounded-full"
                            style={{ width: `${perf.successRate}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">{perf.successRate}%</span>
                      </div>
                    </TableCell>
                    <TableCell>{perf.avgTreatmentTime} days</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                        <BarChart3 className="h-4 w-4 mr-1" />
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
