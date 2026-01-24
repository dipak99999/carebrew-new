import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  User,
  Stethoscope,
  Plane,
  Phone,
  Save,
  Loader2,
} from 'lucide-react'
import { useCreatePatient } from '@/hooks/usePatients'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'

// Types
interface FormData {
  // Personal Information
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth: string
  gender: string
  nationality: string
  passportNumber: string
  passportExpiry: string
  address: string
  city: string
  country: string

  // Medical Information
  chiefComplaint: string
  medicalHistory: string
  currentMedications: string
  allergies: string
  previousSurgeries: string
  preferredTreatmentType: string

  // Travel Preferences
  preferredDepartureCity: string
  preferredDepartureDate: string
  returnDateFlexibility: string
  accommodationType: string
  specialRequirements: string
  companionCount: string

  // Emergency Contact
  emergencyName: string
  emergencyRelationship: string
  emergencyPhone: string
  emergencyEmail: string
}

interface FormErrors {
  [key: string]: string
}

const initialFormData: FormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  gender: '',
  nationality: '',
  passportNumber: '',
  passportExpiry: '',
  address: '',
  city: '',
  country: '',
  chiefComplaint: '',
  medicalHistory: '',
  currentMedications: '',
  allergies: '',
  previousSurgeries: '',
  preferredTreatmentType: '',
  preferredDepartureCity: '',
  preferredDepartureDate: '',
  returnDateFlexibility: '',
  accommodationType: '',
  specialRequirements: '',
  companionCount: '',
  emergencyName: '',
  emergencyRelationship: '',
  emergencyPhone: '',
  emergencyEmail: '',
}

const nationalities = [
  'United States',
  'United Kingdom',
  'United Arab Emirates',
  'Saudi Arabia',
  'India',
  'Nigeria',
  'Kenya',
  'South Africa',
  'Germany',
  'France',
  'Canada',
  'Australia',
]

const treatmentTypes = [
  'Cardiac Surgery',
  'Oncology',
  'Orthopedics',
  'Fertility Treatment',
  'Neurology',
  'Dental Surgery',
  'Eye Surgery',
  'Cosmetic Surgery',
  'General Surgery',
  'Transplant',
]

const accommodationTypes = [
  '5-Star Hotel',
  '4-Star Hotel',
  '3-Star Hotel',
  'Serviced Apartment',
  'Hospital Accommodation',
  'No Preference',
]

