import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  User,
  UserPlus,
  Check,
  Star,
  Phone,
  Mail,
  Globe,
  Calendar,
  Users,
  Clock,
  ChevronRight,
  Search,
  Filter,
  Briefcase,
  Award,
  MessageSquare,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { usePatient, useAssignCoordinator } from '@/hooks/usePatients'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

// Types
interface Coordinator {
  id: string
  name: string
  email: string
  phone: string
  avatar?: string
  languages: string[]
  specializations: string[]
  activePatients: number
  completedCases: number
  rating: number
  status: 'available' | 'busy' | 'unavailable'
  joinedDate: string
}

interface PatientInfo {
  id: string
  name: string
  email: string
  phone: string
  country: string
  countryCode: string
  treatmentType: string
  currentCoordinator: Coordinator | null
}

interface AssignmentHistory {
  id: string
  coordinator: {
    id: string
    name: string
  }
  assignedAt: string
  unassignedAt?: string
  reason?: string
}

// Country flags
const countryFlags: Record<string, string> = {
  AE: '\u{1F1E6}\u{1F1EA}',
  SA: '\u{1F1F8}\u{1F1E6}',
  NG: '\u{1F1F3}\u{1F1EC}',
  US: '\u{1F1FA}\u{1F1F8}',
  GB: '\u{1F1EC}\u{1F1E7}',
  IN: '\u{1F1EE}\u{1F1F3}',
}

// Mock patient data
const mockPatient: PatientInfo = {
  id: '1',
  name: 'Ahmed Al-Hassan',
  email: 'ahmed@example.com',
  phone: '+971 50 123 4567',
  country: 'United Arab Emirates',
  countryCode: 'AE',
  treatmentType: 'Cardiac Surgery',
  currentCoordinator: {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah.j@agency.com',
    phone: '+1 555 123 4567',
    languages: ['English', 'Arabic', 'French'],
    specializations: ['Cardiac Surgery', 'Oncology'],
    activePatients: 8,
    completedCases: 145,
    rating: 4.9,
    status: 'available',
    joinedDate: '2022-03-15',
  },
}

// Mock coordinators data
const mockCoordinators: Coordinator[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah.j@agency.com',
    phone: '+1 555 123 4567',
    languages: ['English', 'Arabic', 'French'],
    specializations: ['Cardiac Surgery', 'Oncology'],
    activePatients: 8,
    completedCases: 145,
    rating: 4.9,
    status: 'available',
    joinedDate: '2022-03-15',
  },
  {
    id: '2',
    name: 'Michael Chen',
    email: 'michael.c@agency.com',
    phone: '+1 555 234 5678',
    languages: ['English', 'Mandarin', 'Hindi'],
    specializations: ['Orthopedics', 'Neurology'],
    activePatients: 12,
    completedCases: 178,
    rating: 4.8,
    status: 'busy',
    joinedDate: '2021-08-20',
  },
  {
    id: '3',
    name: 'Emma Wilson',
    email: 'emma.w@agency.com',
    phone: '+1 555 345 6789',
    languages: ['English', 'Spanish', 'Portuguese'],
    specializations: ['Fertility Treatment', 'Cosmetic Surgery'],
    activePatients: 6,
    completedCases: 98,
    rating: 4.7,
    status: 'available',
    joinedDate: '2023-01-10',
  },
  {
    id: '4',
    name: 'Omar Al-Rashid',
    email: 'omar.r@agency.com',
    phone: '+971 50 456 7890',
    languages: ['Arabic', 'English', 'Urdu'],
    specializations: ['Cardiac Surgery', 'Transplant'],
    activePatients: 10,
    completedCases: 120,
    rating: 4.9,
    status: 'available',
    joinedDate: '2022-06-01',
  },
  {
    id: '5',
    name: 'Priya Patel',
    email: 'priya.p@agency.com',
    phone: '+91 98765 12345',
    languages: ['English', 'Hindi', 'Gujarati'],
    specializations: ['Oncology', 'General Surgery'],
    activePatients: 15,
    completedCases: 200,
    rating: 4.6,
    status: 'busy',
    joinedDate: '2020-11-15',
  },
  {
    id: '6',
    name: 'David Okonkwo',
    email: 'david.o@agency.com',
    phone: '+234 801 234 5678',
    languages: ['English', 'Igbo', 'French'],
    specializations: ['Eye Surgery', 'Dental Surgery'],
    activePatients: 4,
    completedCases: 65,
    rating: 4.8,
    status: 'available',
    joinedDate: '2023-05-20',
  },
]

