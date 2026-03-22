import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Plus,
  Star,
  Users,
  Award,
  MoreHorizontal,
  Eye,
  Edit,
  MessageSquare,
  Loader2,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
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
import { cn, getInitials, formatCurrency } from '@/lib/utils'
import { useDoctors } from '@/hooks/useDoctors'

const specialties = ['All', 'Cardiology', 'Orthopedics', 'Neurology', 'Oncology', 'Gastroenterology', 'Dermatology', 'Ophthalmology', 'Pediatrics']

export default function DoctorDirectory() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [specialtyFilter, setSpecialtyFilter] = useState('All')

  // Fetch doctors from API
  const { data: doctorsData, isLoading } = useDoctors({
    search: searchQuery || undefined,
    specialization: specialtyFilter !== 'All' ? specialtyFilter : undefined,
  })

  const doctors = (() => { const d = doctorsData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()
  const totalDoctors = doctorsData?.meta?.total || 0

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Doctor Directory</h1>
          <p className="text-muted-foreground">{totalDoctors} affiliated doctors</p>
        </div>
        <Button onClick={() => navigate('/doctors/add')}>
          <Plus className="h-4 w-4 mr-2" />
          Add Doctor
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Doctors</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : totalDoctors}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Doctors</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : doctors.filter(d => d.status === 'active').length}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <Users className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Verified</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : doctors.filter(d => d.isVerified).length}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <Award className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Verification</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : doctors.filter(d => !d.isVerified).length}</p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <Award className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search doctors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Filter by specialty" />
          </SelectTrigger>
          <SelectContent>
            {specialties.map((specialty) => (
              <SelectItem key={specialty} value={specialty}>
                {specialty}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Doctors Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : doctors.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-muted-foreground">No doctors found</p>
          <p className="text-sm text-muted-foreground mt-1">
            Try adjusting your search or filters
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {doctors.map((doctor) => (
            <Card key={doctor.id} className="card-dashboard hover:border-primary/30 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-14 w-14">
                      <AvatarFallback className="text-lg">{getInitials(`${doctor.firstName} ${doctor.lastName}`)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">Dr. {doctor.firstName} {doctor.lastName}</p>
                        {doctor.isVerified && (
                          <Badge variant="verified" className="text-[10px]">Verified</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{doctor.specialization}</p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => navigate(`/doctors/${doctor.id}`)}>
                        <Eye className="h-4 w-4 mr-2" />
                        View Profile
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Message
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="flex flex-wrap gap-1 mb-4">
                  {doctor.qualifications?.slice(0, 3).map((qual, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {qual}
                    </Badge>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-4 text-center mb-4">
                  <div>
                    <p className="text-lg font-bold">{doctor.experienceYears}</p>
                    <p className="text-xs text-muted-foreground">Years Exp</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold">{doctor.department}</p>
                    <p className="text-xs text-muted-foreground">Department</p>
                  </div>
                  <div>
                    <Badge className={cn(
                      'text-xs',
                      doctor.status === 'active' && 'bg-success/15 text-success',
                      doctor.status === 'inactive' && 'bg-muted text-muted-foreground',
                      doctor.status === 'on_leave' && 'bg-warning/15 text-warning'
                    )}>
                      {doctor.status}
                    </Badge>
                    <p className="text-xs text-muted-foreground">Status</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border/50">
                  <span className="text-sm text-muted-foreground">
                    Consultation: <span className="font-medium text-foreground">{doctor.consultationFee ? formatCurrency(doctor.consultationFee) : 'N/A'}</span>
                  </span>
                  <Button variant="outline" size="sm" onClick={() => navigate(`/doctors/${doctor.id}`)}>
                    View Profile
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
