import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useRegister } from '@/hooks/useAuth';
import { validateInviteToken } from '@/api/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Mail,
  Lock,
  Loader2,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Plane,
  Users,
  Globe,
  Building2,
  User,
  Shield,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type Step = 1 | 2;

interface InvitationData {
  firstName: string;
  lastName: string;
  email: string;
  agencyName?: string;
  type: string;
}

export default function Register() {
  const navigate = useNavigate();
  const register = useRegister();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [inviteLoading, setInviteLoading] = useState(!!token);
  const [inviteError, setInviteError] = useState('');
  const [invitationData, setInvitationData] = useState<InvitationData | null>(null);

  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [formData, setFormData] = useState({
    agencyName: '',
    agencyEmail: '',
    ownerFirstName: '',
    ownerLastName: '',
    ownerEmail: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Validate invitation token on mount
  useEffect(() => {
    if (!token) return;

    const validate = async () => {
      try {
        const data = await validateInviteToken(token);
        setInvitationData(data);
        setFormData((prev) => ({
          ...prev,
          ownerFirstName: data.firstName || '',
          ownerLastName: data.lastName || '',
          ownerEmail: data.email || '',
          agencyName: data.agencyName || '',
        }));
      } catch (error: any) {
        setInviteError(
          error.response?.data?.message || 'Invalid or expired invitation token'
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
      <div className="min-h-screen flex dark">
        {/* Left side - Branding */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#0F1D18] via-[#1a2f26] to-[#0F1D18] relative overflow-hidden">
          <div className="absolute inset-0">
            <div className="absolute top-20 left-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
            <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(rgba(76,173,124,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(76,173,124,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />
          <div className="relative z-10 flex flex-col justify-center px-12 xl:px-20">
            <div className="flex items-center gap-4 mb-12">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent shadow-lg shadow-primary/20">
                <Plane className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">CareBrew+</h1>
                <p className="text-sm text-primary/80 font-medium">Agency Portal</p>
              </div>
            </div>
            <h2 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-6">
              Medical Tourism
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">
                Made Simple
              </span>
            </h2>
            <p className="text-lg text-gray-400 mb-10 max-w-md">
              Connect patients with world-class healthcare providers. Manage bookings, travel, and treatments effortlessly.
            </p>
          </div>
        </div>

        {/* Right side - Invitation Required */}
        <div className="w-full lg:w-1/2 flex items-center justify-center bg-[#0F1D18] p-6 lg:p-12">
          <div className="w-full max-w-md text-center">
            <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-secondary to-accent">
                <Plane className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">CareBrew+</h1>
                <p className="text-xs text-primary/80 font-medium">Agency Portal</p>
              </div>
            </div>

            <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-6">
              <Shield className="h-10 w-10 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">Invitation Required</h2>
            <p className="text-gray-400 mb-8 max-w-sm mx-auto">
              Agency registration is by invitation only. Please contact the Super Admin to receive an invitation link to register your agency.
            </p>
            <Link to="/login">
              <Button className="h-12 px-8 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25">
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
            <Button className="h-12 px-8 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold">
              Back to Sign In
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.agencyName.trim()) {
      newErrors.agencyName = 'Agency name is required';
    }

    if (!formData.agencyEmail.trim()) {
      newErrors.agencyEmail = 'Agency email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.agencyEmail)) {
      newErrors.agencyEmail = 'Invalid email format';
    }

    if (!formData.ownerFirstName.trim()) {
      newErrors.ownerFirstName = 'First name is required';
    }

    if (!formData.ownerLastName.trim()) {
      newErrors.ownerLastName = 'Last name is required';
    }

    if (!formData.ownerEmail.trim()) {
      newErrors.ownerEmail = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.ownerEmail)) {
      newErrors.ownerEmail = 'Invalid email format';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!agreedToTerms) {
      newErrors.terms = 'You must agree to the terms';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as Step);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateStep2()) return;

    try {
      await register.mutateAsync({
        agencyName: formData.agencyName,
        agencyEmail: formData.agencyEmail,
        ownerFirstName: formData.ownerFirstName,
        ownerLastName: formData.ownerLastName,
        ownerEmail: formData.ownerEmail,
        password: formData.password,
        inviteToken: token || undefined,
      });
      navigate('/');
    } catch (error) {
      console.error('Registration error:', error);
    }
  };

  const steps = [
    { number: 1, title: 'Agency Details', icon: Building2 },
    { number: 2, title: 'Security', icon: Lock },
  ];

  return (
    <div className="min-h-screen flex dark">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-[#0F1D18] via-[#1a2f26] to-[#0F1D18] relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-32 right-10 w-80 h-80 bg-secondary/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
        </div>

        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(76,173,124,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(76,173,124,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />

        <div className="relative z-10 flex flex-col justify-center px-10 xl:px-16">
          {/* Logo */}
          <div className="flex items-center gap-4 mb-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent shadow-lg shadow-primary/20">
              <Plane className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">CareBrew+</h1>
              <p className="text-sm text-primary/80 font-medium">Agency Portal</p>
            </div>
          </div>

          {/* Tagline */}
          <h2 className="text-3xl xl:text-4xl font-bold text-white leading-tight mb-6">
            Start Your
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">
              Agency Journey
            </span>
          </h2>

          <p className="text-base text-gray-400 mb-8 max-w-sm">
            Register your medical tourism agency and connect with world-class healthcare providers.
          </p>

          {/* Progress Steps */}
          <div className="space-y-4">
            {steps.map((step) => {
              const StepIcon = step.icon;
              const isActive = currentStep === step.number;
              const isCompleted = currentStep > step.number;

              return (
                <div
                  key={step.number}
                  className={cn(
                    'flex items-center gap-4 p-4 rounded-xl transition-all',
                    isActive && 'bg-primary/10 border border-primary/20',
                    isCompleted && 'opacity-60'
                  )}
                >
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full transition-all',
                      isActive && 'bg-primary text-white',
                      isCompleted && 'bg-primary/20 text-primary',
                      !isActive && !isCompleted && 'bg-[#192A23] text-gray-500'
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <StepIcon className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <p className={cn(
                      'font-medium',
                      isActive ? 'text-white' : 'text-gray-400'
                    )}>
                      Step {step.number}
                    </p>
                    <p className={cn(
                      'text-sm',
                      isActive ? 'text-primary' : 'text-gray-500'
                    )}>
                      {step.title}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right side - Registration Form */}
      <div className="w-full lg:w-3/5 flex items-center justify-center bg-[#0F1D18] p-6 lg:p-8 overflow-y-auto">
        <div className="w-full max-w-xl">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-secondary to-accent">
              <Plane className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">CareBrew+</h1>
              <p className="text-xs text-primary/80 font-medium">Agency Portal</p>
            </div>
          </div>

          {/* Mobile Progress */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-6">
            {steps.map((step) => (
              <div
                key={step.number}
                className={cn(
                  'h-2 rounded-full transition-all',
                  step.number === currentStep ? 'w-8 bg-primary' : 'w-2',
                  step.number < currentStep && 'bg-primary/50',
                  step.number > currentStep && 'bg-[#2a3f35]'
                )}
              />
            ))}
          </div>

          {/* Invitation Banner */}
          {invitationData && (
            <div className="mb-6 p-4 rounded-xl bg-primary/5 border border-primary/20">
              <div className="flex items-center gap-2 text-primary text-sm font-medium mb-1">
                <CheckCircle2 className="h-4 w-4" />
                Invitation Verified
              </div>
              <p className="text-xs text-gray-400">
                You've been invited to register as an agency. Some fields have been pre-filled from your invitation.
              </p>
            </div>
          )}

          {/* Form Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm text-primary font-medium">Step {currentStep} of 2</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {currentStep === 1 && 'Agency & Owner Details'}
              {currentStep === 2 && 'Create Your Password'}
            </h2>
            <p className="text-gray-400 text-sm">
              {currentStep === 1 && 'Tell us about your agency and the primary account owner'}
              {currentStep === 2 && 'Secure your account with a strong password'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Step 1: Agency & Owner Details */}
            {currentStep === 1 && (
              <div className="space-y-5 animate-fade-in">
                {/* Agency Information */}
                <div className="p-4 rounded-xl bg-[#192A23] border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    Agency Information
                  </h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300">Agency Name *</label>
                      <Input
                        type="text"
                        placeholder="Medical Tourism Agency Ltd."
                        className={cn(
                          "h-12 bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary",
                          invitationData?.agencyName && "bg-[#0F1D18]/50 text-gray-300",
                          errors.agencyName && "border-red-500"
                        )}
                        value={formData.agencyName}
                        onChange={(e) => handleChange('agencyName', e.target.value)}
                        readOnly={!!invitationData?.agencyName}
                      />
                      {errors.agencyName && (
                        <p className="text-sm text-red-500">{errors.agencyName}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300">Agency Email *</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                        <Input
                          type="email"
                          placeholder="contact@agency.com"
                          className={cn(
                            "h-12 pl-12 bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary",
                            errors.agencyEmail && "border-red-500"
                          )}
                          value={formData.agencyEmail}
                          onChange={(e) => handleChange('agencyEmail', e.target.value)}
                        />
                      </div>
                      {errors.agencyEmail && (
                        <p className="text-sm text-red-500">{errors.agencyEmail}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Owner Information */}
                <div className="p-4 rounded-xl bg-[#192A23] border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                    <User className="h-4 w-4 text-primary" />
                    Owner Information
                  </h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">First Name *</label>
                        <Input
                          type="text"
                          placeholder="John"
                          className={cn(
                            "h-12 bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary",
                            invitationData && "bg-[#0F1D18]/50 text-gray-300",
                            errors.ownerFirstName && "border-red-500"
                          )}
                          value={formData.ownerFirstName}
                          onChange={(e) => handleChange('ownerFirstName', e.target.value)}
                          readOnly={!!invitationData}
                        />
                        {errors.ownerFirstName && (
                          <p className="text-sm text-red-500">{errors.ownerFirstName}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Last Name *</label>
                        <Input
                          type="text"
                          placeholder="Doe"
                          className={cn(
                            "h-12 bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary",
                            invitationData && "bg-[#0F1D18]/50 text-gray-300",
                            errors.ownerLastName && "border-red-500"
                          )}
                          value={formData.ownerLastName}
                          onChange={(e) => handleChange('ownerLastName', e.target.value)}
                          readOnly={!!invitationData}
                        />
                        {errors.ownerLastName && (
                          <p className="text-sm text-red-500">{errors.ownerLastName}</p>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300">Email Address *</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                        <Input
                          type="email"
                          placeholder="john.doe@example.com"
                          className={cn(
                            "h-12 pl-12 bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary",
                            invitationData && "bg-[#0F1D18]/50 text-gray-300",
                            errors.ownerEmail && "border-red-500"
                          )}
                          value={formData.ownerEmail}
                          onChange={(e) => handleChange('ownerEmail', e.target.value)}
                          readOnly={!!invitationData}
                        />
                      </div>
                      {errors.ownerEmail && (
                        <p className="text-sm text-red-500">{errors.ownerEmail}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Security */}
            {currentStep === 2 && (
              <div className="space-y-5 animate-fade-in">
                {/* Password */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Password *</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Minimum 8 characters"
                      className={cn(
                        "h-12 pl-12 pr-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary",
                        errors.password && "border-red-500"
                      )}
                      value={formData.password}
                      onChange={(e) => handleChange('password', e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-sm text-red-500">{errors.password}</p>
                  )}
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {[
                      { label: '8+ characters', valid: formData.password.length >= 8 },
                      { label: 'Uppercase letter', valid: /[A-Z]/.test(formData.password) },
                      { label: 'Lowercase letter', valid: /[a-z]/.test(formData.password) },
                      { label: 'Number', valid: /\d/.test(formData.password) },
                    ].map((rule) => (
                      <div key={rule.label} className="flex items-center gap-2 text-xs">
                        <div className={cn(
                          'h-4 w-4 rounded-full flex items-center justify-center',
                          rule.valid ? 'bg-primary/20' : 'bg-[#2a3f35]'
                        )}>
                          <CheckCircle2 className={cn(
                            'h-3 w-3',
                            rule.valid ? 'text-primary' : 'text-gray-600'
                          )} />
                        </div>
                        <span className={rule.valid ? 'text-gray-300' : 'text-gray-500'}>
                          {rule.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Confirm Password *</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <Input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Re-enter password"
                      className={cn(
                        "h-12 pl-12 pr-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary",
                        errors.confirmPassword && "border-red-500"
                      )}
                      value={formData.confirmPassword}
                      onChange={(e) => handleChange('confirmPassword', e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-sm text-red-500">{errors.confirmPassword}</p>
                  )}
                  {formData.confirmPassword && (
                    <div className="flex items-center gap-2 text-xs">
                      <div className={cn(
                        'h-4 w-4 rounded-full flex items-center justify-center',
                        formData.password === formData.confirmPassword ? 'bg-primary/20' : 'bg-red-500/20'
                      )}>
                        <CheckCircle2 className={cn(
                          'h-3 w-3',
                          formData.password === formData.confirmPassword ? 'text-primary' : 'text-red-500'
                        )} />
                      </div>
                      <span className={formData.password === formData.confirmPassword ? 'text-primary' : 'text-red-500'}>
                        {formData.password === formData.confirmPassword ? 'Passwords match' : 'Passwords do not match'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Terms & Conditions */}
                <div className="p-4 rounded-xl bg-[#192A23] border border-[#2a3f35]">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-[#2a3f35] bg-[#0F1D18] text-primary focus:ring-primary/20"
                    />
                    <span className="text-sm text-gray-400">
                      I agree to the{' '}
                      <a href="#" className="text-primary hover:underline">Terms of Service</a>,{' '}
                      <a href="#" className="text-primary hover:underline">Privacy Policy</a>, and{' '}
                      <a href="#" className="text-primary hover:underline">Partner Agreement</a>.
                    </span>
                  </label>
                  {errors.terms && (
                    <p className="text-sm text-red-500 mt-2">{errors.terms}</p>
                  )}
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4 pt-4">
              {currentStep > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBack}
                  className="flex-1 h-12 border-[#2a3f35] text-white hover:bg-[#192A23]"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              )}

              {currentStep < 2 ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 h-12 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25"
                >
                  Continue
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  className="flex-1 h-12 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25"
                  disabled={register.isPending}
                >
                  {register.isPending ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      Create Account
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>

          {/* Sign In Link */}
          <div className="text-center mt-6">
            <p className="text-sm text-gray-500">
              Already have an account?{' '}
              <Link to="/login" className="text-primary font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
