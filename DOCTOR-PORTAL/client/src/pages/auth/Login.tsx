import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { authService } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Loader2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Stethoscope,
  Users,
  FileText,
  Shield,
  Clock,
  Award,
  HeartPulse,
  Smartphone,
  ArrowLeft
} from 'lucide-react'
import { toast } from 'sonner'

type LoginMethod = 'password' | 'otp'

export default function Login() {
  const navigate = useNavigate()
  const { login, loginWithOtp, isLoading, isAuthenticated } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('password')
  const [otpSent, setOtpSent] = useState(false)
  const [sendingOtp, setSendingOtp] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    otp: '',
  })

  // Navigate to dashboard when authenticated
  useEffect(() => {
    console.log('Auth state changed - isAuthenticated:', isAuthenticated)
    console.log('isLoading:', isLoading)

    // Check localStorage directly as a backup
    const hasToken = localStorage.getItem('doctor_access_token')
    console.log('Has token in localStorage:', !!hasToken)

    if (isAuthenticated) {
      console.log('User is authenticated, navigating to dashboard...')
      navigate('/', { replace: true })
    } else if (hasToken && !isLoading) {
      // If we have a token but isAuthenticated is false, something is wrong
      // This could happen if doctor state wasn't set properly
      console.log('WARNING: Token exists but isAuthenticated is false!')
    }
  }, [isAuthenticated, isLoading, navigate])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSendOtp = async () => {
    if (!formData.email) {
      setError('Please enter your email address')
      return
    }

    setSendingOtp(true)
    setError('')

    try {
      await authService.sendOtp(formData.email)
      setOtpSent(true)
      toast.success('OTP sent to your email')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send OTP')
    } finally {
      setSendingOtp(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log('=== LOGIN FORM SUBMITTED ===')
    console.log('Login method:', loginMethod)
    console.log('Email:', formData.email)
    console.log('Password length:', formData.password?.length || 0)
    setError('')

    if (loginMethod === 'password') {
      if (!formData.email || !formData.password) {
        console.log('Validation failed: missing email or password')
        setError('Please fill in all fields')
        return
      }

      try {
        console.log('Calling login function with email:', formData.email)
        await login(formData.email, formData.password)
        console.log('Login function completed successfully')

        // Force check localStorage for token
        const token = localStorage.getItem('doctor_access_token')
        console.log('Token in localStorage after login:', token ? 'YES' : 'NO')

        // Navigate directly after successful login
        if (token) {
          console.log('Navigating to dashboard...')
          navigate('/', { replace: true })
        }
      } catch (err: any) {
        console.error('=== LOGIN ERROR CAUGHT ===')
        console.error('Error object:', err)
        console.error('Error response:', err.response)
        console.error('Error response data:', err.response?.data)

        // Handle both wrapped and unwrapped error responses
        const errorMessage = err.response?.data?.data?.message || err.response?.data?.message || err.message || 'Invalid email or password'
        console.log('Setting error message:', errorMessage)
        setError(errorMessage)
        toast.error(errorMessage)
      }
    } else {
      if (!formData.email || !formData.otp) {
        setError('Please enter email and OTP')
        return
      }

      try {
        await loginWithOtp(formData.email, formData.otp)
        // Navigate directly after successful login
        const token = localStorage.getItem('doctor_access_token')
        if (token) {
          navigate('/', { replace: true })
        }
      } catch (err: any) {
        console.error('OTP Login error:', err)
        // Handle both wrapped and unwrapped error responses
        const errorMessage = err.response?.data?.data?.message || err.response?.data?.message || err.message || 'Invalid OTP'
        setError(errorMessage)
      }
    }
  }

  const switchToOtp = () => {
    setLoginMethod('otp')
    setError('')
    setOtpSent(false)
    setFormData({ ...formData, password: '', otp: '' })
  }

  const switchToPassword = () => {
    setLoginMethod('password')
    setError('')
    setOtpSent(false)
    setFormData({ ...formData, password: '', otp: '' })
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

  const stats = [
    { value: '10K+', label: 'Active Doctors' },
    { value: '50K+', label: 'Patients Served' },
    { value: '99.9%', label: 'Uptime' },
    { value: '24/7', label: 'Support' }
  ]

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
                Empowering Healthcare
                <span className="text-emerald-400"> Excellence</span>
              </h2>
              <p className="text-gray-400 text-lg">
                Access your patient cases, manage treatment plans, and collaborate
                with healthcare teams - all in one secure platform.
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

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-2xl font-bold text-emerald-400">{stat.value}</div>
                <div className="text-gray-500 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-[#0d1f19]">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 mb-4 shadow-lg shadow-emerald-500/25">
              <Stethoscope className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">CareBrew</h1>
            <p className="text-emerald-400">Doctor Portal</p>
          </div>

          {/* Login Card */}
          <div className="bg-[#0a1612] rounded-2xl p-8 border border-emerald-900/30 shadow-xl">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">Welcome Back, Doctor</h2>
              <p className="text-gray-400">Sign in to access your dashboard</p>
            </div>

            {/* Login Method Tabs */}
            <div className="flex gap-2 p-1 bg-[#0d1f19] rounded-lg mb-6">
              <button
                type="button"
                onClick={switchToPassword}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-all ${
                  loginMethod === 'password'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Lock className="w-4 h-4" />
                Password
              </button>
              <button
                type="button"
                onClick={switchToOtp}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-all ${
                  loginMethod === 'otp'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                OTP
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <Alert variant="destructive" className="bg-red-500/10 border-red-500/30 text-red-400">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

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
                    className="pl-11 h-12 bg-[#0d1f19] border-emerald-900/50 text-white placeholder:text-gray-500 focus:border-emerald-500 focus:ring-emerald-500/20"
                    disabled={isLoading || sendingOtp}
                  />
                </div>
              </div>

              {loginMethod === 'password' ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-gray-300">Password</Label>
                    <Link
                      to="/forgot-password"
                      className="text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      className="pl-11 pr-11 h-12 bg-[#0d1f19] border-emerald-900/50 text-white placeholder:text-gray-500 focus:border-emerald-500 focus:ring-emerald-500/20"
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {!otpSent ? (
                    <Button
                      type="button"
                      onClick={handleSendOtp}
                      className="w-full h-12 bg-[#0d1f19] border border-emerald-900/50 text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300"
                      disabled={sendingOtp || !formData.email}
                    >
                      {sendingOtp ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Sending OTP...
                        </>
                      ) : (
                        <>
                          <Mail className="mr-2 h-5 w-5" />
                          Send OTP to Email
                        </>
                      )}
                    </Button>
                  ) : (
                    <>
                      <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                        <p className="text-emerald-400 text-sm text-center">
                          OTP sent to {formData.email}
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="otp" className="text-gray-300">Enter OTP</Label>
                        <div className="relative">
                          <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                          <Input
                            id="otp"
                            name="otp"
                            type="text"
                            placeholder="Enter 6-digit OTP"
                            value={formData.otp}
                            onChange={handleChange}
                            className="pl-11 h-12 bg-[#0d1f19] border-emerald-900/50 text-white placeholder:text-gray-500 focus:border-emerald-500 focus:ring-emerald-500/20 text-center tracking-widest text-lg"
                            maxLength={6}
                            disabled={isLoading}
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOtpSent(false)}
                        className="flex items-center gap-1 text-sm text-gray-400 hover:text-emerald-400 transition-colors"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Change email or resend OTP
                      </button>
                    </>
                  )}
                </div>
              )}

              {(loginMethod === 'password' || otpSent) && (
                <Button
                  type="submit"
                  className="w-full h-12 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold shadow-lg shadow-emerald-500/25 transition-all duration-200"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </Button>
              )}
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

            {/* Register Link */}
            <p className="text-center text-gray-400">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
              >
                Register as a Doctor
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
            By signing in, you agree to our{' '}
            <Link to="/terms" className="text-emerald-500 hover:text-emerald-400">Terms of Service</Link>
            {' '}and{' '}
            <Link to="/privacy" className="text-emerald-500 hover:text-emerald-400">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