export default function AddPatient() {
  const navigate = useNavigate()
  const createPatient = useCreatePatient()
  const [activeTab, setActiveTab] = useState('personal')
  const [formData, setFormData] = useState<FormData>(initialFormData)
  const [errors, setErrors] = useState<FormErrors>({})

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  const validatePersonalInfo = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required'
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required'
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format'
    }
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required'
    if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required'
    if (!formData.gender) newErrors.gender = 'Gender is required'
    if (!formData.nationality) newErrors.nationality = 'Nationality is required'
    if (!formData.passportNumber.trim()) newErrors.passportNumber = 'Passport number is required'
    if (!formData.passportExpiry) newErrors.passportExpiry = 'Passport expiry date is required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateMedicalInfo = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.chiefComplaint.trim()) {
      newErrors.chiefComplaint = 'Chief complaint is required'
    }
    if (!formData.preferredTreatmentType) {
      newErrors.preferredTreatmentType = 'Treatment type is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateEmergencyContact = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.emergencyName.trim()) newErrors.emergencyName = 'Emergency contact name is required'
    if (!formData.emergencyRelationship.trim()) {
      newErrors.emergencyRelationship = 'Relationship is required'
    }
    if (!formData.emergencyPhone.trim()) newErrors.emergencyPhone = 'Phone number is required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNextTab = () => {
    let isValid = true

    if (activeTab === 'personal') {
      isValid = validatePersonalInfo()
      if (isValid) setActiveTab('medical')
    } else if (activeTab === 'medical') {
      isValid = validateMedicalInfo()
      if (isValid) setActiveTab('travel')
    } else if (activeTab === 'travel') {
      setActiveTab('emergency')
    }
  }

  const handlePrevTab = () => {
    if (activeTab === 'medical') setActiveTab('personal')
    else if (activeTab === 'travel') setActiveTab('medical')
    else if (activeTab === 'emergency') setActiveTab('travel')
  }

  const handleSubmit = async () => {
    if (!validateEmergencyContact()) return

    try {
      await createPatient.mutateAsync({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        nationality: formData.nationality,
        passportNumber: formData.passportNumber,
        passportExpiry: formData.passportExpiry,
        address: formData.address,
        city: formData.city,
        country: formData.country,
        chiefComplaint: formData.chiefComplaint,
        medicalHistory: formData.medicalHistory,
        currentMedications: formData.currentMedications,
        allergies: formData.allergies,
        previousSurgeries: formData.previousSurgeries,
        preferredTreatmentType: formData.preferredTreatmentType,
        preferredDepartureCity: formData.preferredDepartureCity,
        preferredDepartureDate: formData.preferredDepartureDate,
        returnDateFlexibility: formData.returnDateFlexibility,
        accommodationType: formData.accommodationType,
        specialRequirements: formData.specialRequirements,
        companionCount: formData.companionCount,
        emergencyContact: {
          name: formData.emergencyName,
          relationship: formData.emergencyRelationship,
          phone: formData.emergencyPhone,
          email: formData.emergencyEmail,
        },
      })
      navigate('/patients')
    } catch (error) {
      // Error is handled by the useCreatePatient hook
      console.error('Failed to create patient:', error)
    }
  }

  const InputField = ({
    label,
    field,
    type = 'text',
    placeholder,
    required = false,
  }: {
    label: string
    field: keyof FormData
    type?: string
    placeholder?: string
    required?: boolean
  }) => (
    <div className="space-y-2">
      <label className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </label>
      <Input
        type={type}
        value={formData[field]}
        onChange={(e) => handleInputChange(field, e.target.value)}
        placeholder={placeholder}
        className={errors[field] ? 'border-destructive' : ''}
      />
      {errors[field] && (
        <p className="text-sm text-destructive">{errors[field]}</p>
      )}
    </div>
  )

  const TextAreaField = ({
    label,
    field,
    placeholder,
    required = false,
    rows = 3,
  }: {
    label: string
    field: keyof FormData
    placeholder?: string
    required?: boolean
    rows?: number
  }) => (
    <div className="space-y-2">
      <label className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </label>
      <textarea
        value={formData[field]}
        onChange={(e) => handleInputChange(field, e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className={`flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
          errors[field] ? 'border-destructive' : ''
        }`}
      />
      {errors[field] && (
        <p className="text-sm text-destructive">{errors[field]}</p>
      )}
    </div>
  )

  const SelectField = ({
    label,
    field,
    options,
    placeholder,
    required = false,
  }: {
    label: string
    field: keyof FormData
    options: string[]
    placeholder?: string
    required?: boolean
  }) => (
    <div className="space-y-2">
      <label className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </label>
      <Select value={formData[field]} onValueChange={(value) => handleInputChange(field, value)}>
        <SelectTrigger className={errors[field] ? 'border-destructive' : ''}>
          <SelectValue placeholder={placeholder || `Select ${label.toLowerCase()}`} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {errors[field] && (
        <p className="text-sm text-destructive">{errors[field]}</p>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/patients">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Add New Patient</h1>
          <p className="text-muted-foreground">
            Register a new patient for medical tourism services
          </p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <CardHeader>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="personal" className="gap-2">
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Personal</span>
              </TabsTrigger>
              <TabsTrigger value="medical" className="gap-2">
                <Stethoscope className="h-4 w-4" />
                <span className="hidden sm:inline">Medical</span>
              </TabsTrigger>
              <TabsTrigger value="travel" className="gap-2">
                <Plane className="h-4 w-4" />
                <span className="hidden sm:inline">Travel</span>
              </TabsTrigger>
              <TabsTrigger value="emergency" className="gap-2">
                <Phone className="h-4 w-4" />
                <span className="hidden sm:inline">Emergency</span>
              </TabsTrigger>
            </TabsList>
          </CardHeader>

          <CardContent>
            {/* Personal Information */}
            <TabsContent value="personal" className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-1">Personal Information</h3>
                <p className="text-sm text-muted-foreground">
                  Basic patient details and identification
                </p>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField label="First Name" field="firstName" placeholder="John" required />
                <InputField label="Last Name" field="lastName" placeholder="Doe" required />
                <InputField label="Email Address" field="email" type="email" placeholder="john.doe@example.com" required />
                <InputField label="Phone Number" field="phone" type="tel" placeholder="+1 555 123 4567" required />
                <InputField label="Date of Birth" field="dateOfBirth" type="date" required />
                <SelectField
                  label="Gender"
                  field="gender"
                  options={['Male', 'Female', 'Other', 'Prefer not to say']}
                  required
                />
                <SelectField
                  label="Nationality"
                  field="nationality"
                  options={nationalities}
                  required
                />
                <InputField label="Passport Number" field="passportNumber" placeholder="AB1234567" required />
                <InputField label="Passport Expiry Date" field="passportExpiry" type="date" required />
              </div>

              <Separator />

              <div>
                <h4 className="font-medium mb-4">Address Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <InputField label="Street Address" field="address" placeholder="123 Main Street, Apt 4B" />
                  </div>
                  <InputField label="City" field="city" placeholder="New York" />
                  <SelectField label="Country" field="country" options={nationalities} />
                </div>
              </div>
            </TabsContent>

            {/* Medical Information */}
            <TabsContent value="medical" className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-1">Medical Information</h3>
                <p className="text-sm text-muted-foreground">
                  Medical history and treatment requirements
                </p>
              </div>

              <Separator />

              <div className="space-y-4">
                <TextAreaField
                  label="Chief Complaint"
                  field="chiefComplaint"
                  placeholder="Describe the primary medical concern or reason for seeking treatment..."
                  required
                  rows={4}
                />

                <SelectField
                  label="Preferred Treatment Type"
                  field="preferredTreatmentType"
                  options={treatmentTypes}
                  required
                />

                <TextAreaField
                  label="Medical History"
                  field="medicalHistory"
                  placeholder="Include past diagnoses, chronic conditions, hospitalizations..."
                  rows={4}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TextAreaField
                    label="Current Medications"
                    field="currentMedications"
                    placeholder="List all current medications with dosages..."
                  />
                  <TextAreaField
                    label="Known Allergies"
                    field="allergies"
                    placeholder="Drug allergies, food allergies, etc..."
                  />
                </div>

                <TextAreaField
                  label="Previous Surgeries"
                  field="previousSurgeries"
                  placeholder="List any previous surgical procedures with dates..."
                />
              </div>
            </TabsContent>

            {/* Travel Preferences */}
            <TabsContent value="travel" className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-1">Travel Preferences</h3>
                <p className="text-sm text-muted-foreground">
                  Flight, accommodation, and travel requirements
                </p>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Preferred Departure City"
                  field="preferredDepartureCity"
                  placeholder="e.g., London, Dubai, Lagos"
                />
                <InputField
                  label="Preferred Departure Date"
                  field="preferredDepartureDate"
                  type="date"
                />
                <SelectField
                  label="Return Date Flexibility"
                  field="returnDateFlexibility"
                  options={['Flexible', '1-2 weeks', '3-4 weeks', '1-2 months', 'Open-ended']}
                />
                <SelectField
                  label="Accommodation Preference"
                  field="accommodationType"
                  options={accommodationTypes}
                />
                <SelectField
                  label="Number of Companions"
                  field="companionCount"
                  options={['0', '1', '2', '3', '4+']}
                />
              </div>

              <TextAreaField
                label="Special Requirements"
                field="specialRequirements"
                placeholder="Wheelchair assistance, dietary requirements, interpreter needs, etc..."
                rows={4}
              />
            </TabsContent>

            {/* Emergency Contact */}
            <TabsContent value="emergency" className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-1">Emergency Contact</h3>
                <p className="text-sm text-muted-foreground">
                  Person to contact in case of emergency
                </p>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Full Name"
                  field="emergencyName"
                  placeholder="Jane Doe"
                  required
                />
                <SelectField
                  label="Relationship"
                  field="emergencyRelationship"
                  options={['Spouse', 'Parent', 'Child', 'Sibling', 'Friend', 'Other']}
                  required
                />
                <InputField
                  label="Phone Number"
                  field="emergencyPhone"
                  type="tel"
                  placeholder="+1 555 987 6543"
                  required
                />
                <InputField
                  label="Email Address"
                  field="emergencyEmail"
                  type="email"
                  placeholder="jane.doe@example.com"
                />
              </div>

              <Card className="bg-muted/50">
                <CardHeader>
                  <CardTitle className="text-base">Ready to Submit?</CardTitle>
                  <CardDescription>
                    Please review all the information before submitting. You can go back to previous sections to make changes.
                  </CardDescription>
                </CardHeader>
              </Card>
            </TabsContent>

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6 mt-6 border-t">
              <Button
                variant="outline"
                onClick={handlePrevTab}
                disabled={activeTab === 'personal'}
              >
                Previous
              </Button>

              {activeTab !== 'emergency' ? (
                <Button onClick={handleNextTab}>
                  Continue
                </Button>
              ) : (
                <Button onClick={handleSubmit} disabled={createPatient.isPending}>
                  {createPatient.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Patient
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Tabs>
      </Card>
    </div>
  )
}
