import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Filter,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Eye,
  Edit,
  UserPlus,
  Plus,
  Users,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

// Types
interface Patient {
  id: string
  name: string
  email: string
  phone: string
  country: string
  countryCode: string
  treatmentType: string
  status: PatientStatus
  coordinator: Coordinator | null
  lastUpdated: string
  avatar?: string
}

interface Coordinator {
  id: string
  name: string
  avatar?: string
}

type PatientStatus = 'inquiry' | 'documents_pending' | 'in_treatment' | 'completed' | 'cancelled'

// Country flags mapping (using emoji flags)
const countryFlags: Record<string, string> = {
  US: '\u{1F1FA}\u{1F1F8}',
  GB: '\u{1F1EC}\u{1F1E7}',
  AE: '\u{1F1E6}\u{1F1EA}',
  SA: '\u{1F1F8}\u{1F1E6}',
  IN: '\u{1F1EE}\u{1F1F3}',
  NG: '\u{1F1F3}\u{1F1EC}',
  KE: '\u{1F1F0}\u{1F1EA}',
  ZA: '\u{1F1FF}\u{1F1E6}',
  DE: '\u{1F1E9}\u{1F1EA}',
  FR: '\u{1F1EB}\u{1F1F7}',
  CA: '\u{1F1E8}\u{1F1E6}',
  AU: '\u{1F1E6}\u{1F1FA}',
}

// Mock data
const mockPatients: Patient[] = [
  {
    id: '1',
    name: 'Ahmed Al-Hassan',
    email: 'ahmed@example.com',
    phone: '+971 50 123 4567',
    country: 'United Arab Emirates',
    countryCode: 'AE',
    treatmentType: 'Cardiac Surgery',
    status: 'in_treatment',
    coordinator: { id: '1', name: 'Sarah Johnson' },
    lastUpdated: '2025-01-15',
  },
  {
    id: '2',
    name: 'Fatima Okonkwo',
    email: 'fatima@example.com',
    phone: '+234 801 234 5678',
    country: 'Nigeria',
    countryCode: 'NG',
    treatmentType: 'Oncology',
    status: 'documents_pending',
    coordinator: { id: '2', name: 'Michael Chen' },
    lastUpdated: '2025-01-14',
  },
  {
    id: '3',
    name: 'John Smith',
    email: 'john.smith@example.com',
    phone: '+1 555 123 4567',
    country: 'United States',
    countryCode: 'US',
    treatmentType: 'Orthopedics',
    status: 'inquiry',
    coordinator: null,
    lastUpdated: '2025-01-16',
  },
  {
    id: '4',
    name: 'Priya Sharma',
    email: 'priya@example.com',
    phone: '+91 98765 43210',
    country: 'India',
    countryCode: 'IN',
    treatmentType: 'Fertility Treatment',
    status: 'completed',
    coordinator: { id: '1', name: 'Sarah Johnson' },
    lastUpdated: '2025-01-10',
  },
  {
    id: '5',
    name: 'Mohammed Al-Saud',
    email: 'mohammed@example.com',
    phone: '+966 50 123 4567',
    country: 'Saudi Arabia',
    countryCode: 'SA',
    treatmentType: 'Neurology',
    status: 'in_treatment',
    coordinator: { id: '3', name: 'Emma Wilson' },
    lastUpdated: '2025-01-13',
  },
  {
    id: '6',
    name: 'Grace Muthoni',
    email: 'grace@example.com',
    phone: '+254 712 345 678',
    country: 'Kenya',
    countryCode: 'KE',
    treatmentType: 'Dental Surgery',
    status: 'documents_pending',
    coordinator: { id: '2', name: 'Michael Chen' },
    lastUpdated: '2025-01-12',
  },
  {
    id: '7',
    name: 'Hans Mueller',
    email: 'hans@example.com',
    phone: '+49 170 123 4567',
    country: 'Germany',
    countryCode: 'DE',
    treatmentType: 'Eye Surgery',
    status: 'cancelled',
    coordinator: null,
    lastUpdated: '2025-01-08',
  },
  {
    id: '8',
    name: 'Sophie Dubois',
    email: 'sophie@example.com',
    phone: '+33 6 12 34 56 78',
    country: 'France',
    countryCode: 'FR',
    treatmentType: 'Cosmetic Surgery',
    status: 'inquiry',
    coordinator: null,
    lastUpdated: '2025-01-17',
  },
]

const statusConfig: Record<PatientStatus, { label: string; variant: 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'outline' }> = {
  inquiry: { label: 'Inquiry', variant: 'secondary' },
  documents_pending: { label: 'Documents Pending', variant: 'warning' },
  in_treatment: { label: 'In Treatment', variant: 'default' },
  completed: { label: 'Completed', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'destructive' },
}

const treatmentTypes = [
  'All Treatments',
  'Cardiac Surgery',
  'Oncology',
  'Orthopedics',
  'Fertility Treatment',
  'Neurology',
  'Dental Surgery',
  'Eye Surgery',
  'Cosmetic Surgery',
]

