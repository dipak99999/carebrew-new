import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Globe,
  Shield,
  Edit,
  Camera,
  CheckCircle,
  AlertCircle,
  FileText,
  Heart,
  Settings,
  Lock,
  ChevronRight,
  Link as LinkIcon,
} from 'lucide-react'
import { profileService } from '@/services/profile.service'
import { toast } from 'sonner'

// Profile will be loaded from API

const profileSections = [
  { id: 'medical', label: 'Medical Profile', icon: Heart, href: '/profile/medical' },
  { id: 'settings', label: 'App Settings', icon: Settings, href: '/settings' },
  { id: 'security', label: 'Security & Privacy', icon: Lock, href: '/settings/security' },
]

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false)
  const [profile, setProfile] = useState<any>(null)
  const [formData, setFormData] = useState<any>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      setLoading(true)
      const data = await profileService.getProfile()
      setProfile(data)
      setFormData(data)
      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load profile:', error)
      toast.error('Failed to load profile')
      setLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      await profileService.updateProfile(formData)
      setProfile(formData)
      setIsEditing(false)
      toast.success('Profile updated successfully')
    } catch (error: any) {
      console.error('Failed to update profile:', error)
      toast.error('Failed to update profile')
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-96">
        <p>Profile not found</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Profile</h1>
          <p className="text-muted-foreground">Manage your personal information</p>
        </div>
        <Button
          variant={isEditing ? 'default' : 'outline'}
          onClick={() => isEditing ? handleSave() : setIsEditing(true)}
        >
          {isEditing ? (
            <>
              <CheckCircle className="h-4 w-4 mr-2" />
              Save Changes
            </>
          ) : (
            <>
              <Edit className="h-4 w-4 mr-2" />
              Edit Profile
            </>
          )}
        </Button>
      </div>

      {/* Profile Header Card */}
      <div className="card-dashboard p-6">
        <div className="flex items-start gap-6">
          <div className="relative">
            <Avatar className="h-24 w-24">
              <AvatarFallback className="text-2xl">
                {profile.firstName[0]}
                {profile.lastName[0]}
              </AvatarFallback>
            </Avatar>
            {isEditing && (
              <Button
                size="icon"
                className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full"
              >
                <Camera className="h-4 w-4" />
              </Button>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold">
                {profile.firstName} {profile.lastName}
              </h2>
              {profile.verified && (
                <Badge variant="verified" className="gap-1">
                  <Shield className="h-3 w-3" />
                  Verified
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
              <span className="flex items-center gap-1">
                <Mail className="h-4 w-4" />
                {profile.email}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="h-4 w-4" />
                {profile.phone}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <LinkIcon className="h-3 w-3 text-primary" />
              <span>Wallet: </span>
              <code className="text-primary">
                {profile.walletAddress.slice(0, 10)}...
                {profile.walletAddress.slice(-8)}
              </code>
            </div>
          </div>
          <div className="text-right">
            <div className="mb-2">
              <span className="text-3xl font-bold text-primary">
                {profile.profileCompletion}%
              </span>
              <p className="text-sm text-muted-foreground">Profile Complete</p>
            </div>
            {profile.profileCompletion < 100 && (
              <Button variant="link" className="p-0 h-auto text-sm">
                Complete Profile
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {profileSections.map((section) => {
          const Icon = section.icon
          return (
            <Link
              key={section.id}
              to={section.href}
              className="card-dashboard p-4 flex items-center gap-3 hover:border-primary/50 transition-colors"
            >
              <div className="p-2 rounded-lg bg-primary/10">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <span className="font-medium flex-1">{section.label}</span>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
          )
        })}
      </div>

      <Tabs defaultValue="personal">
        <TabsList>
          <TabsTrigger value="personal">Personal Info</TabsTrigger>
          <TabsTrigger value="address">Address</TabsTrigger>
          <TabsTrigger value="emergency">Emergency Contact</TabsTrigger>
        </TabsList>

        <TabsContent value="personal" className="mt-6">
          <div className="card-dashboard p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-muted-foreground">First Name</label>
                {isEditing ? (
                  <Input
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.firstName}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Last Name</label>
                {isEditing ? (
                  <Input
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.lastName}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Email</label>
                {isEditing ? (
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.email}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Phone</label>
                {isEditing ? (
                  <Input
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.phone}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Date of Birth</label>
                {isEditing ? (
                  <Input
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{formatDate(profile.dateOfBirth)}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Gender</label>
                <p className="mt-1 font-medium">{profile.gender}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Nationality</label>
                <p className="mt-1 font-medium">{profile.nationality}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Passport Number</label>
                <p className="mt-1 font-medium">{profile.passportNumber}</p>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t">
              <p className="text-sm text-muted-foreground">
                Member since {formatDate(profile.memberSince)}
              </p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="address" className="mt-6">
          <div className="card-dashboard p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-muted-foreground">Street Address</label>
                {isEditing ? (
                  <Input
                    value={formData.address.street}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        address: { ...prev.address, street: e.target.value },
                      }))
                    }
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.address.street}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">City</label>
                {isEditing ? (
                  <Input
                    value={formData.address.city}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        address: { ...prev.address, city: e.target.value },
                      }))
                    }
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.address.city}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">State</label>
                {isEditing ? (
                  <Input
                    value={formData.address.state}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        address: { ...prev.address, state: e.target.value },
                      }))
                    }
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.address.state}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Country</label>
                <p className="mt-1 font-medium">{profile.address.country}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">ZIP Code</label>
                {isEditing ? (
                  <Input
                    value={formData.address.zipCode}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        address: { ...prev.address, zipCode: e.target.value },
                      }))
                    }
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.address.zipCode}</p>
                )}
              </div>
            </div>
          </div>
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
                    value={formData.emergencyContact.name}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        emergencyContact: { ...prev.emergencyContact, name: e.target.value },
                      }))
                    }
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.emergencyContact.name}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Relationship</label>
                <p className="mt-1 font-medium">{profile.emergencyContact.relationship}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Phone Number</label>
                {isEditing ? (
                  <Input
                    value={formData.emergencyContact.phone}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        emergencyContact: { ...prev.emergencyContact, phone: e.target.value },
                      }))
                    }
                    className="mt-1"
                  />
                ) : (
                  <p className="mt-1 font-medium">{profile.emergencyContact.phone}</p>
                )}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
