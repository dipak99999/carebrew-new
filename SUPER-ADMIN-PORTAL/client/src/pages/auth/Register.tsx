import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '@/services/auth.service';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Crown,
  Eye,
  EyeOff,
  Mail,
  Lock,
  Shield,
  Users,
  Building2,
  Activity,
  CheckCircle2,
  Loader2,
  ArrowRight,
  ArrowLeft,
  User,
  Phone,
  Globe,
  Heart,
  Stethoscope,
  FileText,
  Database,
  Settings,
  Check,
  X
} from 'lucide-react';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  password: string;
  confirmPassword: string;
}

const adminRoles = [
  { id: 'super_admin', name: 'Super Admin', description: 'Full system access and control', icon: Crown },
  { id: 'system_admin', name: 'System Admin', description: 'System configuration and monitoring', icon: Settings },
  { id: 'user_admin', name: 'User Admin', description: 'User management across portals', icon: Users },
  { id: 'portal_admin', name: 'Portal Admin', description: 'Manage specific portal settings', icon: Globe },
];

export function Register() {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: '',
    password: '',
    confirmPassword: '',
  });

  const updateFormData = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateStep1 = () => {
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.role) {
      toast.error('Please fill in all required fields');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!formData.password || !formData.confirmPassword) {
      toast.error('Please fill in all password fields');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return false;
    }
    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep2()) return;

    setIsLoading(true);
    try {
      await authService.register({
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        role: formData.role,
      });
      toast.success('Admin account created successfully!');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const passwordRequirements = [
    { label: 'At least 8 characters', met: formData.password.length >= 8 },
    { label: 'Contains uppercase letter', met: /[A-Z]/.test(formData.password) },
    { label: 'Contains lowercase letter', met: /[a-z]/.test(formData.password) },
    { label: 'Contains number', met: /\d/.test(formData.password) },
    { label: 'Contains special character', met: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password) },
  ];

  const stats = [
    { label: 'Active Portals', value: '6', icon: Globe },
    { label: 'Total Users', value: '50K+', icon: Users },
    { label: 'System Uptime', value: '99.9%', icon: Activity },
  ];

  const portals = [
    { icon: Heart, name: 'Patient Portal', color: 'text-rose-400' },
    { icon: Stethoscope, name: 'Doctor Portal', color: 'text-blue-400' },
    { icon: Building2, name: 'Hospital Portal', color: 'text-emerald-400' },
    { icon: FileText, name: 'Insurance Portal', color: 'text-purple-400' },
    { icon: Database, name: 'Hospital Admin', color: 'text-cyan-400' },
    { icon: Settings, name: 'System Config', color: 'text-teal-400' },
  ];

  return (
    <div className="flex min-h-screen">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-[55%] bg-gradient-to-br from-[#0a1a0f] via-[#0f2518] to-[#0a1a0f] p-12 flex-col justify-between relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(34, 197, 94, 0.3) 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }} />
        </div>

        {/* Floating Elements */}
        <div className="absolute top-20 right-20 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-40 left-10 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />

        <div className="relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-16">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Crown className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="text-2xl font-bold text-white">CareBrew</span>
              <span className="text-emerald-400 text-sm block -mt-1">Super Admin</span>
            </div>
          </div>

          {/* Main Heading */}
          <div className="space-y-6 mb-12">
            <h1 className="text-5xl font-bold text-white leading-tight">
              Join the Admin
              <span className="text-emerald-400 block">Control Team</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-md">
              Request administrative access to manage the CareBrew healthcare platform ecosystem.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 mb-12">
            {stats.map((stat, index) => (
              <div key={index} className="bg-[#122a1a]/50 backdrop-blur-sm rounded-xl p-4 border border-emerald-900/30">
                <stat.icon className="w-5 h-5 text-emerald-400 mb-2" />
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-gray-500 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Admin Benefits */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold text-lg">Administrator Privileges</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                'Cross-Portal User Management',
                'System Configuration Access',
                'Provider Verification Controls',
                'Security & Compliance Monitoring',
                'Real-time Analytics Dashboard',
                'Audit Log Access',
              ].map((benefit, index) => (
                <div key={index} className="flex items-center gap-2 text-gray-400 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  {benefit}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Managed Portals Grid */}
        <div className="relative z-10">
          <p className="text-gray-500 text-sm mb-4">Platforms You'll Manage</p>
          <div className="grid grid-cols-6 gap-3">
            {portals.map((portal, index) => (
              <div key={index} className="bg-[#122a1a]/50 backdrop-blur-sm rounded-xl p-3 border border-emerald-900/30 flex flex-col items-center gap-2 hover:border-emerald-500/50 transition-colors cursor-pointer group">
                <portal.icon className={`w-5 h-5 ${portal.color} group-hover:scale-110 transition-transform`} />
                <span className="text-gray-400 text-[10px] text-center leading-tight">{portal.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Register Form */}
      <div className="w-full lg:w-[45%] flex items-center justify-center p-8 bg-[#0a1a0f]">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">CareBrew Admin</span>
          </div>

          {/* Form Header */}
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Request Admin Access</h2>
            <p className="text-gray-400">Create your administrator account</p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center gap-3">
              {[1, 2].map((s) => (
                <div key={s} className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-medium transition-all ${
                    step >= s
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white'
                      : 'bg-[#122a1a] text-gray-500 border border-[#1e3d2a]'
                  }`}>
                    {step > s ? <Check className="w-5 h-5" /> : s}
                  </div>
                  {s < 2 && (
                    <div className={`w-16 h-1 rounded-full transition-all ${
                      step > s ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-[#1e3d2a]'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Step Labels */}
          <div className="flex justify-between mb-8 px-2">
            <span className={`text-sm ${step === 1 ? 'text-emerald-400' : 'text-gray-500'}`}>Personal Info</span>
            <span className={`text-sm ${step === 2 ? 'text-emerald-400' : 'text-gray-500'}`}>Security</span>
          </div>

          {/* Step 1: Personal Information */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    First Name <span className="text-emerald-400">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => updateFormData('firstName', e.target.value)}
                      className="w-full bg-[#122a1a] border border-[#1e3d2a] rounded-xl py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                      placeholder="John"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Last Name <span className="text-emerald-400">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => updateFormData('lastName', e.target.value)}
                      className="w-full bg-[#122a1a] border border-[#1e3d2a] rounded-xl py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                      placeholder="Doe"
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email Address <span className="text-emerald-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateFormData('email', e.target.value)}
                    className="w-full bg-[#122a1a] border border-[#1e3d2a] rounded-xl py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                    placeholder="admin@company.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => updateFormData('phone', e.target.value)}
                    className="w-full bg-[#122a1a] border border-[#1e3d2a] rounded-xl py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Admin Role <span className="text-emerald-400">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {adminRoles.map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => updateFormData('role', role.id)}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        formData.role === role.id
                          ? 'bg-emerald-500/10 border-emerald-500 ring-1 ring-emerald-500'
                          : 'bg-[#122a1a] border-[#1e3d2a] hover:border-emerald-500/50'
                      }`}
                    >
                      <role.icon className={`w-5 h-5 mb-2 ${formData.role === role.id ? 'text-emerald-400' : 'text-gray-500'}`} />
                      <h4 className={`font-medium text-sm ${formData.role === role.id ? 'text-white' : 'text-gray-300'}`}>
                        {role.name}
                      </h4>
                      <p className="text-xs text-gray-500 mt-1">{role.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              <Button
                type="button"
                onClick={handleNext}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white py-3 rounded-xl font-medium transition-all shadow-lg shadow-emerald-500/20"
              >
                <span className="flex items-center justify-center gap-2">
                  Continue to Security
                  <ArrowRight className="w-5 h-5" />
                </span>
              </Button>
            </div>
          )}

          {/* Step 2: Security */}
          {step === 2 && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Password <span className="text-emerald-400">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => updateFormData('password', e.target.value)}
                    className="w-full bg-[#122a1a] border border-[#1e3d2a] rounded-xl py-3 pl-11 pr-12 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                    placeholder="Create a strong password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Password Requirements */}
              {formData.password && (
                <div className="bg-[#122a1a] rounded-xl p-4 border border-[#1e3d2a]">
                  <p className="text-sm text-gray-400 mb-3">Password Requirements</p>
                  <div className="grid grid-cols-2 gap-2">
                    {passwordRequirements.map((req, index) => (
                      <div key={index} className="flex items-center gap-2">
                        {req.met ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <X className="w-4 h-4 text-gray-500" />
                        )}
                        <span className={`text-xs ${req.met ? 'text-emerald-400' : 'text-gray-500'}`}>
                          {req.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Confirm Password <span className="text-emerald-400">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                    className="w-full bg-[#122a1a] border border-[#1e3d2a] rounded-xl py-3 pl-11 pr-12 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                    placeholder="Confirm your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                  <p className="text-xs text-red-400 mt-2 flex items-center gap-1">
                    <X className="w-3 h-3" />
                    Passwords do not match
                  </p>
                )}
                {formData.confirmPassword && formData.password === formData.confirmPassword && (
                  <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    Passwords match
                  </p>
                )}
              </div>

              {/* Terms */}
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="terms"
                  required
                  className="w-4 h-4 mt-0.5 rounded border-gray-600 bg-[#122a1a] text-emerald-500 focus:ring-emerald-500 focus:ring-offset-0"
                />
                <label htmlFor="terms" className="text-sm text-gray-400">
                  I agree to the{' '}
                  <Link to="/terms" className="text-emerald-400 hover:text-emerald-300">Terms of Service</Link>
                  {' '}and{' '}
                  <Link to="/privacy" className="text-emerald-400 hover:text-emerald-300">Privacy Policy</Link>
                  , and understand my access will be reviewed by the security team.
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <Button
                  type="button"
                  onClick={handleBack}
                  className="flex-1 bg-[#122a1a] hover:bg-[#1a3d28] text-white py-3 rounded-xl font-medium transition-all border border-[#1e3d2a]"
                >
                  <span className="flex items-center justify-center gap-2">
                    <ArrowLeft className="w-5 h-5" />
                    Back
                  </span>
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white py-3 rounded-xl font-medium transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Creating...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      Request Access
                      <ArrowRight className="w-5 h-5" />
                    </span>
                  )}
                </Button>
              </div>
            </form>
          )}

          {/* Other Registration Options */}
          <div className="mt-8 p-4 bg-[#192A23] border border-[#2a3f35] rounded-xl">
            <p className="text-gray-300 text-sm font-medium mb-3">Register as a Provider?</p>
            <div className="grid grid-cols-2 gap-3">
              <Link to="/register/hospital" className="flex items-center gap-2 p-3 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400 hover:bg-blue-500/20 transition-colors text-sm">
                <Building2 className="w-4 h-4" />
                Hospital
              </Link>
              <Link to="/register/doctor" className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 transition-colors text-sm">
                <Stethoscope className="w-4 h-4" />
                Doctor
              </Link>
            </div>
          </div>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-400">
              Already have admin access?{' '}
              <Link to="/login" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
                Sign In
              </Link>
            </p>
          </div>

          {/* Security Notice */}
          <div className="mt-8 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-emerald-400 text-sm font-medium">Access Review Required</p>
                <p className="text-gray-400 text-xs mt-1">
                  Your admin access request will be reviewed by the security team before approval.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
