import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  User,
  MapPin,
  Calendar,
  Heart,
  AlertTriangle,
  Phone,
  Shield,
  Droplet,
  Activity,
  CheckCircle,
  XCircle,
  Loader2,
  ArrowLeft,
  Stethoscope,
} from 'lucide-react'
import { apiClient } from '@/lib/api-client'

interface PublicProfile {
  id: string
  firstName: string
  lastName: string
  avatar: string | null
  verified: boolean
  memberSince: string
  bloodType: string | null
  age: number | null
  gender: string | null
  city: string | null
  country: string | null
  emergencyContact: {
    name: string
    relationship: string
    phone: string
  } | null
  allergies: string[]
  chronicConditions: string[]
  healthScore: number
  profileCompletion: number
}

export default function ShareProfile() {
  const { id } = useParams<{ id: string }>()
  const [profile, setProfile] = useState<PublicProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPublicProfile = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await apiClient.get<PublicProfile>(`/profile/share/${id}`)
        setProfile(data)
      } catch (err: any) {
        console.error('Failed to fetch public profile:', err)
        if (err.response?.status === 404) {
          setError('Profile not found')
        } else {
          setError('Failed to load profile')
        }
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchPublicProfile()
    }
  }, [id])

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500'
    if (score >= 60) return 'text-yellow-500'
    if (score >= 40) return 'text-orange-500'
    return 'text-red-500'
  }

  const getHealthScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-500/20'
    if (score >= 60) return 'bg-yellow-500/20'
    if (score >= 40) return 'bg-orange-500/20'
    return 'bg-red-500/20'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0A1612] via-[#0F1D18] to-[#0A1612] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-[#00D4AA] animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0A1612] via-[#0F1D18] to-[#0A1612] flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-10 h-10 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Profile Not Found</h1>
          <p className="text-gray-400 mb-6">
            {error || 'The profile you are looking for does not exist or has been removed.'}
          </p>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#00D4AA] text-[#0A1612] rounded-xl font-semibold hover:bg-[#00B894] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Go to CareBrew+
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A1612] via-[#0F1D18] to-[#0A1612]">
      {/* Header */}
      <header className="bg-[#0F1D18]/80 backdrop-blur-xl border-b border-[#1A2F26] sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00D4AA] to-[#00B894] flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-[#0A1612]" />
            </div>
            <span className="text-xl font-bold text-white">CareBrew+</span>
          </div>
          <Link
            to="/login"
            className="px-4 py-2 bg-[#1A2F26] text-[#00D4AA] rounded-lg hover:bg-[#243D32] transition-colors text-sm font-medium"
          >
            Sign In
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Profile Header Card */}
        <div className="bg-[#0F1D18] rounded-2xl border border-[#1A2F26] overflow-hidden mb-6">
          {/* Cover/Banner */}
          <div className="h-32 bg-gradient-to-r from-[#00D4AA]/20 via-[#00B894]/10 to-[#00D4AA]/20 relative">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtOS45NDEgMC0xOCA4LjA1OS0xOCAxOHM4LjA1OSAxOCAxOCAxOCAxOC04LjA1OSAxOC0xOC04LjA1OS0xOC0xOC0xOHptMCAzMmMtNy43MzIgMC0xNC02LjI2OC0xNC0xNHM2LjI2OC0xNCAxNC0xNCAxNCA2LjI2OCAxNCAxNC02LjI2OCAxNC0xNCAxNHoiIGZpbGw9IiMwMEQ0QUEiIGZpbGwtb3BhY2l0eT0iLjA1Ii8+PC9nPjwvc3ZnPg==')] opacity-50" />
          </div>

          {/* Profile Info */}
          <div className="px-6 pb-6 -mt-16 relative">
            {/* Avatar */}
            <div className="relative inline-block mb-4">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={`${profile.firstName} ${profile.lastName}`}
                  className="w-28 h-28 rounded-2xl object-cover border-4 border-[#0F1D18] shadow-xl"
                />
              ) : (
                <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-[#1A2F26] to-[#243D32] border-4 border-[#0F1D18] shadow-xl flex items-center justify-center">
                  <User className="w-12 h-12 text-[#00D4AA]" />
                </div>
              )}
              {profile.verified && (
                <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-[#00D4AA] flex items-center justify-center shadow-lg">
                  <CheckCircle className="w-5 h-5 text-[#0A1612]" />
                </div>
              )}
            </div>

            {/* Name & Basic Info */}
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-white mb-1">
                  {profile.firstName} {profile.lastName}
                </h1>
                <div className="flex flex-wrap items-center gap-3 text-gray-400 text-sm">
                  {profile.age && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {profile.age} years old
                    </span>
                  )}
                  {profile.gender && (
                    <span className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {profile.gender}
                    </span>
                  )}
                  {(profile.city || profile.country) && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {[profile.city, profile.country].filter(Boolean).join(', ')}
                    </span>
                  )}
                </div>
                <p className="text-gray-500 text-sm mt-2">
                  Member since {new Date(profile.memberSince).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
              </div>

              {/* Health Score Badge */}
              <div className={`px-4 py-3 rounded-xl ${getHealthScoreBg(profile.healthScore)} flex items-center gap-3`}>
                <Activity className={`w-6 h-6 ${getHealthScoreColor(profile.healthScore)}`} />
                <div>
                  <p className="text-xs text-gray-400">Health Score</p>
                  <p className={`text-xl font-bold ${getHealthScoreColor(profile.healthScore)}`}>
                    {profile.healthScore}/100
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Medical Info Card */}
          <div className="bg-[#0F1D18] rounded-2xl border border-[#1A2F26] p-6">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Heart className="w-5 h-5 text-[#00D4AA]" />
              Medical Information
            </h2>
            <div className="space-y-4">
              {profile.bloodType && (
                <div className="flex items-center gap-3 p-3 bg-[#1A2F26]/50 rounded-xl">
                  <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                    <Droplet className="w-5 h-5 text-red-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Blood Type</p>
                    <p className="text-white font-semibold">{profile.bloodType}</p>
                  </div>
                </div>
              )}

              {profile.allergies.length > 0 && (
                <div className="p-3 bg-[#1A2F26]/50 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-400" />
                    <p className="text-xs text-gray-400">Allergies</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {profile.allergies.map((allergy, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-md text-sm"
                      >
                        {allergy}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {profile.chronicConditions.length > 0 && (
                <div className="p-3 bg-[#1A2F26]/50 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className="w-4 h-4 text-blue-400" />
                    <p className="text-xs text-gray-400">Chronic Conditions</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {profile.chronicConditions.map((condition, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-md text-sm"
                      >
                        {condition}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {!profile.bloodType && profile.allergies.length === 0 && profile.chronicConditions.length === 0 && (
                <p className="text-gray-500 text-sm text-center py-4">
                  No medical information available
                </p>
              )}
            </div>
          </div>

          {/* Emergency Contact Card */}
          <div className="bg-[#0F1D18] rounded-2xl border border-[#1A2F26] p-6">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#00D4AA]" />
              Emergency Contact
            </h2>

            {profile.emergencyContact ? (
              <div className="p-4 bg-gradient-to-br from-red-500/10 to-orange-500/10 rounded-xl border border-red-500/20">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-6 h-6 text-red-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-semibold">{profile.emergencyContact.name}</p>
                    <p className="text-gray-400 text-sm mb-2">{profile.emergencyContact.relationship}</p>
                    <a
                      href={`tel:${profile.emergencyContact.phone}`}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors text-sm font-medium"
                    >
                      <Phone className="w-4 h-4" />
                      {profile.emergencyContact.phone}
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 rounded-full bg-[#1A2F26] flex items-center justify-center mx-auto mb-3">
                  <Phone className="w-8 h-8 text-gray-500" />
                </div>
                <p className="text-gray-500 text-sm">No emergency contact provided</p>
              </div>
            )}

            {/* Profile Completion */}
            <div className="mt-6 pt-6 border-t border-[#1A2F26]">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-400">Profile Completion</p>
                <p className="text-sm font-semibold text-[#00D4AA]">{profile.profileCompletion}%</p>
              </div>
              <div className="h-2 bg-[#1A2F26] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#00D4AA] to-[#00B894] rounded-full transition-all duration-500"
                  style={{ width: `${profile.profileCompletion}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="mt-8 text-center">
          <div className="bg-[#0F1D18] rounded-2xl border border-[#1A2F26] p-8">
            <h3 className="text-xl font-bold text-white mb-2">Join CareBrew+ Today</h3>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              Take control of your health journey. Create your own profile, track your medical records, and connect with healthcare providers.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/register"
                className="px-6 py-3 bg-gradient-to-r from-[#00D4AA] to-[#00B894] text-[#0A1612] rounded-xl font-semibold hover:opacity-90 transition-opacity"
              >
                Create Free Account
              </Link>
              <Link
                to="/login"
                className="px-6 py-3 bg-[#1A2F26] text-white rounded-xl font-semibold hover:bg-[#243D32] transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-8 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} CareBrew+. All rights reserved.</p>
        </footer>
      </main>
    </div>
  )
}
