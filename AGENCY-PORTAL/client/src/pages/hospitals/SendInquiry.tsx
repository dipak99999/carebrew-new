import { useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useSendHospitalInquiry } from '@/hooks/useHospitals'
import { useHospitals } from '@/hooks/useHospitals'
import { usePatients } from '@/hooks/usePatients'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Send,
  User,
  Building2,
  Stethoscope,
  Calendar,
  DollarSign,
  FileText,
  Upload,
  X,
  AlertCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// Types
interface Patient {
  id: string
  name: string
  age: number
  gender: string
  nationality: string
}

interface Hospital {
  id: string
  name: string
  location: string
}

interface Document {
  id: string
  name: string
  size: string
  type: string
}

// Mock Data
const mockPatients: Patient[] = [
  { id: 'p1', name: 'Ahmed Al-Rashid', age: 45, gender: 'Male', nationality: 'UAE' },
  { id: 'p2', name: 'Sarah Johnson', age: 38, gender: 'Female', nationality: 'USA' },
  { id: 'p3', name: 'James Okonkwo', age: 52, gender: 'Male', nationality: 'Nigeria' },
  { id: 'p4', name: 'Maria Garcia', age: 41, gender: 'Female', nationality: 'Mexico' },
  { id: 'p5', name: 'Chen Wei', age: 35, gender: 'Male', nationality: 'China' },
]

const mockHospitals: Hospital[] = [
  { id: 'apollo-chennai', name: 'Apollo Hospitals Chennai', location: 'Chennai, India' },
  { id: 'bumrungrad', name: 'Bumrungrad International Hospital', location: 'Bangkok, Thailand' },
  { id: 'fortis-gurgaon', name: 'Fortis Memorial Research Institute', location: 'Gurgaon, India' },
  { id: 'medanta', name: 'Medanta - The Medicity', location: 'Gurgaon, India' },
  { id: 'gleneagles', name: 'Gleneagles Global Hospitals', location: 'Chennai, India' },
  { id: 'mount-elizabeth', name: 'Mount Elizabeth Hospital', location: 'Singapore' },
  { id: 'prince-court', name: 'Prince Court Medical Centre', location: 'Kuala Lumpur, Malaysia' },
  { id: 'asan-medical', name: 'Asan Medical Center', location: 'Seoul, South Korea' },
]

const treatmentTypes = [
  'Cardiac Surgery',
  'Orthopedic Surgery',
  'Oncology Treatment',
  'Neurosurgery',
  'Organ Transplant',
  'Fertility Treatment',
  'Cosmetic Surgery',
  'Spine Surgery',
  'Eye Surgery',
  'Dental Treatment',
  'Health Checkup',
  'Other',
]

const budgetRanges = [
  'Under $5,000',
  '$5,000 - $10,000',
  '$10,000 - $25,000',
  '$25,000 - $50,000',
  '$50,000 - $100,000',
  'Above $100,000',
  'Need cost estimate first',
]

