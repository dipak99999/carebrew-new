import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatDate } from '@/lib/utils'
import { profileService } from '@/services/profile.service'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ArrowLeft,
  Heart,
  AlertTriangle,
  Pill,
  Activity,
  Stethoscope,
  Shield,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  AlertCircle,
  Droplet,
  FileText,
  Clock,
  User,
} from 'lucide-react'

interface Condition {
  id: string
  name: string
  diagnosedDate: string
  status: 'active' | 'resolved' | 'managed'
  notes?: string
}

interface Allergy {
  id: string
  allergen: string
  severity: 'mild' | 'moderate' | 'severe'
  reaction: string
}

interface Surgery {
  id: string
  procedure: string
  date: string
  hospital: string
  surgeon: string
  notes?: string
}

interface FamilyHistory {
  id: string
  condition: string
  relation: string
}

const mockConditions: Condition[] = [
  {
    id: '1',
    name: 'Coronary Artery Disease',
    diagnosedDate: '2023-06-15',
    status: 'managed',
    notes: 'Triple vessel disease, managed with medications',
  },
  {
    id: '2',
    name: 'Type 2 Diabetes',
    diagnosedDate: '2020-03-10',
    status: 'managed',
    notes: 'Well controlled with diet and metformin',
  },
  {
    id: '3',
    name: 'Hypertension',
    diagnosedDate: '2018-08-22',
    status: 'managed',
  },
]

const mockAllergies: Allergy[] = [
  {
    id: '1',
    allergen: 'Penicillin',
    severity: 'severe',
    reaction: 'Anaphylaxis',
  },
  {
    id: '2',
    allergen: 'Shellfish',
    severity: 'moderate',
    reaction: 'Hives, swelling',
  },
  {
    id: '3',
    allergen: 'Latex',
    severity: 'mild',
    reaction: 'Skin rash',
  },
]

const mockSurgeries: Surgery[] = [
  {
    id: '1',
    procedure: 'Cardiac Bypass Surgery (CABG)',
    date: '2024-01-15',
    hospital: 'Apollo Hospital, Chennai',
    surgeon: 'Dr. Rajesh Patel',
    notes: 'Triple vessel bypass, successful',
  },
  {
    id: '2',
    procedure: 'Appendectomy',
    date: '2015-05-20',
    hospital: 'City General Hospital',
    surgeon: 'Dr. James Wilson',
  },
]

const mockFamilyHistory: FamilyHistory[] = [
  { id: '1', condition: 'Heart Disease', relation: 'Father' },
  { id: '2', condition: 'Type 2 Diabetes', relation: 'Mother' },
  { id: '3', condition: 'Hypertension', relation: 'Both Parents' },
]

const mockVitals = {
  bloodType: 'O+',
  height: '5\'10"',
  weight: '175 lbs',
  bmi: 25.1,
  lastUpdated: '2024-01-16',
}

const statusColors = {
  active: 'destructive',
  resolved: 'success',
  managed: 'warning',
}

const severityColors = {
  mild: 'secondary',
  moderate: 'warning',
  severe: 'destructive',
}

