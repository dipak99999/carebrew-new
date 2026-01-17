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

// Mock doctors data
const mockDoctors = [
  {
    id: 'DOC-001',
    name: 'Dr. Sarah Chen',
    specialty: 'Cardiology',
    subspecialties: ['Interventional Cardiology', 'Heart Failure'],
    experience: 15,
    rating: 4.9,
    totalPatients: 324,
    consultationFee: 200,
    status: 'active',
    verified: true,
  },
  {
    id: 'DOC-002',
    name: 'Dr. Michael Patel',
    specialty: 'Orthopedics',
    subspecialties: ['Joint Replacement', 'Sports Medicine'],
    experience: 12,
    rating: 4.8,
    totalPatients: 256,
    consultationFee: 180,
    status: 'active',
    verified: true,
  },
  {
    id: 'DOC-003',
    name: 'Dr. Emily Watson',
    specialty: 'Orthopedics',
    subspecialties: ['Hip Surgery', 'Spine Surgery'],
    experience: 10,
    rating: 4.7,
    totalPatients: 198,
    consultationFee: 175,
    status: 'active',
    verified: true,
  },
  {
    id: 'DOC-004',
    name: 'Dr. James Wilson',
    specialty: 'Neurology',
    subspecialties: ['Spine Surgery', 'Brain Surgery'],
    experience: 18,
    rating: 4.9,
    totalPatients: 412,
    consultationFee: 250,
    status: 'active',
    verified: true,
  },
  {
    id: 'DOC-005',
    name: 'Dr. Amanda Foster',
    specialty: 'Oncology',
    subspecialties: ['Breast Cancer', 'Immunotherapy'],
    experience: 8,
    rating: 4.6,
    totalPatients: 145,
    consultationFee: 200,
    status: 'pending',
    verified: false,
  },
]

const specialties = ['All', 'Cardiology', 'Orthopedics', 'Neurology', 'Oncology']

export default function DoctorDirectory() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [specialtyFilter, setSpecialtyFilter] = useState('All')

  const filteredDoctors = mockDoctors.filter((doctor) => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesSpecialty = specialtyFilter === 'All' || doctor.specialty === specialtyFilter
    return matchesSearch && matchesSpecialty
  })

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Doctor Directory</h1>
          <p className="text-muted-foreground">{mockDoctors.length} affiliated doctors</p>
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
                <p className="text-2xl font-bold">{mockDoctors.length}</p>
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
                <p className="text-sm text-muted-foreground">Avg Rating</p>
                <p className="text-2xl font-bold">4.8</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Star className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Verified</p>
                <p className="text-2xl font-bold">{mockDoctors.filter(d => d.verified).length}</p>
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
                <p className="text-2xl font-bold">{mockDoctors.filter(d => !d.verified).length}</p>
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDoctors.map((doctor) => (
          <Card key={doctor.id} className="card-dashboard hover:border-primary/30 transition-colors">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-14 w-14">
                    <AvatarFallback className="text-lg">{getInitials(doctor.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{doctor.name}</p>
                      {doctor.verified && (
                        <Badge variant="verified" className="text-[10px]">Verified</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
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
                {doctor.subspecialties.map((sub, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {sub}
                  </Badge>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-4 text-center mb-4">
                <div>
                  <p className="text-lg font-bold">{doctor.experience}</p>
                  <p className="text-xs text-muted-foreground">Years Exp</p>
                </div>
                <div>
                  <p className="text-lg font-bold flex items-center justify-center gap-1">
                    <Star className="h-4 w-4 text-warning fill-warning" />
                    {doctor.rating}
                  </p>
                  <p className="text-xs text-muted-foreground">Rating</p>
                </div>
                <div>
                  <p className="text-lg font-bold">{doctor.totalPatients}</p>
                  <p className="text-xs text-muted-foreground">Patients</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-border/50">
                <span className="text-sm text-muted-foreground">
                  Consultation: <span className="font-medium text-foreground">{formatCurrency(doctor.consultationFee)}</span>
                </span>
                <Button variant="outline" size="sm" onClick={() => navigate(`/doctors/${doctor.id}`)}>
                  View Profile
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
