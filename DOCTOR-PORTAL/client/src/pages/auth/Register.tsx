import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authService } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Loader2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  Stethoscope,
  CheckCircle,
  Users,
  FileText,
  Shield,
  Clock,
  Award,
  HeartPulse,
  BadgeCheck,
  ArrowLeft,
  ArrowRight
} from 'lucide-react'
import { toast } from 'sonner'

const specializations = [
  'Cardiology',
  'Dermatology',
  'Endocrinology',
  'Gastroenterology',
  'General Practice',
  'Neurology',
  'Oncology',
  'Ophthalmology',
  'Orthopedics',
  'Pediatrics',
  'Psychiatry',
  'Pulmonology',
  'Radiology',
  'Surgery',
  'Urology',
]

export default function Register() {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    specialization: '',
    licenseNumber: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSelectChange = (value: string) => {
    setFormData({ ...formData, specialization: value })
    setError('')
  }

  const validateStep1 = () => {
    if (!formData.firstName || !formData.lastName) {
      setError('Please enter your full name')
      return false
    }
    if (!formData.email) {
      setError('Please enter your email')
      return false
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address')
      return false
    }
    return true
  }

  const validateStep2 = () => {
    if (!formData.specialization) {
      setError('Please select your specialization')
      return false
    }
    if (!formData.licenseNumber) {
      setError('Please enter your medical license number')
      return false
    }
    return true
  }

  const validateStep3 = () => {
    if (!formData.password) {
      setError('Please enter a password')
      return false
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters')
      return false
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return false
    }
    return true
  }

  const handleNext = () => {
    setError('')
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2)
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3)
    }
  }

  const handleBack = () => {
    setError('')
    setCurrentStep(currentStep - 1)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!validateStep3()) return

    setIsLoading(true)
    try {
      await authService.register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        specialization: formData.specialization,
        licenseNumber: formData.licenseNumber,
      })
      setSuccess(true)
      toast.success('Registration successful! Please login.')
      setTimeout(() => navigate('/login'), 2000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const features = [
    {
      icon: Users,
      title: 'Patient Management',
      description: 'Access and manage your patient cases efficiently'
    },
    {
      icon: FileText,
      title: 'Treatment Plans',
      description: 'Create and track comprehensive treatment plans'
    },
    {
      icon: Shield,
      title: 'Secure Records',
      description: 'HIPAA-compliant patient data protection'
    },
    {
      icon: Clock,
      title: 'Schedule Management',
      description: 'Organize appointments and consultations'
    }
  ]

  const steps = [
    { number: 1, title: 'Personal Info', description: 'Basic details' },
    { number: 2, title: 'Professional', description: 'Medical credentials' },
    { number: 3, title: 'Security', description: 'Create password' }
  ]

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a1612] p-4">
        <div className="w-full max-w-md">
          <div className="bg-[#0d1f19] rounded-2xl p-8 border border-emerald-900/30 shadow-xl text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/10 mb-6">
              <CheckCircle className="h-10 w-10 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Registration Successful!</h2>
            <p className="text-gray-400 mb-6">
              Your account has been created successfully. You will be redirected to the login page.
            </p>
            <Button
              asChild
              className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white"
            >
              <Link to="/login">Go to Login</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex bg-[#0a1612]">
      {/* Left Side - Branding & Features */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-[#0a1612] to-teal-900/20" />

        {/* Decorative Elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border border-emerald-500/10 rounded-full" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-emerald-500/5 rounded-full" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo & Title */}
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <Stethoscope className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">CareBrew</h1>
                <p className="text-emerald-400 text-sm">Doctor Portal</p>
              </div>
            </div>

            <div className="max-w-md">
              <h2 className="text-4xl font-bold text-white mb-4">
                Join Our Network of
                <span className="text-emerald-400"> Healthcare Experts</span>
              </h2>
              <p className="text-gray-400 text-lg">
                Register to access comprehensive patient management tools,
                treatment planning, and collaborate with healthcare teams.
              </p>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-2 gap-4 my-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-colors"
              >
                <feature.icon className="w-8 h-8 text-emerald-400 mb-3" />
                <h3 className="text-white font-semibold mb-1">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>

          {/* Trust Indicators */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <BadgeCheck className="w-5 h-5 text-emerald-500" />
              <span className="text-gray-400 text-sm">Verified Credentials</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-500" />
              <span className="text-gray-400 text-sm">HIPAA Compliant</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Registration Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-[#0d1f19]">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 mb-4 shadow-lg shadow-emerald-500/25">
              <Stethoscope className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">CareBrew</h1>
            <p className="text-emerald-400">Doctor Portal</p>
          </div>

          {/* Registration Card */}
          <div className="bg-[#0a1612] rounded-2xl p-8 border border-emerald-900/30 shadow-xl">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Create Your Account</h2>
              <p className="text-gray-400">Register to join our healthcare network</p>
            </div>

            {/* Step Indicator */}
            <div className="flex items-center justify-between mb-8">
              {steps.map((step, index) => (
                <div key={step.number} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                        currentStep > step.number
                          ? 'bg-emerald-500 text-white'
                          : currentStep === step.number
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
                          : 'bg-[#0d1f19] text-gray-500 border border-emerald-900/30'
                      }`}
                    >
                      {currentStep > step.number ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        step.number
                      )}
                    </div>
                    <span className={`text-xs mt-2 ${currentStep >= step.number ? 'text-emerald-400' : 'text-gray-500'}`}>
                      {step.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`w-12 h-0.5 mx-2 mt-[-1rem] ${
                        currentStep > step.number ? 'bg-emerald-500' : 'bg-emerald-900/30'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <Alert variant="destructive" className="bg-red-500/10 border-red-500/30 text-red-400">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Step 1: Personal Information */}
              {currentStep === 1 && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName" className="text-gray-300">First Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                        <Input
                          id="firstName"
                          name="firstName"
                          placeholder="John"
                          value={formData.firstName}
                          onChange={handleChange}
                          className="pl-11 h-12 bg-[#0d1f19] border-emerald-900/50 text-white placeholder:text-gray-500 focus:border-emerald-500"
                          disabled={isLoading}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName" className="text-gray-300">Last Name</Label>
                      <Input
                        id="lastName"
                        name="lastName"
                        placeholder="Doe"
                        value={formData.lastName}
                        onChange={handleChange}
                        className="h-12 bg-[#0d1f19] border-emerald-900/50 text-white placeholder:text-gray-500 focus:border-emerald-500"
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-gray-300">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="doctor@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        className="pl-11 h-12 bg-[#0d1f19] border-emerald-900/50 text-white placeholder:text-gray-500 focus:border-emerald-500"
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-gray-300">Phone Number (Optional)</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        value={formData.phone}
                        onChange={handleChange}
                        className="pl-11 h-12 bg-[#0d1f19] border-emerald-900/50 text-white placeholder:text-gray-500 focus:border-emerald-500"
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Step 2: Professional Information */}
              {currentStep === 2 && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="specialization" className="text-gray-300">Medical Specialization</Label>
                    <Select value={formData.specialization} onValueChange={handleSelectChange} disabled={isLoading}>
                      <SelectTrigger className="h-12 bg-[#0d1f19] border-emerald-900/50 text-white focus:border-emerald-500">
                        <SelectValue placeholder="Select your specialization" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0a1612] border-emerald-900/50">
                        {specializations.map((spec) => (
                          <SelectItem
                            key={spec}
                            value={spec}
                            className="text-gray-300 focus:bg-emerald-500/10 focus:text-white"
                          >
                            {spec}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="licenseNumber" className="text-gray-300">Medical License Number</Label>
                    <div className="relative">
                      <BadgeCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                      <Input
                        id="licenseNumber"
                        name="licenseNumber"
                        placeholder="MD-12345-XX"
                        value={formData.licenseNumber}
                        onChange={handleChange}
                        className="pl-11 h-12 bg-[#0d1f19] border-emerald-900/50 text-white placeholder:text-gray-500 focus:border-emerald-500"
                        disabled={isLoading}
                      />
                    </div>
                    <p className="text-xs text-gray-500">Your license will be verified before account activation</p>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-emerald-500 mt-0.5" />
                      <div>
                        <h4 className="text-white font-medium text-sm">Credential Verification</h4>
                        <p className="text-gray-400 text-xs mt-1">
                          We verify all medical credentials to ensure patient safety and platform integrity.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Step 3: Password */}
              {currentStep === 3 && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-gray-300">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                      <Input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Create a strong password"
                        value={formData.password}
                        onChange={handleChange}
                        className="pl-11 pr-11 h-12 bg-[#0d1f19] border-emerald-900/50 text-white placeholder:text-gray-500 focus:border-emerald-500"
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500">Minimum 8 characters</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-gray-300">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                      <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="Confirm your password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="pl-11 pr-11 h-12 bg-[#0d1f19] border-emerald-900/50 text-white placeholder:text-gray-500 focus:border-emerald-500"
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                      >
                        {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-emerald-500 mt-0.5" />
                      <div>
                        <h4 className="text-white font-medium text-sm">Account Security</h4>
                        <p className="text-gray-400 text-xs mt-1">
                          Your password is encrypted using industry-standard security protocols.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Navigation Buttons */}
              <div className="flex gap-3 pt-2">
                {currentStep > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBack}
                    className="flex-1 h-12 bg-transparent border-emerald-900/50 text-gray-300 hover:bg-emerald-500/10 hover:text-white"
                    disabled={isLoading}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                )}
                {currentStep < 3 ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    className="flex-1 h-12 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold"
                  >
                    Continue
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    className="flex-1 h-12 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold shadow-lg shadow-emerald-500/25"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Creating Account...
                      </>
                    ) : (
                      'Create Account'
                    )}
                  </Button>
                )}
              </div>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-emerald-900/30" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-[#0a1612] px-4 text-gray-500">or</span>
              </div>
            </div>

            {/* Login Link */}
            <p className="text-center text-gray-400">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
              >
                Sign In
              </Link>
            </p>
          </div>

          {/* Footer */}
          <div className="mt-8 text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              <HeartPulse className="w-4 h-4 text-emerald-500" />
              <span className="text-gray-500 text-sm">Trusted by healthcare professionals</span>
            </div>
            <div className="flex items-center justify-center gap-4">
              <div className="flex items-center gap-1 text-gray-500 text-xs">
                <Award className="w-3 h-3" />
                <span>HIPAA Compliant</span>
              </div>
              <div className="flex items-center gap-1 text-gray-500 text-xs">
                <Shield className="w-3 h-3" />
                <span>256-bit Encryption</span>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-gray-600 mt-6">
            By creating an account, you agree to our{' '}
            <Link to="/terms" className="text-emerald-500 hover:text-emerald-400">Terms of Service</Link>
            {' '}and{' '}
            <Link to="/privacy" className="text-emerald-500 hover:text-emerald-400">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
