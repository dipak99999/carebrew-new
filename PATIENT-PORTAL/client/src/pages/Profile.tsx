import { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { cn, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  Edit,
  Camera,
  CheckCircle,
  AlertCircle,
  FileText,
  Heart,
  ChevronRight,
  Link as LinkIcon,
  Star,
  Award,
  Trophy,
  Rocket,
  Activity,
  Clock,
  QrCode,
  Download,
  Share2,
  Copy,
  MailCheck,
  PhoneCall,
  ShieldCheck,
  ExternalLink,
  Check,
  Plus,
  Trash2,
  Home,
  Building2,
  Stethoscope,
  Pill,
  Syringe,
  Droplets,
  Dna,
  Eye,
  ClipboardList,
  FileCheck,
  ShieldAlert,
  Lock,
  Unlock,
  ToggleLeft,
  ToggleRight,
  Bell,
  BellOff,
  Database,
  Share,
  UserCheck,
  Fingerprint,
  History,
  AlertTriangle,
  Info,
  Sparkles,
  Verified,
  HeartPulse,
  Weight,
  Ruler,
  Thermometer,
  Waves,
} from 'lucide-react'
import { profileService } from '@/services/profile.service'
import { addressService, Address, AddressType, CreateAddressDto } from '@/services/address.service'
import { toast } from 'sonner'

// Consent Preferences Interface
interface ConsentPreference {
  id: string
  category: string
  title: string
  description: string
  enabled: boolean
  required: boolean
  lastUpdated?: string
}

// Medical Profile Interface
interface MedicalCondition {
  id: string
  name: string
  diagnosedDate: string
  status: 'active' | 'managed' | 'resolved'
  notes?: string
}

interface Allergy {
  id: string
  allergen: string
  severity: 'mild' | 'moderate' | 'severe'
  reaction: string
}

interface MedicalProfile {
  bloodType: string
  height: number
  weight: number
  bmi: number
  conditions: MedicalCondition[]
  allergies: Allergy[]
  medications: string[]
  surgeries: string[]
  familyHistory: string[]
}

// Mock consent preferences
const initialConsentPreferences: ConsentPreference[] = [
  {
    id: 'data_collection',
    category: 'Data Collection',
    title: 'Health Data Collection',
    description: 'Allow collection of health metrics and medical records for treatment purposes',
    enabled: true,
    required: true,
    lastUpdated: '2024-01-15T10:00:00Z',
  },
  {
    id: 'data_sharing_providers',
    category: 'Data Sharing',
    title: 'Share with Healthcare Providers',
    description: 'Share your health data with doctors and hospitals for treatment coordination',
    enabled: true,
    required: false,
    lastUpdated: '2024-01-15T10:00:00Z',
  },
  {
    id: 'data_sharing_research',
    category: 'Data Sharing',
    title: 'Research Participation',
    description: 'Allow anonymized data to be used for medical research',
    enabled: false,
    required: false,
  },
  {
    id: 'marketing',
    category: 'Communications',
    title: 'Marketing Communications',
    description: 'Receive promotional emails and offers',
    enabled: false,
    required: false,
  },
  {
    id: 'notifications',
    category: 'Communications',
    title: 'Health Notifications',
    description: 'Receive reminders for appointments, medications, and health updates',
    enabled: true,
    required: false,
    lastUpdated: '2024-01-10T14:30:00Z',
  },
  {
    id: 'third_party',
    category: 'Third Party',
    title: 'Third Party Integrations',
    description: 'Allow integration with third-party health apps and devices',
    enabled: true,
    required: false,
  },
  {
    id: 'analytics',
    category: 'Analytics',
    title: 'Usage Analytics',
    description: 'Help improve the app by sharing anonymous usage data',
    enabled: true,
    required: false,
  },
]

// Mock medical profile
const initialMedicalProfile: MedicalProfile = {
  bloodType: 'O+',
  height: 175,
  weight: 72,
  bmi: 23.5,
  conditions: [
    { id: '1', name: 'Hypertension', diagnosedDate: '2020-03-15', status: 'managed', notes: 'Controlled with medication' },
    { id: '2', name: 'Type 2 Diabetes', diagnosedDate: '2021-08-20', status: 'managed', notes: 'Diet controlled' },
  ],
  allergies: [
    { id: '1', allergen: 'Penicillin', severity: 'severe', reaction: 'Anaphylaxis' },
    { id: '2', allergen: 'Peanuts', severity: 'moderate', reaction: 'Hives, swelling' },
  ],
  medications: ['Metformin 500mg', 'Lisinopril 10mg', 'Aspirin 75mg'],
  surgeries: ['Appendectomy (2015)', 'Knee Arthroscopy (2019)'],
  familyHistory: ['Heart Disease (Father)', 'Diabetes (Mother)', 'Breast Cancer (Grandmother)'],
}

// Achievement icon mapping
const achievementIcons: Record<string, any> = {
  star: Star,
  award: Award,
  trophy: Trophy,
  rocket: Rocket,
  'mail-check': MailCheck,
  'phone-check': PhoneCall,
  'shield-check': ShieldCheck,
}

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false)
  const [profile, setProfile] = useState<any>(null)
  const [formData, setFormData] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showQRCode, setShowQRCode] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)
  const [addresses, setAddresses] = useState<Address[]>([])
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [editingAddress, setEditingAddress] = useState<Address | null>(null)
  const [addressForm, setAddressForm] = useState<CreateAddressDto>({
    street: '',
    apartment: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    type: AddressType.HOME,
    isDefault: false,
  })
  const [savingAddress, setSavingAddress] = useState(false)
  const [consentPreferences, setConsentPreferences] = useState(initialConsentPreferences)
  const [medicalProfile] = useState<MedicalProfile>(initialMedicalProfile)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const qrCodeRef = useRef<HTMLDivElement>(null)

  // Toggle consent preference
  const handleToggleConsent = (id: string) => {
    const pref = consentPreferences.find(p => p.id === id)
    if (pref?.required) {
      toast.error('This consent is required and cannot be disabled')
      return
    }
    setConsentPreferences(prev => prev.map(p =>
      p.id === id ? { ...p, enabled: !p.enabled, lastUpdated: new Date().toISOString() } : p
    ))
    toast.success('Consent preference updated')
  }

  useEffect(() => {
    loadProfile()
    loadAddresses()
  }, [])

  const loadProfile = async () => {
    try {
      setLoading(true)
      const data = await profileService.getProfile()
      setProfile(data)
      setFormData(data)
    } catch (error: any) {
      console.error('Failed to load profile:', error)
      toast.error('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const loadAddresses = async () => {
    try {
      const data = await addressService.getAll()
      setAddresses(data)
    } catch (error: any) {
      console.error('Failed to load addresses:', error)
    }
  }

  const resetAddressForm = () => {
    setAddressForm({
      street: '',
      apartment: '',
      city: '',
      state: '',
      country: '',
      zipCode: '',
      type: AddressType.HOME,
      isDefault: false,
    })
    setEditingAddress(null)
    setShowAddressForm(false)
  }

  const handleAddressSubmit = async () => {
    if (!addressForm.street || !addressForm.city || !addressForm.country || !addressForm.zipCode) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      setSavingAddress(true)
      if (editingAddress !== null) {
        await addressService.update(editingAddress.index, addressForm)
        toast.success('Address updated successfully')
      } else {
        await addressService.create(addressForm)
        toast.success('Address added successfully')
      }
      await loadAddresses()
      resetAddressForm()
    } catch (error: any) {
      console.error('Failed to save address:', error)
      toast.error('Failed to save address')
    } finally {
      setSavingAddress(false)
    }
  }

  const handleEditAddress = (address: Address) => {
    setAddressForm({
      street: address.street,
      apartment: address.apartment || '',
      city: address.city,
      state: address.state || '',
      country: address.country,
      zipCode: address.zipCode,
      type: address.type,
      isDefault: address.isDefault,
    })
    setEditingAddress(address)
    setShowAddressForm(true)
  }

  const handleDeleteAddress = async (index: number) => {
    if (!confirm('Are you sure you want to delete this address?')) return

    try {
      await addressService.delete(index)
      toast.success('Address deleted successfully')
      await loadAddresses()
    } catch (error: any) {
      console.error('Failed to delete address:', error)
      toast.error('Failed to delete address')
    }
  }

  const handleSetDefaultAddress = async (index: number) => {
    try {
      await addressService.setDefault(index)
      toast.success('Default address updated')
      await loadAddresses()
    } catch (error: any) {
      console.error('Failed to set default address:', error)
      toast.error('Failed to update default address')
    }
  }

  const getAddressTypeIcon = (type: AddressType) => {
    switch (type) {
      case AddressType.HOME:
        return Home
      case AddressType.WORK:
        return Building2
      default:
        return MapPin
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      // Transform nested objects to flat structure for API
      const updateData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        nationality: formData.nationality,
        passportNumber: formData.passportNumber,
        address: formData.address?.street,
        city: formData.address?.city,
        state: formData.address?.state,
        country: formData.address?.country,
        postalCode: formData.address?.zipCode,
        emergencyContactName: formData.emergencyContact?.name,
        emergencyContactPhone: formData.emergencyContact?.phone,
        emergencyContactRelation: formData.emergencyContact?.relationship,
      }
      const updatedProfile = await profileService.updateProfile(updateData)
      setProfile(updatedProfile)
      setFormData(updatedProfile)
      setIsEditing(false)
      toast.success('Profile updated successfully')
    } catch (error: any) {
      console.error('Failed to update profile:', error)
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }))
  }

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const result = await profileService.uploadAvatar(file)
      setProfile((prev: any) => ({ ...prev, avatar: result.avatar }))
      toast.success('Profile photo updated!')
    } catch (error) {
      toast.error('Failed to upload photo')
    }
  }

  const getProfileUrl = useCallback(() => {
    return `${window.location.origin}/profile/share/${profile?.id}`
  }, [profile?.id])

  const copyProfileLink = async () => {
    try {
      await navigator.clipboard.writeText(getProfileUrl())
      setLinkCopied(true)
      toast.success('Profile link copied to clipboard!')
      setTimeout(() => setLinkCopied(false), 2000)
    } catch (error) {
      toast.error('Failed to copy link')
    }
  }

  const downloadQRCode = () => {
    const svg = qrCodeRef.current?.querySelector('svg')
    if (!svg) {
      toast.error('QR code not found')
      return
    }

    // Create a canvas to convert SVG to PNG
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const svgData = new XMLSerializer().serializeToString(svg)
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)

    const img = new Image()
    img.onload = () => {
      canvas.width = 300
      canvas.height = 300

      // White background
      ctx!.fillStyle = 'white'
      ctx!.fillRect(0, 0, canvas.width, canvas.height)

      // Draw QR code centered
      const padding = 20
      ctx!.drawImage(img, padding, padding, canvas.width - padding * 2, canvas.height - padding * 2)

      // Download
      const pngUrl = canvas.toDataURL('image/png')
      const downloadLink = document.createElement('a')
      downloadLink.href = pngUrl
      downloadLink.download = `carebrew-profile-${profile?.firstName}-${profile?.lastName}.png`
      document.body.appendChild(downloadLink)
      downloadLink.click()
      document.body.removeChild(downloadLink)
      URL.revokeObjectURL(url)

      toast.success('QR code downloaded!')
    }
    img.src = url
  }

  const shareProfile = async () => {
    const shareData = {
      title: `${profile?.firstName} ${profile?.lastName} - CareBrew+ Profile`,
      text: `View my health profile on CareBrew+`,
      url: getProfileUrl(),
    }

    try {
      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData)
        toast.success('Shared successfully!')
      } else {
        // Fallback to copy link
        await copyProfileLink()
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        // User didn't cancel, so copy to clipboard as fallback
        await copyProfileLink()
      }
    }
  }

  const getInitials = () => {
    const first = profile?.firstName?.[0] || ''
    const last = profile?.lastName?.[0] || ''
    return `${first}${last}`.toUpperCase() || 'U'
  }

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500'
    if (score >= 60) return 'text-yellow-500'
    if (score >= 40) return 'text-orange-500'
    return 'text-red-500'
  }

  const getHealthScoreGradient = (score: number) => {
    if (score >= 80) return 'from-green-500 to-emerald-500'
    if (score >= 60) return 'from-yellow-500 to-orange-400'
    if (score >= 40) return 'from-orange-500 to-red-400'
    return 'from-red-500 to-red-600'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <AlertCircle className="h-16 w-16 text-muted-foreground mb-4" />
        <p className="text-lg font-medium">Profile not found</p>
        <p className="text-muted-foreground">Please try logging in again</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500/10 via-primary/5 to-background border border-indigo-500/20 p-6 md:p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-500/20">
                <User className="h-6 w-6 text-indigo-500" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-indigo-500 to-primary bg-clip-text text-transparent">
                My Profile
              </h1>
            </div>
            <p className="text-muted-foreground max-w-md">
              Manage your personal information, medical profile, and consent preferences in one place.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setShowQRCode(!showQRCode)}
              title="Show QR Code"
            >
              <QrCode className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={shareProfile}
              title="Share Profile"
            >
              {linkCopied ? <Check className="h-4 w-4 text-green-500" /> : <Share2 className="h-4 w-4" />}
            </Button>
            <Button
              variant={isEditing ? 'default' : 'outline'}
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
              disabled={saving}
              className={isEditing ? "bg-gradient-to-r from-indigo-500 to-primary" : ""}
            >
              {saving ? (
                <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
              ) : isEditing ? (
                <CheckCircle className="h-4 w-4 mr-2" />
              ) : (
                <Edit className="h-4 w-4 mr-2" />
              )}
              {isEditing ? 'Save Changes' : 'Edit Profile'}
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="relative grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-indigo-500/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-indigo-500/10">
                <CheckCircle className="h-4 w-4 text-indigo-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{profile?.profileCompletion || 0}%</p>
                <p className="text-xs text-muted-foreground">Profile Complete</p>
              </div>
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-emerald-500/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <HeartPulse className="h-4 w-4 text-emerald-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{profile?.healthScore || 0}</p>
                <p className="text-xs text-muted-foreground">Health Score</p>
              </div>
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-blue-500/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <ShieldCheck className="h-4 w-4 text-blue-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{consentPreferences.filter(c => c.enabled).length}/{consentPreferences.length}</p>
                <p className="text-xs text-muted-foreground">Consents Active</p>
              </div>
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-amber-500/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Trophy className="h-4 w-4 text-amber-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{profile?.achievements?.length || 0}</p>
                <p className="text-xs text-muted-foreground">Achievements</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* QR Code Modal */}
      {showQRCode && (
        <div className="card-dashboard p-6 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <QrCode className="h-5 w-5 text-primary" />
              Share Your Profile
            </h3>
            <Button variant="ghost" size="icon" onClick={() => setShowQRCode(false)}>
              <span className="text-xl">×</span>
            </Button>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* QR Code */}
            <div ref={qrCodeRef} className="bg-white p-4 rounded-xl shadow-lg">
              <QRCodeSVG
                value={getProfileUrl()}
                size={160}
                level="H"
                includeMargin={true}
                fgColor="#0F1D18"
                bgColor="#FFFFFF"
                imageSettings={{
                  src: '/carebrew-icon.png',
                  height: 30,
                  width: 30,
                  excavate: true,
                }}
              />
            </div>

            {/* Share Options */}
            <div className="flex-1 space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">
                  Scan this QR code to view your public health profile or share it with healthcare providers.
                </p>
                <p className="text-xs text-muted-foreground/70">
                  Your shared profile will only show publicly safe information.
                </p>
              </div>

              {/* Profile URL */}
              <div className="flex items-center gap-2 p-3 rounded-lg bg-[#192A23] border border-[#2a3f35]">
                <LinkIcon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm text-muted-foreground truncate flex-1">
                  {getProfileUrl()}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={copyProfileLink}
                  className="flex-shrink-0"
                >
                  {linkCopied ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={copyProfileLink}>
                  {linkCopied ? (
                    <>
                      <Check className="h-4 w-4 mr-2 text-green-500" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy Link
                    </>
                  )}
                </Button>
                <Button variant="outline" size="sm" onClick={downloadQRCode}>
                  <Download className="h-4 w-4 mr-2" />
                  Download QR
                </Button>
                <Button variant="outline" size="sm" onClick={shareProfile}>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Profile Header Card with Health Score */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Profile Card */}
        <div className="lg:col-span-2 card-dashboard p-6">
          <div className="flex items-start gap-6">
            <div className="relative group">
              <Avatar className="h-24 w-24 ring-4 ring-primary/20">
                <AvatarImage src={profile.avatar} />
                <AvatarFallback className="text-2xl bg-gradient-to-br from-primary to-secondary text-white">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              {isEditing && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                  <Button
                    size="icon"
                    className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-2xl font-bold">
                  {profile.firstName} {profile.lastName}
                </h2>
                {profile.verified && (
                  <Badge variant="default" className="gap-1 bg-primary/20 text-primary border-primary/30">
                    <Shield className="h-3 w-3" />
                    Verified
                  </Badge>
                )}
                {profile.achievements?.find((a: any) => a.id === 'early_adopter') && (
                  <Badge variant="secondary" className="gap-1">
                    <Rocket className="h-3 w-3" />
                    Early Adopter
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                <span className="flex items-center gap-1">
                  <Mail className="h-4 w-4" />
                  {profile.email}
                </span>
                {profile.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    {profile.phone}
                  </span>
                )}
                {profile.age && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {profile.age} years old
                  </span>
                )}
              </div>
              {profile.address?.city && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <MapPin className="h-4 w-4" />
                  <span>{profile.address.city}{profile.address.country ? `, ${profile.address.country}` : ''}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3 text-primary" />
                <span>Member since {formatDate(profile.memberSince)}</span>
              </div>
            </div>
          </div>

          {/* Profile Completion */}
          <div className="mt-6 pt-6 border-t">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Profile Completion</span>
              <span className="text-sm font-bold text-primary">{profile.profileCompletion || 0}%</span>
            </div>
            <Progress value={profile.profileCompletion || 0} className="h-2" />
            {(profile.profileCompletion || 0) < 100 && (
              <p className="text-xs text-muted-foreground mt-2">
                Complete your profile to unlock all features
              </p>
            )}
          </div>
        </div>

        {/* Health Score Card */}
        <div className="card-dashboard p-6 bg-gradient-to-br from-[#192A23] to-[#0F1D18]">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Activity className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">Health Score</h3>
            </div>
            <div className="relative inline-flex items-center justify-center mb-4">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  className="text-[#2a3f35]"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="url(#healthGradient)"
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${((profile.healthScore || 0) / 100) * 352} 352`}
                />
                <defs>
                  <linearGradient id="healthGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#4CAD7C" />
                    <stop offset="100%" stopColor="#2D8B5E" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={cn("text-4xl font-bold", getHealthScoreColor(profile.healthScore || 0))}>
                  {profile.healthScore || 0}
                </span>
                <span className="text-xs text-muted-foreground">out of 100</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">BMI</span>
                <span className="font-medium">{profile.bmi || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Blood Type</span>
                <span className="font-medium">{profile.bloodType || 'N/A'}</span>
              </div>
            </div>
            <Button variant="outline" className="w-full mt-4" asChild>
              <Link to="/profile/medical">
                <Heart className="h-4 w-4 mr-2" />
                View Health Details
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Achievements Section */}
      {profile.achievements && profile.achievements.length > 0 && (
        <div className="card-dashboard p-6">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="h-5 w-5 text-yellow-500" />
            <h3 className="font-semibold">Achievements</h3>
            <Badge variant="secondary">{profile.achievements.length}</Badge>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {profile.achievements.map((achievement: any) => {
              const IconComponent = achievementIcons[achievement.icon] || Star
              return (
                <div
                  key={achievement.id}
                  className="flex flex-col items-center p-4 rounded-lg bg-[#192A23] hover:bg-[#1a3329] transition-colors group cursor-pointer"
                  title={achievement.description}
                >
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <IconComponent className="h-6 w-6 text-primary" />
                  </div>
                  <span className="text-xs font-medium text-center">{achievement.name}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Activity Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card-dashboard p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10">
              <Calendar className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{profile.activityStats?.appointmentsCompleted || 0}</p>
              <p className="text-xs text-muted-foreground">Appointments</p>
            </div>
          </div>
        </div>
        <div className="card-dashboard p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-500/10">
              <FileText className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{profile.activityStats?.documentsUploaded || 0}</p>
              <p className="text-xs text-muted-foreground">Documents</p>
            </div>
          </div>
        </div>
        <div className="card-dashboard p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-500/10">
              <Activity className="h-5 w-5 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{profile.activityStats?.treatmentsActive || 0}</p>
              <p className="text-xs text-muted-foreground">Treatments</p>
            </div>
          </div>
        </div>
        <div className="card-dashboard p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-500/10">
              <Mail className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{profile.activityStats?.messagesExchanged || 0}</p>
              <p className="text-xs text-muted-foreground">Messages</p>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="personal">
        <TabsList className="bg-muted/50 flex-wrap">
          <TabsTrigger value="personal" className="gap-2">
            <User className="h-4 w-4" />
            Personal Info
          </TabsTrigger>
          <TabsTrigger value="medical" className="gap-2">
            <Stethoscope className="h-4 w-4" />
            Medical Profile
          </TabsTrigger>
          <TabsTrigger value="consent" className="gap-2">
            <ShieldCheck className="h-4 w-4" />
            Consent
          </TabsTrigger>
          <TabsTrigger value="address" className="gap-2">
            <MapPin className="h-4 w-4" />
            Address
          </TabsTrigger>
          <TabsTrigger value="emergency" className="gap-2">
            <AlertTriangle className="h-4 w-4" />
            Emergency
          </TabsTrigger>
        </TabsList>

        <TabsContent value="personal" className="mt-6">
          <div className="card-dashboard p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-muted-foreground">First Name</label>
                {isEditing ? (
                  <Input
                    value={formData.firstName || ''}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.firstName || '-'}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Last Name</label>
                {isEditing ? (
                  <Input
                    value={formData.lastName || ''}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.lastName || '-'}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Email</label>
                <div className="flex items-center gap-2 mt-1">
                  <p className="font-medium">{profile.email || '-'}</p>
                  {profile.emailVerified && (
                    <Badge variant="outline" className="text-xs bg-green-500/10 text-green-500 border-green-500/30">
                      Verified
                    </Badge>
                  )}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Phone</label>
                {isEditing ? (
                  <Input
                    value={formData.phone || ''}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="mt-1"
                    placeholder="+1234567890"
                  />
                ) : (
                  <div className="flex items-center gap-2 mt-1">
                    <p className="font-medium">{profile.phone || '-'}</p>
                    {profile.phoneVerified && (
                      <Badge variant="outline" className="text-xs bg-green-500/10 text-green-500 border-green-500/30">
                        Verified
                      </Badge>
                    )}
                  </div>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Date of Birth</label>
                {isEditing ? (
                  <Input
                    type="date"
                    value={formData.dateOfBirth ? new Date(formData.dateOfBirth).toISOString().split('T')[0] : ''}
                    onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">
                    {profile.dateOfBirth ? formatDate(profile.dateOfBirth) : '-'}
                  </p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Gender</label>
                {isEditing ? (
                  <select
                    value={formData.gender || ''}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                    className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer-not-to-say">Prefer not to say</option>
                  </select>
                ) : (
                  <p className="mt-1 font-medium capitalize">{profile.gender || '-'}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Nationality</label>
                {isEditing ? (
                  <Input
                    value={formData.nationality || ''}
                    onChange={(e) => handleInputChange('nationality', e.target.value)}
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.nationality || '-'}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Passport Number</label>
                {isEditing ? (
                  <Input
                    value={formData.passportNumber || ''}
                    onChange={(e) => handleInputChange('passportNumber', e.target.value)}
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.passportNumber || '-'}</p>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Medical Profile Tab */}
        <TabsContent value="medical" className="mt-6 space-y-6">
          {/* Vital Stats */}
          <div className="card-dashboard p-6">
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <div className="p-2 rounded-lg bg-red-500/10">
                <HeartPulse className="h-5 w-5 text-red-500" />
              </div>
              Vital Statistics
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <Droplets className="h-4 w-4 text-red-500" />
                  <span className="text-sm text-muted-foreground">Blood Type</span>
                </div>
                <p className="text-2xl font-bold">{medicalProfile.bloodType}</p>
              </div>
              <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <Ruler className="h-4 w-4 text-blue-500" />
                  <span className="text-sm text-muted-foreground">Height</span>
                </div>
                <p className="text-2xl font-bold">{medicalProfile.height} cm</p>
              </div>
              <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <Weight className="h-4 w-4 text-emerald-500" />
                  <span className="text-sm text-muted-foreground">Weight</span>
                </div>
                <p className="text-2xl font-bold">{medicalProfile.weight} kg</p>
              </div>
              <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/20">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="h-4 w-4 text-purple-500" />
                  <span className="text-sm text-muted-foreground">BMI</span>
                </div>
                <p className="text-2xl font-bold">{medicalProfile.bmi}</p>
              </div>
            </div>
          </div>

          {/* Medical Conditions */}
          <div className="card-dashboard p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <div className="p-2 rounded-lg bg-amber-500/10">
                  <ClipboardList className="h-5 w-5 text-amber-500" />
                </div>
                Medical Conditions
              </h3>
              <Button variant="outline" size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Add Condition
              </Button>
            </div>
            <div className="space-y-3">
              {medicalProfile.conditions.map((condition) => (
                <div key={condition.id} className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "p-2 rounded-lg",
                      condition.status === 'active' ? "bg-red-500/10" :
                      condition.status === 'managed' ? "bg-amber-500/10" : "bg-emerald-500/10"
                    )}>
                      <Stethoscope className={cn(
                        "h-5 w-5",
                        condition.status === 'active' ? "text-red-500" :
                        condition.status === 'managed' ? "text-amber-500" : "text-emerald-500"
                      )} />
                    </div>
                    <div>
                      <p className="font-semibold">{condition.name}</p>
                      <p className="text-sm text-muted-foreground">Diagnosed: {formatDate(condition.diagnosedDate)}</p>
                      {condition.notes && (
                        <p className="text-xs text-muted-foreground mt-1">{condition.notes}</p>
                      )}
                    </div>
                  </div>
                  <Badge className={cn(
                    "capitalize",
                    condition.status === 'active' ? "bg-red-500/10 text-red-500 border-0" :
                    condition.status === 'managed' ? "bg-amber-500/10 text-amber-500 border-0" : "bg-emerald-500/10 text-emerald-500 border-0"
                  )}>
                    {condition.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Allergies */}
          <div className="card-dashboard p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <div className="p-2 rounded-lg bg-red-500/10">
                  <ShieldAlert className="h-5 w-5 text-red-500" />
                </div>
                Allergies
              </h3>
              <Button variant="outline" size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Add Allergy
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {medicalProfile.allergies.map((allergy) => (
                <div key={allergy.id} className={cn(
                  "p-4 rounded-xl border",
                  allergy.severity === 'severe' ? "bg-red-500/5 border-red-500/30" :
                  allergy.severity === 'moderate' ? "bg-amber-500/5 border-amber-500/30" : "bg-muted/30 border-border"
                )}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold">{allergy.allergen}</p>
                    <Badge className={cn(
                      "capitalize",
                      allergy.severity === 'severe' ? "bg-red-500/10 text-red-500 border-0" :
                      allergy.severity === 'moderate' ? "bg-amber-500/10 text-amber-500 border-0" : "bg-muted text-muted-foreground border-0"
                    )}>
                      {allergy.severity}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">Reaction: {allergy.reaction}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Current Medications */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card-dashboard p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <Pill className="h-5 w-5 text-blue-500" />
                </div>
                Current Medications
              </h3>
              <div className="space-y-2">
                {medicalProfile.medications.map((med, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                    <Pill className="h-4 w-4 text-blue-500" />
                    <span>{med}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-dashboard p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <div className="p-2 rounded-lg bg-purple-500/10">
                  <Syringe className="h-5 w-5 text-purple-500" />
                </div>
                Surgical History
              </h3>
              <div className="space-y-2">
                {medicalProfile.surgeries.map((surgery, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                    <Syringe className="h-4 w-4 text-purple-500" />
                    <span>{surgery}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Family History */}
          <div className="card-dashboard p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <div className="p-2 rounded-lg bg-teal-500/10">
                <Dna className="h-5 w-5 text-teal-500" />
              </div>
              Family Medical History
            </h3>
            <div className="flex flex-wrap gap-2">
              {medicalProfile.familyHistory.map((history, idx) => (
                <Badge key={idx} variant="outline" className="px-3 py-1.5">
                  {history}
                </Badge>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Consent Preferences Tab */}
        <TabsContent value="consent" className="mt-6 space-y-6">
          <div className="card-dashboard p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Consent Preferences</h3>
                <p className="text-sm text-muted-foreground">Control how your data is collected, shared, and used</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 mb-6">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-blue-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Your Privacy Matters</p>
                  <p className="text-xs text-muted-foreground">
                    All consents are logged with timestamps for transparency. Required consents are marked and cannot be disabled.
                  </p>
                </div>
              </div>
            </div>

            {/* Group consents by category */}
            {['Data Collection', 'Data Sharing', 'Communications', 'Third Party', 'Analytics'].map((category) => {
              const categoryPrefs = consentPreferences.filter(p => p.category === category)
              if (categoryPrefs.length === 0) return null

              return (
                <div key={category} className="mb-6">
                  <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                    {category === 'Data Collection' && <Database className="h-4 w-4" />}
                    {category === 'Data Sharing' && <Share className="h-4 w-4" />}
                    {category === 'Communications' && <Bell className="h-4 w-4" />}
                    {category === 'Third Party' && <LinkIcon className="h-4 w-4" />}
                    {category === 'Analytics' && <Activity className="h-4 w-4" />}
                    {category}
                  </h4>
                  <div className="space-y-2">
                    {categoryPrefs.map((pref) => (
                      <div
                        key={pref.id}
                        className={cn(
                          "flex items-center justify-between p-4 rounded-xl border transition-colors",
                          pref.enabled ? "bg-emerald-500/5 border-emerald-500/20" : "bg-muted/30 border-border"
                        )}
                      >
                        <div className="flex items-center gap-4 flex-1">
                          <div className={cn(
                            "p-2 rounded-lg",
                            pref.enabled ? "bg-emerald-500/10" : "bg-muted"
                          )}>
                            {pref.enabled ? (
                              <Unlock className={cn("h-5 w-5", pref.enabled ? "text-emerald-500" : "text-muted-foreground")} />
                            ) : (
                              <Lock className="h-5 w-5 text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{pref.title}</p>
                              {pref.required && (
                                <Badge variant="outline" className="text-xs">Required</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{pref.description}</p>
                            {pref.lastUpdated && (
                              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                <History className="h-3 w-3" />
                                Last updated: {formatDate(pref.lastUpdated)}
                              </p>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => handleToggleConsent(pref.id)}
                          className={cn(
                            "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                            pref.enabled ? "bg-emerald-500" : "bg-muted-foreground/30",
                            pref.required && "opacity-60 cursor-not-allowed"
                          )}
                          disabled={pref.required}
                        >
                          <span
                            className={cn(
                              "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out",
                              pref.enabled ? "translate-x-5" : "translate-x-0"
                            )}
                          />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}

            {/* Consent Summary */}
            <div className="mt-6 pt-6 border-t">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Consent Summary</p>
                  <p className="text-sm text-muted-foreground">
                    {consentPreferences.filter(c => c.enabled).length} of {consentPreferences.length} consents enabled
                  </p>
                </div>
                <Button variant="outline" className="gap-2">
                  <Download className="h-4 w-4" />
                  Download Consent Report
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="address" className="mt-6 space-y-4">
          {/* Add Address Button */}
          <div className="flex justify-end">
            <Button
              onClick={() => {
                resetAddressForm()
                setShowAddressForm(true)
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Address
            </Button>
          </div>

          {/* Address Form */}
          {showAddressForm && (
            <div className="card-dashboard p-6 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">
                  {editingAddress ? 'Edit Address' : 'Add New Address'}
                </h3>
                <Button variant="ghost" size="icon" onClick={resetAddressForm}>
                  <span className="text-xl">×</span>
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-muted-foreground">Street Address *</label>
                  <Input
                    value={addressForm.street}
                    onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                    placeholder="123 Main Street"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Apartment/Suite</label>
                  <Input
                    value={addressForm.apartment}
                    onChange={(e) => setAddressForm({ ...addressForm, apartment: e.target.value })}
                    placeholder="Apt 4B"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">City *</label>
                  <Input
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    placeholder="New York"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">State/Province</label>
                  <Input
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                    placeholder="NY"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Country *</label>
                  <Input
                    value={addressForm.country}
                    onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                    placeholder="United States"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">ZIP/Postal Code *</label>
                  <Input
                    value={addressForm.zipCode}
                    onChange={(e) => setAddressForm({ ...addressForm, zipCode: e.target.value })}
                    placeholder="10001"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Address Type</label>
                  <select
                    value={addressForm.type}
                    onChange={(e) => setAddressForm({ ...addressForm, type: e.target.value as AddressType })}
                    className="mt-1 w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    <option value={AddressType.HOME}>Home</option>
                    <option value={AddressType.WORK}>Work</option>
                    <option value={AddressType.BILLING}>Billing</option>
                    <option value={AddressType.SHIPPING}>Shipping</option>
                    <option value={AddressType.OTHER}>Other</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 mt-6">
                  <input
                    type="checkbox"
                    id="isDefault"
                    checked={addressForm.isDefault}
                    onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <label htmlFor="isDefault" className="text-sm text-muted-foreground">
                    Set as default address
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <Button variant="outline" onClick={resetAddressForm}>
                  Cancel
                </Button>
                <Button onClick={handleAddressSubmit} disabled={savingAddress}>
                  {savingAddress ? (
                    <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                  ) : null}
                  {editingAddress ? 'Update Address' : 'Save Address'}
                </Button>
              </div>
            </div>
          )}

          {/* Addresses List */}
          {addresses.length === 0 ? (
            <div className="card-dashboard p-8 text-center">
              <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No addresses added yet</p>
              <p className="text-sm text-muted-foreground mt-1">Add your address to make checkout easier</p>
            </div>
          ) : (
            <div className="space-y-3">
              {addresses.map((address) => {
                const TypeIcon = getAddressTypeIcon(address.type)
                return (
                  <div
                    key={address.index}
                    className={cn(
                      'card-dashboard p-4 flex items-start gap-4',
                      address.isDefault && 'border-primary/50'
                    )}
                  >
                    <div className="p-2 rounded-lg bg-primary/10">
                      <TypeIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium capitalize">{address.type}</span>
                        {address.isDefault && (
                          <Badge variant="secondary" className="text-xs">Default</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {address.street}
                        {address.apartment && `, ${address.apartment}`}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {address.city}
                        {address.state && `, ${address.state}`}
                        {` ${address.zipCode}`}
                      </p>
                      <p className="text-sm text-muted-foreground">{address.country}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {!address.isDefault && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleSetDefaultAddress(address.index)}
                          title="Set as default"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEditAddress(address)}
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteAddress(address.index)}
                        title="Delete"
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="emergency" className="mt-6">
          <div className="card-dashboard p-6">
            <div className="flex items-start gap-2 p-3 rounded-lg bg-warning/10 mb-6">
              <AlertCircle className="h-4 w-4 text-warning mt-0.5" />
              <p className="text-sm text-muted-foreground">
                This contact will be notified in case of medical emergencies during your treatment
                abroad.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Contact Name</label>
                {isEditing ? (
                  <Input
                    value={formData.emergencyContact?.name || ''}
                    onChange={(e) =>
                      setFormData((prev: any) => ({
                        ...prev,
                        emergencyContact: { ...(prev.emergencyContact || {}), name: e.target.value },
                      }))
                    }
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.emergencyContact?.name || '-'}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Relationship</label>
                {isEditing ? (
                  <select
                    value={formData.emergencyContact?.relationship || ''}
                    onChange={(e) =>
                      setFormData((prev: any) => ({
                        ...prev,
                        emergencyContact: { ...(prev.emergencyContact || {}), relationship: e.target.value },
                      }))
                    }
                    className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Select relationship</option>
                    <option value="spouse">Spouse</option>
                    <option value="parent">Parent</option>
                    <option value="sibling">Sibling</option>
                    <option value="child">Child</option>
                    <option value="friend">Friend</option>
                    <option value="other">Other</option>
                  </select>
                ) : (
                  <p className="mt-1 font-medium capitalize">{profile.emergencyContact?.relationship || '-'}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Phone Number</label>
                {isEditing ? (
                  <Input
                    value={formData.emergencyContact?.phone || ''}
                    onChange={(e) =>
                      setFormData((prev: any) => ({
                        ...prev,
                        emergencyContact: { ...(prev.emergencyContact || {}), phone: e.target.value },
                      }))
                    }
                    className="mt-1"
                    placeholder="+1234567890"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.emergencyContact?.phone || '-'}</p>
                )}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
