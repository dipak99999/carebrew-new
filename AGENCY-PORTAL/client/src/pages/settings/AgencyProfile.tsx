import { useState } from "react"
import { Link } from "react-router-dom"
import { useAgencyProfile, useUpdateAgencyProfile, useUploadAgencyLogo } from "@/hooks/useSettings";
import { toast } from "sonner";
import {
  ArrowLeft,
  Upload,
  Plus,
  X,
  Building2,
  Phone,
  Mail,
  Globe,
  MapPin,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"

interface SocialLink {
  platform: "facebook" | "twitter" | "linkedin" | "instagram"
  url: string
}

interface AgencyProfileData {
  logo: string | null
  name: string
  description: string
  address: string
  city: string
  state: string
  country: string
  postalCode: string
  phone: string
  email: string
  website: string
  socialLinks: SocialLink[]
  languages: string[]
  certifications: string[]
  serviceAreas: string[]
}

const initialProfile: AgencyProfileData = {
  logo: null,
  name: "Global Health Partners",
  description:
    "We are a leading medical tourism agency specializing in connecting international patients with world-class healthcare facilities. Our team of experienced coordinators ensures seamless medical travel experiences.",
  address: "123 Healthcare Boulevard, Suite 500",
  city: "Miami",
  state: "Florida",
  country: "United States",
  postalCode: "33101",
  phone: "+1 (305) 555-0123",
  email: "contact@globalhealthpartners.com",
  website: "https://www.globalhealthpartners.com",
  socialLinks: [
    { platform: "facebook", url: "https://facebook.com/globalhealthpartners" },
    { platform: "linkedin", url: "https://linkedin.com/company/globalhealthpartners" },
  ],
  languages: ["English", "Spanish", "Portuguese", "French"],
  certifications: ["JCI Accredited Partner", "MTQUA Certified", "ISO 9001:2015"],
  serviceAreas: ["North America", "South America", "Europe", "Middle East"],
}

const socialIcons = {
  facebook: Facebook,
  twitter: Twitter,
  linkedin: Linkedin,
  instagram: Instagram,
}

const availableLanguages = [
  "English",
  "Spanish",
  "Portuguese",
  "French",
  "German",
  "Arabic",
  "Mandarin",
  "Hindi",
  "Russian",
  "Japanese",
]

const availableCertifications = [
  "JCI Accredited Partner",
  "MTQUA Certified",
  "ISO 9001:2015",
  "NABH Partner",
  "ACHC Certified",
  "Medical Tourism Association Member",
]

export default function AgencyProfile() {
  const [profile, setProfile] = useState<AgencyProfileData>(initialProfile)
  const [newLanguage, setNewLanguage] = useState("")
  const [newCertification, setNewCertification] = useState("")
  const [newServiceArea, setNewServiceArea] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  const handleInputChange = (field: keyof AgencyProfileData, value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }))
  }

  const handleSocialLinkChange = (platform: SocialLink["platform"], url: string) => {
    setProfile((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.map((link) =>
        link.platform === platform ? { ...link, url } : link
      ),
    }))
  }

  const addSocialLink = (platform: SocialLink["platform"]) => {
    if (!profile.socialLinks.find((link) => link.platform === platform)) {
      setProfile((prev) => ({
        ...prev,
        socialLinks: [...prev.socialLinks, { platform, url: "" }],
      }))
    }
  }

  const removeSocialLink = (platform: SocialLink["platform"]) => {
    setProfile((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.filter((link) => link.platform !== platform),
    }))
  }

  const addToList = (field: "languages" | "certifications" | "serviceAreas", value: string) => {
    if (value && !profile[field].includes(value)) {
      setProfile((prev) => ({
        ...prev,
        [field]: [...prev[field], value],
      }))
    }
  }

  const removeFromList = (field: "languages" | "certifications" | "serviceAreas", value: string) => {
    setProfile((prev) => ({
      ...prev,
      [field]: prev[field].filter((item) => item !== value),
    }))
  }

  const handleSave = async () => {
    setIsSaving(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsSaving(false)
    // Show success toast here
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/settings">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Agency Profile</h1>
          <p className="text-muted-foreground">
            Manage your agency's public profile and information
          </p>
        </div>
      </div>

      {/* Logo Upload */}
      <Card>
        <CardHeader>
          <CardTitle>Agency Logo</CardTitle>
          <CardDescription>
            Upload your agency logo for branding across the platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="h-24 w-24 rounded-xl bg-primary/10 flex items-center justify-center">
              {profile.logo ? (
                <img
                  src={profile.logo}
                  alt="Agency logo"
                  className="h-full w-full object-cover rounded-xl"
                />
              ) : (
                <Building2 className="h-10 w-10 text-primary" />
              )}
            </div>
            <div className="space-y-2">
              <Button variant="outline">
                <Upload className="h-4 w-4 mr-2" />
                Upload Logo
              </Button>
              <p className="text-sm text-muted-foreground">
                Recommended: 200x200px, PNG or JPG format
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>Your agency's name and description</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Agency Name</Label>
            <Input
              id="name"
              value={profile.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              placeholder="Enter agency name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={profile.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Describe your agency..."
              className="min-h-[120px]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
          <CardDescription>How clients and partners can reach you</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="address">Street Address</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="address"
                  value={profile.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                  placeholder="Enter street address"
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={profile.city}
                onChange={(e) => handleInputChange("city", e.target.value)}
                placeholder="Enter city"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State/Province</Label>
              <Input
                id="state"
                value={profile.state}
                onChange={(e) => handleInputChange("state", e.target.value)}
                placeholder="Enter state or province"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Input
                id="country"
                value={profile.country}
                onChange={(e) => handleInputChange("country", e.target.value)}
                placeholder="Enter country"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="postalCode">Postal Code</Label>
              <Input
                id="postalCode"
                value={profile.postalCode}
                onChange={(e) => handleInputChange("postalCode", e.target.value)}
                placeholder="Enter postal code"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 pt-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="phone"
                  value={profile.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="contact@agency.com"
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="website">Website</Label>
              <div className="relative">
                <Globe className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="website"
                  type="url"
                  value={profile.website}
                  onChange={(e) => handleInputChange("website", e.target.value)}
                  placeholder="https://www.example.com"
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Social Media Links */}
      <Card>
        <CardHeader>
          <CardTitle>Social Media Links</CardTitle>
          <CardDescription>Connect your social media profiles</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {profile.socialLinks.map((link) => {
            const Icon = socialIcons[link.platform]
            return (
              <div key={link.platform} className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted">
                  <Icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <Input
                  value={link.url}
                  onChange={(e) => handleSocialLinkChange(link.platform, e.target.value)}
                  placeholder={`Enter ${link.platform} URL`}
                  className="flex-1"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeSocialLink(link.platform)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )
          })}

          <div className="flex gap-2 flex-wrap pt-2">
            {(Object.keys(socialIcons) as Array<keyof typeof socialIcons>)
              .filter((platform) => !profile.socialLinks.find((link) => link.platform === platform))
              .map((platform) => {
                const Icon = socialIcons[platform]
                return (
                  <Button
                    key={platform}
                    variant="outline"
                    size="sm"
                    onClick={() => addSocialLink(platform)}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    Add {platform.charAt(0).toUpperCase() + platform.slice(1)}
                  </Button>
                )
              })}
          </div>
        </CardContent>
      </Card>

      {/* Languages Supported */}
      <Card>
        <CardHeader>
          <CardTitle>Languages Supported</CardTitle>
          <CardDescription>Languages your team can communicate in</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {profile.languages.map((language) => (
              <Badge key={language} variant="secondary" className="px-3 py-1">
                {language}
                <button
                  onClick={() => removeFromList("languages", language)}
                  className="ml-2 hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <select
              value={newLanguage}
              onChange={(e) => setNewLanguage(e.target.value)}
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="">Select a language</option>
              {availableLanguages
                .filter((lang) => !profile.languages.includes(lang))
                .map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
            </select>
            <Button
              variant="outline"
              onClick={() => {
                addToList("languages", newLanguage)
                setNewLanguage("")
              }}
              disabled={!newLanguage}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Certifications */}
      <Card>
        <CardHeader>
          <CardTitle>Certifications & Accreditations</CardTitle>
          <CardDescription>Industry certifications your agency holds</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {profile.certifications.map((cert) => (
              <Badge key={cert} variant="default" className="px-3 py-1">
                {cert}
                <button
                  onClick={() => removeFromList("certifications", cert)}
                  className="ml-2 hover:text-destructive-foreground/80"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <select
              value={newCertification}
              onChange={(e) => setNewCertification(e.target.value)}
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="">Select a certification</option>
              {availableCertifications
                .filter((cert) => !profile.certifications.includes(cert))
                .map((cert) => (
                  <option key={cert} value={cert}>
                    {cert}
                  </option>
                ))}
            </select>
            <Button
              variant="outline"
              onClick={() => {
                addToList("certifications", newCertification)
                setNewCertification("")
              }}
              disabled={!newCertification}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Service Areas */}
      <Card>
        <CardHeader>
          <CardTitle>Service Areas</CardTitle>
          <CardDescription>Geographic regions you serve</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {profile.serviceAreas.map((area) => (
              <Badge key={area} variant="outline" className="px-3 py-1">
                {area}
                <button
                  onClick={() => removeFromList("serviceAreas", area)}
                  className="ml-2 hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              value={newServiceArea}
              onChange={(e) => setNewServiceArea(e.target.value)}
              placeholder="Enter a service area"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  addToList("serviceAreas", newServiceArea)
                  setNewServiceArea("")
                }
              }}
            />
            <Button
              variant="outline"
              onClick={() => {
                addToList("serviceAreas", newServiceArea)
                setNewServiceArea("")
              }}
              disabled={!newServiceArea}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-4">
        <Link to="/settings">
          <Button variant="outline">Cancel</Button>
        </Link>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  )
}