// Mock assignment history
const mockAssignmentHistory: AssignmentHistory[] = [
  {
    id: '1',
    coordinator: { id: '1', name: 'Sarah Johnson' },
    assignedAt: '2025-01-05',
  },
]

const statusConfig = {
  available: { label: 'Available', variant: 'success' as const, color: 'bg-green-500' },
  busy: { label: 'Busy', variant: 'warning' as const, color: 'bg-yellow-500' },
  unavailable: { label: 'Unavailable', variant: 'secondary' as const, color: 'bg-gray-500' },
}

export default function AssignCoordinator() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCoordinator, setSelectedCoordinator] = useState<Coordinator | null>(null)
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)

  const { data: patient, isLoading: loadingPatient, isError: patientError } = usePatient(id)
  const assignCoordinator = useAssignCoordinator()

  // For now, use mock coordinators - in a real app, you'd fetch from API
  const coordinators = mockCoordinators

  if (loadingPatient) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Loading patient details...</p>
        </div>
      </div>
    )
  }

  if (patientError || !patient) {
    return (
      <Card className="p-6">
        <div className="text-center space-y-4">
          <AlertCircle className="h-12 w-12 mx-auto text-destructive" />
          <h3 className="text-lg font-semibold">Patient not found</h3>
          <p className="text-muted-foreground">Unable to load patient information.</p>
          <Button asChild>
            <Link to="/patients">Back to Patients</Link>
          </Button>
        </div>
      </Card>
    )
  }
  const assignmentHistory = mockAssignmentHistory

  // Filter coordinators
  const filteredCoordinators = coordinators.filter((coordinator) => {
    const matchesSearch =
      coordinator.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      coordinator.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesSpecialty =
      specialtyFilter === 'all' || coordinator.specializations.includes(specialtyFilter)
    const matchesStatus = statusFilter === 'all' || coordinator.status === statusFilter
    return matchesSearch && matchesSpecialty && matchesStatus
  })

  // Get unique specializations
  const allSpecializations = Array.from(
    new Set(coordinators.flatMap((c) => c.specializations))
  ).sort()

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

  const handleAssign = (coordinator: Coordinator) => {
    setSelectedCoordinator(coordinator)
    setConfirmDialogOpen(true)
  }

  const confirmAssignment = async () => {
    if (!selectedCoordinator || !id) return

    try {
      await assignCoordinator.mutateAsync({
        patientId: id,
        coordinatorId: selectedCoordinator.id,
      })
      setConfirmDialogOpen(false)
      navigate(`/patients/${id}`)
    } catch (error) {
      // Error handled by hook
      setConfirmDialogOpen(false)
    }
  }

  const CoordinatorCard = ({ coordinator }: { coordinator: Coordinator }) => {
    const isCurrentCoordinator = patient.currentCoordinator?.id === coordinator.id
    const status = statusConfig[coordinator.status]

    return (
      <Card
        className={`hover:shadow-md transition-shadow ${
          isCurrentCoordinator ? 'border-primary ring-1 ring-primary' : ''
        }`}
      >
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={coordinator.avatar} alt={coordinator.name} />
                  <AvatarFallback>{getInitials(coordinator.name)}</AvatarFallback>
                </Avatar>
                <span
                  className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background ${status.color}`}
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{coordinator.name}</h3>
                  {isCurrentCoordinator && (
                    <Badge variant="default" className="text-xs">
                      Current
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{coordinator.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium">{coordinator.rating}</span>
            </div>
          </div>

          {/* Specializations */}
          <div className="flex flex-wrap gap-1 mb-3">
            {coordinator.specializations.map((spec) => (
              <Badge key={spec} variant="secondary" className="text-xs">
                {spec}
              </Badge>
            ))}
          </div>

          {/* Languages */}
          <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
            <Globe className="h-4 w-4" />
            <span>{coordinator.languages.join(', ')}</span>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-muted/50 rounded-lg">
            <div className="text-center">
              <p className="text-lg font-bold">{coordinator.activePatients}</p>
              <p className="text-xs text-muted-foreground">Active Patients</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold">{coordinator.completedCases}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            {isCurrentCoordinator ? (
              <Button variant="outline" className="flex-1" disabled>
                <Check className="mr-2 h-4 w-4" />
                Assigned
              </Button>
            ) : (
              <Button
                className="flex-1"
                onClick={() => handleAssign(coordinator)}
                disabled={coordinator.status === 'unavailable'}
              >
                <UserPlus className="mr-2 h-4 w-4" />
                Assign
              </Button>
            )}
            <Button variant="outline" size="icon">
              <MessageSquare className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to={`/patients/${id}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Assign Coordinator</h1>
          <p className="text-muted-foreground">
            Select a coordinator for {patient.name}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient Summary - Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Patient Details */}
          <Card>
            <CardHeader>
              <CardTitle>Patient Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarFallback>{getInitials(patient.name)}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold flex items-center gap-2">
                    {patient.name}
                    <span>{countryFlags[patient.countryCode]}</span>
                  </h3>
                  <p className="text-sm text-muted-foreground">{patient.treatmentType}</p>
                </div>
              </div>

              <Separator />

              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{patient.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{patient.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <span>{patient.country}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Assignment */}
          {patient.currentCoordinator && (
            <Card>
              <CardHeader>
                <CardTitle>Current Assignment</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-4">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>
                      {getInitials(patient.currentCoordinator.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-medium">{patient.currentCoordinator.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {patient.currentCoordinator.email}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Rating</span>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span>{patient.currentCoordinator.rating}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Active Patients</span>
                    <span>{patient.currentCoordinator.activePatients}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Completed Cases</span>
                    <span>{patient.currentCoordinator.completedCases}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Assignment History */}
          <Card>
            <CardHeader>
              <CardTitle>Assignment History</CardTitle>
            </CardHeader>
            <CardContent>
              {assignmentHistory.length > 0 ? (
                <div className="space-y-3">
                  {assignmentHistory.map((history) => (
                    <div
                      key={history.id}
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(history.coordinator.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{history.coordinator.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Assigned: {formatDate(history.assignedAt)}
                          </p>
                        </div>
                      </div>
                      {!history.unassignedAt && (
                        <Badge variant="success" className="text-xs">
                          Active
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-muted-foreground">
                  <Clock className="h-8 w-8 mx-auto mb-2" />
                  <p className="text-sm">No assignment history</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Coordinators List - Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search coordinators..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
                  <SelectTrigger className="w-[180px]">
                    <Briefcase className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Specialty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Specialties</SelectItem>
                    {allSpecializations.map((spec) => (
                      <SelectItem key={spec} value={spec}>
                        {spec}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[150px]">
                    <Filter className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="busy">Busy</SelectItem>
                    <SelectItem value="unavailable">Unavailable</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Recommended Coordinators */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Award className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">Recommended</h2>
              <Badge variant="secondary">Based on patient requirements</Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCoordinators
                .filter(
                  (c) =>
                    c.specializations.includes(patient.treatmentType) && c.status === 'available'
                )
                .slice(0, 2)
                .map((coordinator) => (
                  <CoordinatorCard key={coordinator.id} coordinator={coordinator} />
                ))}
            </div>
          </div>

          <Separator />

          {/* All Coordinators */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">All Coordinators</h2>
              <span className="text-sm text-muted-foreground">
                {filteredCoordinators.length} coordinators found
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCoordinators.map((coordinator) => (
                <CoordinatorCard key={coordinator.id} coordinator={coordinator} />
              ))}
            </div>

            {filteredCoordinators.length === 0 && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Users className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No coordinators found</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Try adjusting your search or filter criteria.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchQuery('')
                      setSpecialtyFilter('all')
                      setStatusFilter('all')
                    }}
                  >
                    Clear Filters
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Assignment</DialogTitle>
            <DialogDescription>
              Are you sure you want to assign this coordinator to the patient?
            </DialogDescription>
          </DialogHeader>

          {selectedCoordinator && (
            <div className="py-4">
              <div className="flex items-center gap-4 p-4 rounded-lg bg-muted">
                <Avatar className="h-12 w-12">
                  <AvatarFallback>{getInitials(selectedCoordinator.name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h4 className="font-semibold">{selectedCoordinator.name}</h4>
                  <p className="text-sm text-muted-foreground">{selectedCoordinator.email}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm">{selectedCoordinator.rating}</span>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">{patient.name}</p>
                  <p className="text-sm text-muted-foreground">{patient.treatmentType}</p>
                </div>
              </div>

              {patient.currentCoordinator && (
                <p className="text-sm text-muted-foreground mt-4">
                  Note: This will replace the current coordinator ({patient.currentCoordinator.name}).
                </p>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDialogOpen(false)} disabled={assignCoordinator.isPending}>
              Cancel
            </Button>
            <Button onClick={confirmAssignment} disabled={assignCoordinator.isPending}>
              {assignCoordinator.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Assigning...
                </>
              ) : (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Confirm Assignment
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
