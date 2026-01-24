import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useHospital } from '@/hooks/useHospitals'
import {
  ArrowLeft,
  MapPin,
  Star,
  Clock,
  Phone,
  Mail,
  Globe,
  Award,
  Building2,
  Users,
  Calendar,
  Bed,
  CheckCircle2,
  Send,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'

// Types
interface Doctor {
  id: string
  name: string
  photo: string
  specialty: string
  qualification: string
  experience: number
  languages: string[]
}

interface Procedure {
  name: string
  minCost: number
  maxCost: number
  currency: string
  stayDays: number
}

interface Review {
  id: string
  patientName: string
  patientCountry: string
  rating: number
  date: string
  treatment: string
  comment: string
}

interface Department {
  name: string
  procedures: string[]
  successRate: number
}

interface HospitalDetails {
  id: string
  name: string
  logo: string
  coverImage: string
  location: {
    city: string
    country: string
    address: string
  }
  specialties: string[]
  rating: number
  reviewCount: number
  responseTime: string
  accreditations: string[]
  established: number
  bedCount: number
  isVerified: boolean
  about: string
  facilities: string[]
  achievements: string[]
  contact: {
    phone: string
    email: string
    website: string
  }
  departments: Department[]
  doctors: Doctor[]
  procedures: Procedure[]
  reviews: Review[]
}

// Mock Hospital Data
const mockHospitalDetails: Record<string, HospitalDetails> = {
  'apollo-chennai': {
    id: 'apollo-chennai',
    name: 'Apollo Hospitals Chennai',
    logo: 'https://ui-avatars.com/api/?name=Apollo+Hospitals&background=0066cc&color=fff&size=128',
    coverImage: 'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=1200',
    location: {
      city: 'Chennai',
      country: 'India',
      address: '21 Greams Lane, Off Greams Road, Chennai - 600006',
    },
    specialties: ['Cardiology', 'Oncology', 'Orthopedics', 'Neurology', 'Transplants'],
    rating: 4.8,
    reviewCount: 2847,
    responseTime: '< 2 hours',
    accreditations: ['JCI', 'NABH', 'NABL'],
    established: 1983,
    bedCount: 550,
    isVerified: true,
    about:
      'Apollo Hospitals Chennai is one of Asia\'s foremost integrated healthcare facilities. Founded in 1983, it is a pioneer in private healthcare in India and has been at the forefront of medical excellence for over four decades. The hospital is equipped with cutting-edge technology and staffed by world-renowned specialists across various medical disciplines.',
    facilities: [
      '64-Slice CT Scanner',
      '3T MRI',
      'PET CT Scan',
      'Robotic Surgery Suite',
      'Hybrid Operating Rooms',
      'Advanced ICU with 120 beds',
      'International Patient Lounge',
      'Pharmacy',
      'Helipad for emergency services',
      '24/7 Emergency Department',
    ],
    achievements: [
      'First hospital in India to perform liver transplant',
      'Over 50,000 cardiac surgeries performed',
      'Center of Excellence for Cancer Care',
      'Performed Asia\'s first successful pediatric liver transplant',
      'WHO collaborating center for patient safety',
    ],
    contact: {
      phone: '+91 44 2829 3333',
      email: 'intl.patients@apollohospitals.com',
      website: 'www.apollohospitals.com',
    },
    departments: [
      {
        name: 'Cardiology',
        procedures: ['Bypass Surgery', 'Angioplasty', 'Valve Replacement', 'Heart Transplant'],
        successRate: 98.5,
      },
      {
        name: 'Oncology',
        procedures: ['Chemotherapy', 'Radiation Therapy', 'Immunotherapy', 'Surgical Oncology'],
        successRate: 92.3,
      },
      {
        name: 'Orthopedics',
        procedures: ['Joint Replacement', 'Spine Surgery', 'Sports Medicine', 'Arthroscopy'],
        successRate: 97.8,
      },
      {
        name: 'Neurology',
        procedures: ['Brain Surgery', 'Spine Surgery', 'Deep Brain Stimulation', 'Stroke Care'],
        successRate: 95.2,
      },
      {
        name: 'Transplants',
        procedures: ['Liver Transplant', 'Kidney Transplant', 'Heart Transplant', 'Bone Marrow'],
        successRate: 94.7,
      },
    ],
    doctors: [
      {
        id: 'dr-reddy',
        name: 'Dr. Prathap C. Reddy',
        photo: 'https://ui-avatars.com/api/?name=Prathap+Reddy&background=0066cc&color=fff',
        specialty: 'Cardiology',
        qualification: 'MD, DM (Cardiology), FACC',
        experience: 45,
        languages: ['English', 'Hindi', 'Telugu'],
      },
      {
        id: 'dr-kumar',
        name: 'Dr. Rajesh Kumar',
        photo: 'https://ui-avatars.com/api/?name=Rajesh+Kumar&background=e63946&color=fff',
        specialty: 'Oncology',
        qualification: 'MD, DM (Oncology)',
        experience: 22,
        languages: ['English', 'Hindi', 'Tamil'],
      },
      {
        id: 'dr-sharma',
        name: 'Dr. Anita Sharma',
        photo: 'https://ui-avatars.com/api/?name=Anita+Sharma&background=7c3aed&color=fff',
        specialty: 'Orthopedics',
        qualification: 'MS (Ortho), MCh',
        experience: 18,
        languages: ['English', 'Hindi'],
      },
      {
        id: 'dr-patel',
        name: 'Dr. Vikram Patel',
        photo: 'https://ui-avatars.com/api/?name=Vikram+Patel&background=00a86b&color=fff',
        specialty: 'Neurology',
        qualification: 'MD, DM (Neurology)',
        experience: 25,
        languages: ['English', 'Hindi', 'Gujarati'],
      },
    ],
    procedures: [
      { name: 'Coronary Bypass Surgery (CABG)', minCost: 5000, maxCost: 8000, currency: 'USD', stayDays: 7 },
      { name: 'Hip Replacement', minCost: 6000, maxCost: 9000, currency: 'USD', stayDays: 5 },
      { name: 'Knee Replacement', minCost: 5500, maxCost: 8500, currency: 'USD', stayDays: 5 },
      { name: 'Liver Transplant', minCost: 35000, maxCost: 45000, currency: 'USD', stayDays: 21 },
      { name: 'Kidney Transplant', minCost: 13000, maxCost: 18000, currency: 'USD', stayDays: 14 },
      { name: 'Spinal Fusion Surgery', minCost: 8000, maxCost: 12000, currency: 'USD', stayDays: 7 },
      { name: 'Brain Tumor Surgery', minCost: 15000, maxCost: 25000, currency: 'USD', stayDays: 10 },
      { name: 'Chemotherapy (per cycle)', minCost: 1500, maxCost: 3000, currency: 'USD', stayDays: 1 },
    ],
    reviews: [
      {
        id: 'r1',
        patientName: 'Mohammed Al-Hassan',
        patientCountry: 'UAE',
        rating: 5,
        date: '2024-01-15',
        treatment: 'Cardiac Bypass Surgery',
        comment:
          'Exceptional care from Dr. Reddy and his team. The international patient services made everything seamless. Highly recommend for cardiac care.',
      },
      {
        id: 'r2',
        patientName: 'Sarah Johnson',
        patientCountry: 'USA',
        rating: 5,
        date: '2024-01-10',
        treatment: 'Hip Replacement',
        comment:
          'World-class facilities at a fraction of US costs. Dr. Sharma was incredibly skilled and the recovery was faster than expected.',
      },
      {
        id: 'r3',
        patientName: 'James Okonkwo',
        patientCountry: 'Nigeria',
        rating: 4,
        date: '2024-01-05',
        treatment: 'Cancer Treatment',
        comment:
          'Very professional oncology department. Treatment plan was comprehensive. Would have appreciated more communication about wait times.',
      },
      {
        id: 'r4',
        patientName: 'Maria Garcia',
        patientCountry: 'Mexico',
        rating: 5,
        date: '2023-12-28',
        treatment: 'Liver Transplant',
        comment:
          'The transplant team saved my husband\'s life. Forever grateful to Apollo Chennai. The post-operative care was excellent.',
      },
    ],
  },
}

// Default hospital for demo
const defaultHospital: HospitalDetails = mockHospitalDetails['apollo-chennai']

export default function HospitalProfile() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')

  // Fetch hospital data from API
  const { data, isLoading, isError } = useHospital(id)

  const hospital = data?.data

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < Math.floor(rating)
            ? 'fill-yellow-400 text-yellow-400'
            : i < rating
            ? 'fill-yellow-400/50 text-yellow-400'
            : 'text-gray-300'
        }`}
      />
    ))
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Loading hospital details...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (isError || !hospital) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate('/hospitals')} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Hospitals
        </Button>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
            <h3 className="text-lg font-semibold mb-2">Failed to load hospital</h3>
            <p className="text-muted-foreground text-center mb-4">
              The hospital you're looking for could not be found or there was an error loading the details.
            </p>
            <Button onClick={() => navigate('/hospitals')}>Back to Hospitals</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => navigate('/hospitals')} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        Back to Hospitals
      </Button>

      {/* Hospital Header */}
      <Card className="overflow-hidden">
        {/* Cover Image */}
        <div className="relative h-48 bg-gradient-to-r from-primary/20 to-primary/10">
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
        </div>

        <CardContent className="relative -mt-16 pb-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            {/* Hospital Info */}
            <div className="flex items-end gap-4">
              <img
                src={hospital.logo}
                alt={hospital.name}
                className="h-24 w-24 rounded-2xl border-4 border-background object-cover shadow-lg"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold">{hospital.name}</h1>
                  {hospital.isVerified && (
                    <Badge variant="success">
                      <CheckCircle2 className="mr-1 h-3 w-3" />
                      Verified Partner
                    </Badge>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-1 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{hospital.location.address}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {hospital.accreditations.map((acc) => (
                    <Badge key={acc} variant="outline">
                      <Award className="mr-1 h-3 w-3" />
                      {acc}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Stats & CTA */}
            <div className="flex flex-col gap-4 md:items-end">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-1">
                  <div className="flex">{renderStars(hospital.rating)}</div>
                  <span className="ml-1 font-semibold">{hospital.rating}</span>
                  <span className="text-sm text-muted-foreground">
                    ({hospital.reviewCount.toLocaleString()} reviews)
                  </span>
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>Response: {hospital.responseTime}</span>
                </div>
              </div>
              <Button
                size="lg"
                onClick={() => navigate(`/hospitals/${hospital.id}/inquiry`)}
                className="gap-2"
              >
                <Send className="h-4 w-4" />
                Send Treatment Inquiry
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full justify-start">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="specialties">Specialties</TabsTrigger>
          <TabsTrigger value="doctors">Doctors</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* About */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>About {hospital.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{hospital.about}</p>

                {/* Quick Stats */}
                <div className="mt-6 grid grid-cols-3 gap-4 border-t pt-6">
                  <div className="text-center">
                    <Calendar className="mx-auto h-6 w-6 text-primary" />
                    <p className="mt-2 text-2xl font-bold">{hospital.established}</p>
                    <p className="text-sm text-muted-foreground">Established</p>
                  </div>
                  <div className="text-center">
                    <Bed className="mx-auto h-6 w-6 text-primary" />
                    <p className="mt-2 text-2xl font-bold">{hospital.bedCount}+</p>
                    <p className="text-sm text-muted-foreground">Beds</p>
                  </div>
                  <div className="text-center">
                    <Users className="mx-auto h-6 w-6 text-primary" />
                    <p className="mt-2 text-2xl font-bold">{hospital.doctors.length * 50}+</p>
                    <p className="text-sm text-muted-foreground">Doctors</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{hospital.contact.phone}</p>
                  </div>
                </div>
                <Separator />
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{hospital.contact.email}</p>
                  </div>
                </div>
                <Separator />
                <div className="flex items-center gap-3">
                  <Globe className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Website</p>
                    <p className="font-medium">{hospital.contact.website}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Facilities */}
          <Card>
            <CardHeader>
              <CardTitle>Facilities & Equipment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
                {hospital.facilities.map((facility, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 rounded-lg bg-muted/50 p-3"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500" />
                    <span className="text-sm">{facility}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Achievements */}
          <Card>
            <CardHeader>
              <CardTitle>Key Achievements</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {hospital.achievements.map((achievement, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <Award className="mt-0.5 h-5 w-5 shrink-0 text-yellow-500" />
                    <span>{achievement}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Specialties Tab */}
        <TabsContent value="specialties" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            {hospital.departments.map((dept) => (
              <Card key={dept.name}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{dept.name}</CardTitle>
                    <Badge variant="success">{dept.successRate}% Success Rate</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="mb-2 text-sm font-medium text-muted-foreground">
                        Procedures Offered:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {dept.procedures.map((proc) => (
                          <Badge key={proc} variant="secondary">
                            {proc}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Success Rate</span>
                        <span className="font-medium">{dept.successRate}%</span>
                      </div>
                      <Progress value={dept.successRate} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Doctors Tab */}
        <TabsContent value="doctors" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {hospital.doctors.map((doctor) => (
              <Card key={doctor.id}>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center">
                    <Avatar className="h-20 w-20">
                      <AvatarImage src={doctor.photo} alt={doctor.name} />
                      <AvatarFallback>
                        {doctor.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="mt-4 font-semibold">{doctor.name}</h3>
                    <Badge variant="secondary" className="mt-1">
                      {doctor.specialty}
                    </Badge>
                    <p className="mt-2 text-sm text-muted-foreground">{doctor.qualification}</p>
                    <div className="mt-3 flex items-center gap-1 text-sm">
                      <span className="font-medium">{doctor.experience}+</span>
                      <span className="text-muted-foreground">years experience</span>
                    </div>
                    <div className="mt-2 text-xs text-muted-foreground">
                      {doctor.languages.join(', ')}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Pricing Tab */}
        <TabsContent value="pricing" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Procedure Costs</CardTitle>
              <CardDescription>
                Estimated costs include hospital stay. Final pricing may vary based on patient
                condition.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="pb-3 text-left font-medium">Procedure</th>
                      <th className="pb-3 text-left font-medium">Cost Range</th>
                      <th className="pb-3 text-left font-medium">Hospital Stay</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {hospital.procedures.map((proc) => (
                      <tr key={proc.name}>
                        <td className="py-4">
                          <p className="font-medium">{proc.name}</p>
                        </td>
                        <td className="py-4">
                          <p className="font-medium text-primary">
                            ${proc.minCost.toLocaleString()} - ${proc.maxCost.toLocaleString()}
                          </p>
                        </td>
                        <td className="py-4">
                          <Badge variant="outline">{proc.stayDays} days</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Package Deals */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Package Deals</CardTitle>
              <CardDescription>
                All-inclusive packages with treatment, stay, and support services
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-xl border p-4">
                  <Badge className="mb-2">Popular</Badge>
                  <h3 className="font-semibold">Cardiac Care Package</h3>
                  <p className="mt-1 text-2xl font-bold text-primary">$7,500</p>
                  <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Complete cardiac evaluation
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Angioplasty with stent
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      5 days hospital stay
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Airport transfers
                    </li>
                  </ul>
                </div>
                <div className="rounded-xl border p-4">
                  <h3 className="font-semibold">Joint Replacement Package</h3>
                  <p className="mt-1 text-2xl font-bold text-primary">$8,500</p>
                  <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Total knee/hip replacement
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      7 days hospital stay
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Physiotherapy sessions
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Companion accommodation
                    </li>
                  </ul>
                </div>
                <div className="rounded-xl border p-4">
                  <h3 className="font-semibold">Health Checkup Package</h3>
                  <p className="mt-1 text-2xl font-bold text-primary">$950</p>
                  <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Full body health screening
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Cardiac evaluation
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Cancer screening
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      Doctor consultation
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reviews Tab */}
        <TabsContent value="reviews" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Review Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Patient Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <p className="text-5xl font-bold">{hospital.rating}</p>
                  <div className="mt-2 flex justify-center">{renderStars(hospital.rating)}</div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Based on {hospital.reviewCount.toLocaleString()} reviews
                  </p>
                </div>
                <Separator className="my-4" />
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map((stars) => {
                    const percentage =
                      stars === 5 ? 75 : stars === 4 ? 18 : stars === 3 ? 5 : stars === 2 ? 1 : 1
                    return (
                      <div key={stars} className="flex items-center gap-2">
                        <span className="w-8 text-sm">{stars} star</span>
                        <Progress value={percentage} className="h-2 flex-1" />
                        <span className="w-10 text-right text-sm text-muted-foreground">
                          {percentage}%
                        </span>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Individual Reviews */}
            <div className="space-y-4 lg:col-span-2">
              {hospital.reviews.map((review) => (
                <Card key={review.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {review.patientName
                              .split(' ')
                              .map((n) => n[0])
                              .join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{review.patientName}</p>
                          <p className="text-sm text-muted-foreground">
                            {review.patientCountry} | {review.treatment}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex">{renderStars(review.rating)}</div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {new Date(review.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                    <p className="mt-4 text-muted-foreground">{review.comment}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