export default function SendInquiry() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  // Fetch data from API
  const { data: hospitalsData } = useHospitals()
  const { data: patientsData } = usePatients()
  const sendInquiry = useSendHospitalInquiry()

  const hospitals = hospitalsData?.data || []
  const patients = patientsData?.data || []

  // Form state
  const [selectedPatient, setSelectedPatient] = useState('')
  const [selectedHospital, setSelectedHospital] = useState(id || searchParams.get('hospital') || '')
  const [treatmentType, setTreatmentType] = useState('')
  const [otherTreatment, setOtherTreatment] = useState('')
  const [preferredDateFrom, setPreferredDateFrom] = useState('')
  const [preferredDateTo, setPreferredDateTo] = useState('')
  const [budgetRange, setBudgetRange] = useState('')
  const [specialRequirements, setSpecialRequirements] = useState('')
  const [documents, setDocuments] = useState<Document[]>([])
  const [showSuccess, setShowSuccess] = useState(false)

  // Get hospital and patient data for display
  const selectedHospitalData = hospitals.find((h: any) => h.id === selectedHospital)
  const selectedPatientData = patients.find((p: any) => p.id === selectedPatient)

  // Handle file upload (mock)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) {
      const newDocs: Document[] = Array.from(files).map((file, index) => ({
        id: `doc-${Date.now()}-${index}`,
        name: file.name,
        size: `${(file.size / 1024).toFixed(1)} KB`,
        type: file.type.split('/')[1]?.toUpperCase() || 'FILE',
      }))
      setDocuments((prev) => [...prev, ...newDocs])
    }
  }

  const removeDocument = (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId))
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      // Build inquiry message
      const treatmentName = treatmentType === 'Other' ? otherTreatment : treatmentType
      const message = `
Treatment Inquiry:
- Treatment Type: ${treatmentName}
- Preferred Date: ${preferredDateFrom}${preferredDateTo ? ` to ${preferredDateTo}` : ''}
- Budget Range: ${budgetRange}
${specialRequirements ? `- Special Requirements: ${specialRequirements}` : ''}
${documents.length > 0 ? `- Attached Documents: ${documents.length} file(s)` : ''}
      `.trim()

      await sendInquiry.mutateAsync({
        hospitalId: selectedHospital,
        patientId: selectedPatient,
        message,
      })

      setShowSuccess(true)

      // Redirect after success
      setTimeout(() => {
        navigate('/hospitals')
      }, 2000)
    } catch (error) {
      toast.error('Failed to send inquiry. Please try again.')
    }
  }

  // Validation
  const isFormValid =
    selectedPatient &&
    selectedHospital &&
    treatmentType &&
    (treatmentType !== 'Other' || otherTreatment) &&
    preferredDateFrom &&
    budgetRange

  if (showSuccess) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <Send className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="mt-4 text-xl font-semibold">Inquiry Sent Successfully!</h2>
            <p className="mt-2 text-muted-foreground">
              Your treatment inquiry has been sent to {selectedHospitalData?.name}. They typically
              respond within 24-48 hours.
            </p>
            <Button onClick={() => navigate('/hospitals')} className="mt-6">
              Back to Hospitals
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Back Button */}
      <Button
        variant="ghost"
        onClick={() => navigate(id ? `/hospitals/${id}` : '/hospitals')}
        className="gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        {id ? 'Back to Hospital Profile' : 'Back to Hospitals'}
      </Button>

      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Send Treatment Inquiry</h1>
        <p className="text-muted-foreground">
          Submit a treatment inquiry to receive a personalized quote and treatment plan
        </p>
      </div>

      {/* Inquiry Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Patient Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="h-5 w-5 text-primary" />
              Patient Information
            </CardTitle>
            <CardDescription>Select the patient for this treatment inquiry</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedPatient} onValueChange={setSelectedPatient}>
              <SelectTrigger>
                <SelectValue placeholder="Select a patient" />
              </SelectTrigger>
              <SelectContent>
                {patients.map((patient: any) => (
                  <SelectItem key={patient.id} value={patient.id}>
                    <div className="flex items-center gap-2">
                      <span>{patient.name}</span>
                      <span className="text-muted-foreground">
                        ({patient.age || 'N/A'}y, {patient.gender || 'N/A'}, {patient.country || 'N/A'})
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedPatientData && (
              <div className="mt-4 flex items-center gap-4 rounded-lg bg-muted/50 p-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{selectedPatientData.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedPatientData.age || 'N/A'} years old | {selectedPatientData.gender || 'N/A'} |{' '}
                    {selectedPatientData.country || selectedPatientData.nationality || 'N/A'}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Hospital Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Building2 className="h-5 w-5 text-primary" />
              Hospital Selection
            </CardTitle>
            <CardDescription>Choose the hospital for this treatment inquiry</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedHospital} onValueChange={setSelectedHospital}>
              <SelectTrigger>
                <SelectValue placeholder="Select a hospital" />
              </SelectTrigger>
              <SelectContent>
                {hospitals.map((hospital: any) => (
                  <SelectItem key={hospital.id} value={hospital.id}>
                    <div className="flex items-center gap-2">
                      <span>{hospital.name}</span>
                      <span className="text-muted-foreground">({hospital.location?.city}, {hospital.location?.country})</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedHospitalData && (
              <div className="mt-4 flex items-center gap-4 rounded-lg bg-muted/50 p-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{selectedHospitalData.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedHospitalData.location?.city}, {selectedHospitalData.location?.country}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Treatment Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Stethoscope className="h-5 w-5 text-primary" />
              Treatment Details
            </CardTitle>
            <CardDescription>Specify the type of treatment required</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium">Treatment Type *</label>
              <Select value={treatmentType} onValueChange={setTreatmentType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select treatment type" />
                </SelectTrigger>
                <SelectContent>
                  {treatmentTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {treatmentType === 'Other' && (
              <div>
                <label className="mb-2 block text-sm font-medium">Specify Treatment *</label>
                <Input
                  value={otherTreatment}
                  onChange={(e) => setOtherTreatment(e.target.value)}
                  placeholder="Please describe the treatment needed"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Preferred Dates */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="h-5 w-5 text-primary" />
              Preferred Dates
            </CardTitle>
            <CardDescription>When would the patient prefer to travel?</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">From Date *</label>
                <Input
                  type="date"
                  value={preferredDateFrom}
                  onChange={(e) => setPreferredDateFrom(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">To Date (Optional)</label>
                <Input
                  type="date"
                  value={preferredDateTo}
                  onChange={(e) => setPreferredDateTo(e.target.value)}
                  min={preferredDateFrom || new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Budget Range */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <DollarSign className="h-5 w-5 text-primary" />
              Budget Range
            </CardTitle>
            <CardDescription>Estimated budget for the treatment</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={budgetRange} onValueChange={setBudgetRange}>
              <SelectTrigger>
                <SelectValue placeholder="Select budget range" />
              </SelectTrigger>
              <SelectContent>
                {budgetRanges.map((range) => (
                  <SelectItem key={range} value={range}>
                    {range}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Special Requirements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-primary" />
              Special Requirements
            </CardTitle>
            <CardDescription>Any special needs or additional information</CardDescription>
          </CardHeader>
          <CardContent>
            <textarea
              className="min-h-[120px] w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              placeholder="E.g., dietary requirements, mobility assistance, language preferences, companion accommodation, etc."
              value={specialRequirements}
              onChange={(e) => setSpecialRequirements(e.target.value)}
            />
          </CardContent>
        </Card>

        {/* Document Upload */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Upload className="h-5 w-5 text-primary" />
              Patient Documents
            </CardTitle>
            <CardDescription>
              Upload medical records, test reports, or other relevant documents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border-2 border-dashed p-6 text-center">
              <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">
                Drag and drop files here, or click to browse
              </p>
              <input
                type="file"
                multiple
                className="hidden"
                id="file-upload"
                onChange={handleFileUpload}
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              />
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => document.getElementById('file-upload')?.click()}
              >
                Choose Files
              </Button>
              <p className="mt-2 text-xs text-muted-foreground">
                Supported formats: PDF, JPG, PNG, DOC (Max 10MB each)
              </p>
            </div>

            {documents.length > 0 && (
              <div className="mt-4 space-y-2">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between rounded-lg bg-muted/50 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant="outline">{doc.type}</Badge>
                      <div>
                        <p className="text-sm font-medium">{doc.name}</p>
                        <p className="text-xs text-muted-foreground">{doc.size}</p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeDocument(doc.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Validation Warning */}
        {!isFormValid && (
          <div className="flex items-center gap-2 rounded-lg bg-yellow-50 p-4 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200">
            <AlertCircle className="h-5 w-5" />
            <p className="text-sm">Please fill in all required fields marked with *</p>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(id ? `/hospitals/${id}` : '/hospitals')}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button type="submit" disabled={!isFormValid || sendInquiry.isPending} className="flex-1 gap-2">
            {sendInquiry.isPending ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send Inquiry
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