const countries = [
  'All Countries',
  'United Arab Emirates',
  'Nigeria',
  'United States',
  'India',
  'Saudi Arabia',
  'Kenya',
  'Germany',
  'France',
]

export default function AllPatients() {
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [countryFilter, setCountryFilter] = useState<string>('All Countries')
  const [treatmentFilter, setTreatmentFilter] = useState<string>('All Treatments')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 6

  // Filter patients
  const filteredPatients = mockPatients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || patient.status === statusFilter
    const matchesCountry = countryFilter === 'All Countries' || patient.country === countryFilter
    const matchesTreatment = treatmentFilter === 'All Treatments' || patient.treatmentType === treatmentFilter
    return matchesSearch && matchesStatus && matchesCountry && matchesTreatment
  })

  // Pagination
  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage)
  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const PatientCard = ({ patient }: { patient: Patient }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={patient.avatar} alt={patient.name} />
              <AvatarFallback>{getInitials(patient.name)}</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold">{patient.name}</h3>
              <p className="text-sm text-muted-foreground">{patient.email}</p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link to={`/patients/${patient.id}`}>
                  <Eye className="mr-2 h-4 w-4" />
                  View Journey
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Edit className="mr-2 h-4 w-4" />
                Edit Patient
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to={`/patients/${patient.id}/assign`}>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Assign Coordinator
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{countryFlags[patient.countryCode] || ''}</span>
            <span className="text-sm text-muted-foreground">{patient.country}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{patient.treatmentType}</span>
            <Badge variant={statusConfig[patient.status].variant}>
              {statusConfig[patient.status].label}
            </Badge>
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground pt-2 border-t">
            <div className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {patient.coordinator ? patient.coordinator.name : 'Unassigned'}
            </div>
            <span>Updated {formatDate(patient.lastUpdated)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">All Patients</h1>
          <p className="text-muted-foreground">
            Manage and track all your agency patients
          </p>
        </div>
        <Button asChild>
          <Link to="/patients/add">
            <Plus className="mr-2 h-4 w-4" />
            Add Patient
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search patients by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[160px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="inquiry">Inquiry</SelectItem>
                  <SelectItem value="documents_pending">Documents Pending</SelectItem>
                  <SelectItem value="in_treatment">In Treatment</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <Select value={countryFilter} onValueChange={setCountryFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country} value={country}>
                      {country}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={treatmentFilter} onValueChange={setTreatmentFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Treatment" />
                </SelectTrigger>
                <SelectContent>
                  {treatmentTypes.map((treatment) => (
                    <SelectItem key={treatment} value={treatment}>
                      {treatment}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* View Toggle */}
              <div className="flex border rounded-lg">
                <Button
                  variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                  size="icon"
                  onClick={() => setViewMode('table')}
                  className="rounded-r-none"
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'card' ? 'secondary' : 'ghost'}
                  size="icon"
                  onClick={() => setViewMode('card')}
                  className="rounded-l-none"
                >
                  <LayoutGrid className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="text-sm text-muted-foreground">
        Showing {paginatedPatients.length} of {filteredPatients.length} patients
      </div>

      {/* Table View */}
      {viewMode === 'table' && (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Treatment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Coordinator</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedPatients.map((patient) => (
                <TableRow key={patient.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={patient.avatar} alt={patient.name} />
                        <AvatarFallback>{getInitials(patient.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{patient.name}</div>
                        <div className="text-sm text-muted-foreground">{patient.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{countryFlags[patient.countryCode] || ''}</span>
                      <span>{patient.country}</span>
                    </div>
                  </TableCell>
                  <TableCell>{patient.treatmentType}</TableCell>
                  <TableCell>
                    <Badge variant={statusConfig[patient.status].variant}>
                      {statusConfig[patient.status].label}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {patient.coordinator ? (
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-xs">
                            {getInitials(patient.coordinator.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{patient.coordinator.name}</span>
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-sm">Unassigned</span>
                    )}
                  </TableCell>
                  <TableCell>{formatDate(patient.lastUpdated)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link to={`/patients/${patient.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Journey
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Patient
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to={`/patients/${patient.id}/assign`}>
                            <UserPlus className="mr-2 h-4 w-4" />
                            Assign Coordinator
                          </Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Card View */}
      {viewMode === 'card' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedPatients.map((patient) => (
            <PatientCard key={patient.id} patient={patient} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {filteredPatients.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No patients found</h3>
            <p className="text-muted-foreground text-center mb-4">
              No patients match your current filters. Try adjusting your search criteria.
            </p>
            <Button variant="outline" onClick={() => {
              setSearchQuery('')
              setStatusFilter('all')
              setCountryFilter('All Countries')
              setTreatmentFilter('All Treatments')
            }}>
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {filteredPatients.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={currentPage === page ? 'default' : 'outline'}
                size="icon"
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </Button>
            ))}
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
