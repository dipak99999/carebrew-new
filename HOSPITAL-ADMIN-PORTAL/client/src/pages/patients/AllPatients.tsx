import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Filter,
  Download,
  Plus,
  MoreHorizontal,
  Eye,
  UserCog,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn, formatDate, getInitials } from '@/lib/utils'

// Mock patients data
const mockPatients = [
  {
    id: 'PAT-001',
    name: 'John Smith',
    email: 'john.smith@email.com',
    phone: '+1 555-123-4567',
    nationality: 'USA',
    status: 'active',
    assignedDoctor: 'Dr. Sarah Chen',
    procedure: 'Cardiac Surgery',
    createdAt: '2024-01-15',
  },
  {
    id: 'PAT-002',
    name: 'Maria Garcia',
    email: 'maria.g@email.com',
    phone: '+34 612-345-678',
    nationality: 'Spain',
    status: 'inquiry',
    assignedDoctor: null,
    procedure: 'Orthopedic Consultation',
    createdAt: '2024-01-18',
  },
  {
    id: 'PAT-003',
    name: 'Ahmed Hassan',
    email: 'ahmed.h@email.com',
    phone: '+971 50-123-4567',
    nationality: 'UAE',
    status: 'admitted',
    assignedDoctor: 'Dr. Michael Patel',
    procedure: 'Knee Replacement',
    createdAt: '2024-01-10',
  },
  {
    id: 'PAT-004',
    name: 'Sophie Mueller',
    email: 'sophie.m@email.com',
    phone: '+49 170-123-4567',
    nationality: 'Germany',
    status: 'discharged',
    assignedDoctor: 'Dr. Emily Watson',
    procedure: 'Hip Replacement',
    createdAt: '2024-01-05',
  },
  {
    id: 'PAT-005',
    name: 'Raj Patel',
    email: 'raj.p@email.com',
    phone: '+91 98765-43210',
    nationality: 'India',
    status: 'follow_up',
    assignedDoctor: 'Dr. Sarah Chen',
    procedure: 'Cardiac Stenting',
    createdAt: '2024-01-08',
  },
]

const statusConfig = {
  inquiry: { label: 'Inquiry', className: 'bg-info/15 text-info' },
  active: { label: 'Active', className: 'bg-success/15 text-success' },
  admitted: { label: 'Admitted', className: 'bg-primary/15 text-primary' },
  discharged: { label: 'Discharged', className: 'bg-muted text-muted-foreground' },
  follow_up: { label: 'Follow-up', className: 'bg-warning/15 text-warning' },
}

export default function AllPatients() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredPatients = mockPatients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || patient.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">All Patients</h1>
          <p className="text-muted-foreground">Manage and view all patient records</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => navigate('/patients/inquiries')}>
            <Plus className="h-4 w-4 mr-2" />
            Add Patient
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="inquiry">Inquiry</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="admitted">Admitted</SelectItem>
                <SelectItem value="discharged">Discharged</SelectItem>
                <SelectItem value="follow_up">Follow-up</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Patients Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Procedure</TableHead>
                <TableHead>Assigned Doctor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPatients.map((patient) => (
                <TableRow key={patient.id} className="cursor-pointer hover:bg-muted/50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className="text-xs">
                          {getInitials(patient.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{patient.name}</p>
                        <p className="text-xs text-muted-foreground">{patient.id}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p>{patient.email}</p>
                      <p className="text-muted-foreground">{patient.phone}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{patient.procedure}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">
                      {patient.assignedDoctor || (
                        <span className="text-muted-foreground">Not assigned</span>
                      )}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn('font-medium', statusConfig[patient.status as keyof typeof statusConfig].className)}>
                      {statusConfig[patient.status as keyof typeof statusConfig].label}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">
                      {formatDate(patient.createdAt)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => navigate(`/patients/${patient.id}`)}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate(`/patients/${patient.id}/journey`)}>
                          <UserCog className="h-4 w-4 mr-2" />
                          View Journey
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Send Message
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredPatients.length} of {mockPatients.length} patients
        </p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" className="bg-primary text-primary-foreground">
            1
          </Button>
          <Button variant="outline" size="sm">
            2
          </Button>
          <Button variant="outline" size="sm">
            3
          </Button>
          <Button variant="outline" size="sm">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
