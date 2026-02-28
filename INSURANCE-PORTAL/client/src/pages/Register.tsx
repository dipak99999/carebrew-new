import { useState, useEffect } from 'react';
import { useNavigate, Link, Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/auth.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import {
  Mail,
  Lock,
  Loader2,
  Eye,
  EyeOff,
  Shield,
  User,
  Phone,
  ArrowRight,
  ArrowLeft,
  Check,
  FileCheck,
  BarChart3,
  ShieldCheck,
  Zap,
  Users,
  Building2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  password: string;
  confirmPassword: string;
  agreeToTerms: boolean;
}

interface InvitationData {
  firstName: string;
  lastName: string;
  email: string;
  type: string;
}

const roles = [
  { value: 'claims_reviewer', label: 'Claims Reviewer', description: 'Process and verify insurance claims' },
  { value: 'analyst', label: 'Analyst', description: 'Investigate suspicious claims and patterns' },
  { value: 'payment_processor', label: 'Payment Processor', description: 'Handle claim payments and disbursements' },
  { value: 'compliance_officer', label: 'Compliance Officer', description: 'Review and audit claim decisions' },
  { value: 'admin', label: 'Administrator', description: 'Full system access and management' },
];

const departments = [
  'Claims Department',
  'Fraud Investigation Unit',
  'Payment Operations',
  'Compliance & Audit',
  'Provider Relations',
  'Customer Service',
  'IT & Systems',
  'Management',
];

export default function Register() {
  const navigate = useNavigate();
  const { register: registerUser, isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [inviteLoading, setInviteLoading] = useState(!!token);
  const [inviteError, setInviteError] = useState('');
  const [invitationData, setInvitationData] = useState<InvitationData | null>(null);

  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: '',
    department: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
  });

  // Redirect if already authenticated
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Validate invitation token on mount
  useEffect(() => {
    if (!token) return;

    const validate = async () => {
      try {
        const response = await authService.validateInviteToken(token);
        const data = response.data;
        setInvitationData(data);
        setFormData((prev) => ({
          ...prev,
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          email: data.email || '',
        }));
      } catch (error: any) {
        setInviteError(
          error.message || 'Invalid or expired invitation token'
        );
      } finally {
        setInviteLoading(false);
      }
    };

    validate();
  }, [token]);

  // No token — show invitation required message
  if (!token) {
    return (
      <div className="min-h-screen flex bg-[#0F1D18]">
        {/* Left Side - Branding */}
        <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#0F1D18] via-[#192A23] to-[#0F1D18]">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-20 left-20 w-72 h-72 bg-primary/30 rounded-full blur-3xl" />
              <div className="absolute bottom-40 right-20 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl" />
            </div>
          </div>
          <div className="relative z-10 flex flex-col justify-center p-12 w-full">
            <div className="flex items-center gap-3 mb-12">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center">
                <Shield className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">CareBrew+</h1>
                <p className="text-xs text-gray-400">Insurance Claims Portal</p>
              </div>
            </div>
            <h2 className="text-4xl font-bold text-white leading-tight mb-6">
              Intelligent Claims<br />
              <span className="text-primary">Processing Platform</span>
            </h2>
            <p className="text-lg text-gray-400 max-w-md">
              Streamline claim verification, detect fraud in real-time, and accelerate payments with AI-powered automation.
            </p>
          </div>
        </div>

        {/* Right Side - Invitation Required */}
        <div className="w-full lg:w-[45%] flex items-center justify-center p-8">
          <div className="w-full max-w-md text-center">
            <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center">
                <Shield className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">CareBrew+</h1>
                <p className="text-xs text-gray-400">Insurance Claims Portal</p>
              </div>
            </div>

            <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-6">
              <ShieldCheck className="h-10 w-10 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Invitation Required</h2>
            <p className="text-gray-400 mb-8 max-w-sm mx-auto">
              Insurance portal registration is by invitation only. Please contact the Super Admin to receive an invitation link to create your account.
            </p>
            <Link to="/login">
              <Button className="h-12 px-8 bg-primary hover:bg-primary/90 text-white font-medium">
                Back to Sign In
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Loading invitation validation
  if (inviteLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F1D18]">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-400">Validating your invitation...</p>
        </div>
      </div>
    );
  }

  // Invalid/expired token
  if (inviteError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F1D18] p-6">
        <div className="w-full max-w-md text-center">
          <div className="w-20 h-20 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="h-10 w-10 text-red-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Invalid Invitation</h2>
          <p className="text-gray-400 mb-8">{inviteError}</p>
          <Link to="/login">
            <Button className="h-12 px-8 bg-primary hover:bg-primary/90 text-white font-medium">
              Back to Sign In
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const updateFormData = (field: keyof FormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateStep1 = () => {
    if (!formData.firstName || !formData.lastName) {
      toast.error('Please enter your full name');
      return false;
    }
    if (!formData.email) {
      toast.error('Please enter your email address');
      return false;
    }
    if (!formData.phone) {
      toast.error('Please enter your phone number');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!formData.role) {
      toast.error('Please select your role');
      return false;
    }
    if (!formData.department) {
      toast.error('Please select your department');
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return false;
    }
    if (!formData.agreeToTerms) {
      toast.error('Please agree to the terms and conditions');
      return false;
    }
    return true;
  };

  const nextStep = () => {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    setCurrentStep((prev) => Math.min(prev + 1, 3));
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep3()) return;

    setIsLoading(true);
    try {
      await registerUser({
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        role: formData.role,
        inviteToken: token || undefined,
      });
      navigate('/');
    } catch (error: unknown) {
      // Error handled in AuthContext
    } finally {
      setIsLoading(false);
    }
  };

  const passwordRequirements = [
    { met: formData.password.length >= 8, text: 'At least 8 characters' },
    { met: /[A-Z]/.test(formData.password), text: 'One uppercase letter' },
    { met: /[a-z]/.test(formData.password), text: 'One lowercase letter' },
    { met: /\d/.test(formData.password), text: 'One number' },
    { met: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password), text: 'One special character' },
  ];

  return (
    <div className="min-h-screen flex bg-[#0F1D18]">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0F1D18] via-[#192A23] to-[#0F1D18]">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-20 left-20 w-72 h-72 bg-primary/30 rounded-full blur-3xl" />
            <div className="absolute bottom-40 right-20 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl" />
            <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-teal-500/20 rounded-full blur-3xl" />
          </div>
        </div>

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center">
              <Shield className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">CareBrew+</h1>
              <p className="text-xs text-gray-400">Insurance Claims Portal</p>
            </div>
          </div>

          {/* Main Content */}
          <div className="space-y-8">
            <div>
              <h2 className="text-4xl font-bold text-white leading-tight">
                Join the Future of<br />
                <span className="text-primary">Claims Processing</span>
              </h2>
              <p className="mt-4 text-gray-400 text-lg max-w-md">
                Get access to AI-powered tools that help you process claims faster, detect fraud smarter, and serve customers better.
              </p>
            </div>

            {/* Benefits */}
            <div className="space-y-4">
              <div className="flex items-start gap-4 bg-[#192A23]/60 rounded-xl p-4 border border-[#2a3f35]">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-white font-medium">Auto-Adjudication</h3>
                  <p className="text-sm text-gray-400 mt-1">
                    Process 70% of claims automatically with intelligent rules engine and ML models.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 bg-[#192A23]/60 rounded-xl p-4 border border-[#2a3f35]">
                <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="h-6 w-6 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-white font-medium">Fraud Detection</h3>
                  <p className="text-sm text-gray-400 mt-1">
                    Identify suspicious patterns and duplicate claims with 98.5% accuracy.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 bg-[#192A23]/60 rounded-xl p-4 border border-[#2a3f35]">
                <div className="w-12 h-12 rounded-lg bg-teal-500/10 flex items-center justify-center flex-shrink-0">
                  <BarChart3 className="h-6 w-6 text-teal-400" />
                </div>
                <div>
                  <h3 className="text-white font-medium">Real-time Analytics</h3>
                  <p className="text-sm text-gray-400 mt-1">
                    Monitor KPIs, track processing times, and optimize workflows with data insights.
                  </p>
                </div>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-primary">
                  <FileCheck className="h-5 w-5" />
                </div>
                <p className="text-sm text-gray-400 mt-1">SOC 2 Certified</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-emerald-400">
                  <Users className="h-5 w-5" />
                </div>
                <p className="text-sm text-gray-400 mt-1">Role-based Access</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-teal-400">
                  <Building2 className="h-5 w-5" />
                </div>
                <p className="text-sm text-gray-400 mt-1">HIPAA Compliant</p>
              </div>
            </div>
          </div>

          {/* Bottom Stats */}
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-[#192A23]/80 backdrop-blur-sm rounded-xl p-4 border border-[#2a3f35]">
              <span className="text-2xl font-bold text-white">60%</span>
              <p className="text-sm text-gray-400">Faster Processing</p>
            </div>
            <div className="bg-[#192A23]/80 backdrop-blur-sm rounded-xl p-4 border border-[#2a3f35]">
              <span className="text-2xl font-bold text-white">$2.3M</span>
              <p className="text-sm text-gray-400">Fraud Prevented</p>
            </div>
            <div className="bg-[#192A23]/80 backdrop-blur-sm rounded-xl p-4 border border-[#2a3f35]">
              <span className="text-2xl font-bold text-white">48hrs</span>
              <p className="text-sm text-gray-400">Avg Turnaround</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Registration Form */}
      <div className="w-full lg:w-[45%] flex items-center justify-center p-8 overflow-y-auto">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center">
              <Shield className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">CareBrew+</h1>
              <p className="text-xs text-gray-400">Insurance Claims Portal</p>
            </div>
          </div>

          {/* Invitation Banner */}
          {invitationData && (
            <div className="mb-6 p-4 rounded-xl bg-primary/5 border border-primary/20">
              <div className="flex items-center gap-2 text-primary text-sm font-medium mb-1">
                <CheckCircle2 className="h-4 w-4" />
                Invitation Verified
              </div>
              <p className="text-xs text-gray-400">
                You've been invited to join the Insurance Claims Portal. Some fields have been pre-filled from your invitation.
              </p>
            </div>
          )}

          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-8">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-medium transition-all ${
                    step < currentStep
                      ? 'bg-primary text-white'
                      : step === currentStep
                      ? 'bg-primary text-white ring-4 ring-primary/20'
                      : 'bg-[#192A23] text-gray-500 border border-[#2a3f35]'
                  }`}
                >
                  {step < currentStep ? <Check className="h-5 w-5" /> : step}
                </div>
                {step < 3 && (
                  <div
                    className={`w-16 sm:w-24 h-1 mx-2 rounded ${
                      step < currentStep ? 'bg-primary' : 'bg-[#2a3f35]'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Step Labels */}
          <div className="flex justify-between mb-6 px-2">
            <span className={`text-xs ${currentStep >= 1 ? 'text-primary' : 'text-gray-500'}`}>
              Personal Info
            </span>
            <span className={`text-xs ${currentStep >= 2 ? 'text-primary' : 'text-gray-500'}`}>
              Role & Department
            </span>
            <span className={`text-xs ${currentStep >= 3 ? 'text-primary' : 'text-gray-500'}`}>
              Security
            </span>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Step 1: Personal Information */}
            {currentStep === 1 && (
              <div className="space-y-5">
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold text-white">Personal Information</h2>
                  <p className="text-gray-400 text-sm mt-1">Tell us about yourself</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">First Name *</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                      <Input
                        type="text"
                        placeholder="John"
                        value={formData.firstName}
                        onChange={(e) => updateFormData('firstName', e.target.value)}
                        className={`pl-10 h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary ${
                          invitationData ? 'bg-[#192A23]/50 text-gray-300' : ''
                        }`}
                        readOnly={!!invitationData}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Last Name *</label>
                    <Input
                      type="text"
                      placeholder="Doe"
                      value={formData.lastName}
                      onChange={(e) => updateFormData('lastName', e.target.value)}
                      className={`h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary ${
                        invitationData ? 'bg-[#192A23]/50 text-gray-300' : ''
                      }`}
                      readOnly={!!invitationData}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Email Address *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <Input
                      type="email"
                      placeholder="john.doe@insurance.com"
                      value={formData.email}
                      onChange={(e) => updateFormData('email', e.target.value)}
                      className={`pl-10 h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary ${
                        invitationData ? 'bg-[#192A23]/50 text-gray-300' : ''
                      }`}
                      readOnly={!!invitationData}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Phone Number *</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <Input
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      value={formData.phone}
                      onChange={(e) => updateFormData('phone', e.target.value)}
                      className="pl-10 h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                      required
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={nextStep}
                  className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-medium mt-4"
                >
                  Continue
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
              </div>
            )}

            {/* Step 2: Role & Department */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold text-white">Role & Department</h2>
                  <p className="text-gray-400 text-sm mt-1">What will you be doing?</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Your Role *</label>
                  <div className="space-y-2">
                    {roles.map((role) => (
                      <div
                        key={role.value}
                        onClick={() => updateFormData('role', role.value)}
                        className={`p-4 rounded-lg border cursor-pointer transition-all ${
                          formData.role === role.value
                            ? 'bg-primary/10 border-primary'
                            : 'bg-[#192A23] border-[#2a3f35] hover:border-primary/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-white">{role.label}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{role.description}</p>
                          </div>
                          {formData.role === role.value && (
                            <Check className="h-5 w-5 text-primary" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Department *</label>
                  <select
                    value={formData.department}
                    onChange={(e) => updateFormData('department', e.target.value)}
                    className="w-full h-12 px-3 bg-[#192A23] border border-[#2a3f35] rounded-md text-white focus:border-primary focus:outline-none"
                    required
                  >
                    <option value="">Select department</option>
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-4 mt-6">
                  <Button
                    type="button"
                    onClick={prevStep}
                    variant="outline"
                    className="flex-1 h-12 border-[#2a3f35] text-white hover:bg-[#192A23]"
                  >
                    <ArrowLeft className="h-5 w-5 mr-2" />
                    Back
                  </Button>
                  <Button
                    type="button"
                    onClick={nextStep}
                    className="flex-1 h-12 bg-primary hover:bg-primary/90 text-white font-medium"
                  >
                    Continue
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Security */}
            {currentStep === 3 && (
              <div className="space-y-5">
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold text-white">Set Up Security</h2>
                  <p className="text-gray-400 text-sm mt-1">Create a secure password</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Password *</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Create a strong password"
                      value={formData.password}
                      onChange={(e) => updateFormData('password', e.target.value)}
                      className="pl-10 pr-10 h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                {/* Password Requirements */}
                <div className="bg-[#192A23] rounded-lg p-4 border border-[#2a3f35]">
                  <p className="text-sm font-medium text-gray-300 mb-3">Password Requirements</p>
                  <div className="grid grid-cols-2 gap-2">
                    {passwordRequirements.map((req, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center ${
                            req.met ? 'bg-primary' : 'bg-[#2a3f35]'
                          }`}
                        >
                          {req.met && <Check className="h-3 w-3 text-white" />}
                        </div>
                        <span className={`text-xs ${req.met ? 'text-primary' : 'text-gray-500'}`}>
                          {req.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Confirm Password *</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <Input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                      className="pl-10 pr-10 h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                    <p className="text-xs text-red-400">Passwords do not match</p>
                  )}
                </div>

                {/* Terms Agreement */}
                <div className="flex items-start gap-3 bg-[#192A23] rounded-lg p-4 border border-[#2a3f35]">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={formData.agreeToTerms}
                    onChange={(e) => updateFormData('agreeToTerms', e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-[#2a3f35] bg-[#0F1D18] text-primary focus:ring-primary"
                  />
                  <label htmlFor="terms" className="text-sm text-gray-400">
                    I agree to the{' '}
                    <a href="#" className="text-primary hover:underline">Terms of Service</a>,{' '}
                    <a href="#" className="text-primary hover:underline">Privacy Policy</a>, and{' '}
                    <a href="#" className="text-primary hover:underline">Data Protection Agreement</a>
                  </label>
                </div>

                <div className="flex gap-4 mt-6">
                  <Button
                    type="button"
                    onClick={prevStep}
                    variant="outline"
                    className="flex-1 h-12 border-[#2a3f35] text-white hover:bg-[#192A23]"
                  >
                    <ArrowLeft className="h-5 w-5 mr-2" />
                    Back
                  </Button>
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 h-12 bg-primary hover:bg-primary/90 text-white font-medium"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin mr-2" />
                        Creating...
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowRight className="h-5 w-5 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </form>

          {/* Already have account */}
          <div className="mt-8 text-center">
            <p className="text-gray-400">
              Already have an account?{' '}
              <Link to="/login" className="text-primary hover:underline font-medium">
                Sign in
              </Link>
            </p>
          </div>

          {/* Support */}
          <div className="text-center mt-4">
            <p className="text-xs text-gray-500">
              Need help? Contact{' '}
              <a href="mailto:support@carebrew.com" className="text-primary hover:underline">
                support@carebrew.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