export default function MedicalProfile() {
  const [activeTab, setActiveTab] = useState('conditions')
  const [medicalProfile, setMedicalProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMedicalProfile()
  }, [])

  const loadMedicalProfile = async () => {
    try {
      setLoading(true)
      const data = await profileService.getMedicalProfile()
      setMedicalProfile(data)
      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load medical profile:', error)
      toast.error('Failed to load medical profile')
      setLoading(false)
    }
  }

  const handleSave = async (updatedData: any) => {
    try {
      await profileService.updateMedicalProfile(updatedData)
      setMedicalProfile(updatedData)
      toast.success('Medical profile updated successfully')
    } catch (error: any) {
      console.error('Failed to update medical profile:', error)
      toast.error('Failed to update profile')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!medicalProfile) {
    return (
      <div className="flex items-center justify-center h-96">
        <p>Medical profile not found</p>
      </div>
    )
  }

  const mockConditions = medicalProfile.conditions || []
  const mockAllergies = medicalProfile.allergies || []
  const mockSurgeries = medicalProfile.surgeries || []
  const mockFamilyHistory = medicalProfile.familyHistory || []
  const mockVitals = medicalProfile.vitals || {
    bloodType: 'O+',
    height: '5\'10"',
    weight: '175 lbs',
    bmi: 25.1,
    lastUpdated: '2024-01-16',
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/profile">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Medical Profile</h1>
          <p className="text-muted-foreground">Your medical history and health information</p>
        </div>
        <Button variant="outline">
          <FileText className="h-4 w-4 mr-2" />
          Export Summary
        </Button>
      </div>

      {/* Vitals Card */}
      <div className="card-dashboard p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Basic Health Info</h2>
          <Button variant="ghost" size="sm">
            <Edit className="h-4 w-4 mr-1" />
            Update
          </Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          <div className="text-center p-4 rounded-lg bg-destructive/10">
            <Droplet className="h-6 w-6 text-destructive mx-auto mb-2" />
            <p className="text-2xl font-bold">{mockVitals.bloodType}</p>
            <p className="text-sm text-muted-foreground">Blood Type</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-muted">
            <Activity className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold">{mockVitals.height}</p>
            <p className="text-sm text-muted-foreground">Height</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-muted">
            <Activity className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold">{mockVitals.weight}</p>
            <p className="text-sm text-muted-foreground">Weight</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-muted">
            <Activity className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold">{mockVitals.bmi}</p>
            <p className="text-sm text-muted-foreground">BMI</p>
          </div>
          <div className="text-center p-4 rounded-lg bg-muted">
            <Clock className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm font-medium">{formatDate(mockVitals.lastUpdated)}</p>
            <p className="text-sm text-muted-foreground">Last Updated</p>
          </div>
        </div>
      </div>

      {/* Important Alert */}
      {mockAllergies.some((a) => a.severity === 'severe') && (
        <div className="flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/30">
          <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
          <div>
            <p className="font-semibold text-destructive">Severe Allergy Alert</p>
            <p className="text-sm text-muted-foreground">
              Penicillin - Risk of anaphylaxis. Please inform all healthcare providers.
            </p>
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="conditions">
            Conditions
            <Badge variant="secondary" className="ml-2 h-5 px-1.5">
              {mockConditions.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="allergies">
            Allergies
            <Badge variant="destructive" className="ml-2 h-5 px-1.5">
              {mockAllergies.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="surgeries">Surgical History</TabsTrigger>
          <TabsTrigger value="family">Family History</TabsTrigger>
        </TabsList>

        <TabsContent value="conditions" className="space-y-4 mt-6">
          <div className="flex justify-end">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Condition
            </Button>
          </div>
          {mockConditions.map((condition) => (
            <div key={condition.id} className="card-dashboard p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Stethoscope className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{condition.name}</h3>
                      <Badge variant={statusColors[condition.status] as any}>
                        {condition.status.charAt(0).toUpperCase() + condition.status.slice(1)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Diagnosed: {formatDate(condition.diagnosedDate)}
                    </p>
                    {condition.notes && (
                      <p className="text-sm text-muted-foreground mt-1">{condition.notes}</p>
                    )}
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="allergies" className="space-y-4 mt-6">
          <div className="flex justify-end">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Allergy
            </Button>
          </div>
          {mockAllergies.map((allergy) => (
            <div
              key={allergy.id}
              className={cn(
                'card-dashboard p-4',
                allergy.severity === 'severe' && 'border-destructive/50'
              )}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      'p-2 rounded-lg',
                      allergy.severity === 'severe'
                        ? 'bg-destructive/10'
                        : allergy.severity === 'moderate'
                          ? 'bg-warning/10'
                          : 'bg-muted'
                    )}
                  >
                    <AlertTriangle
                      className={cn(
                        'h-5 w-5',
                        allergy.severity === 'severe'
                          ? 'text-destructive'
                          : allergy.severity === 'moderate'
                            ? 'text-warning'
                            : 'text-muted-foreground'
                      )}
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{allergy.allergen}</h3>
                      <Badge variant={severityColors[allergy.severity] as any}>
                        {allergy.severity.charAt(0).toUpperCase() + allergy.severity.slice(1)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Reaction: {allergy.reaction}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="surgeries" className="space-y-4 mt-6">
          <div className="flex justify-end">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Surgery
            </Button>
          </div>
          {mockSurgeries.map((surgery) => (
            <div key={surgery.id} className="card-dashboard p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Heart className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{surgery.procedure}</h3>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <p className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        {formatDate(surgery.date)}
                      </p>
                      <p className="flex items-center gap-2">
                        <Stethoscope className="h-4 w-4" />
                        {surgery.surgeon}
                      </p>
                      <p>{surgery.hospital}</p>
                      {surgery.notes && <p className="mt-2">{surgery.notes}</p>}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="family" className="space-y-4 mt-6">
          <div className="flex justify-end">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Family History
            </Button>
          </div>
          <div className="card-dashboard divide-y divide-border">
            {mockFamilyHistory.map((history) => (
              <div key={history.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-muted">
                    <User className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-medium">{history.condition}</h3>
                    <p className="text-sm text-muted-foreground">{history.relation}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
