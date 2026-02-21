import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import {
  Mail,
  Lock,
  Loader2,
  Eye,
  EyeOff,
  User,
  Phone,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Stethoscope,
  Users,
  FileText,
  Calendar,
  Shield,
  HeartPulse,
  Activity,
  Award,
  Globe,
  GraduationCap,
  Building2,
  Briefcase,
  Sparkles,
  Hash,
  MapPin,
  Video,
  CreditCard,
  Clock,
  FileCheck,
  BookOpen,
  AlertCircle,
  UserPlus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { authService, CheckEmailResponse } from '@/lib/api/auth.service';

type Step = 0 | 1 | 2 | 3 | 4;

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const inviteToken = searchParams.get('token');
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<Step>(inviteToken ? 1 : 0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Invitation state
  const [inviteLoading, setInviteLoading] = useState(!!inviteToken);
  const [inviteError, setInviteError] = useState('');
  const [inviteData, setInviteData] = useState<{ firstName: string; lastName: string; email: string } | null>(null);

  // Email check state
  const [emailCheckResult, setEmailCheckResult] = useState<CheckEmailResponse | null>(null);
  const [isExistingUser, setIsExistingUser] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [formData, setFormData] = useState({
    // Step 1: Personal Information
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    city: '',
    state: '',
    country: '',
    pincode: '',

    // Step 2: Professional Credentials
    medicalLicenseNumber: '',
    licenseExpiryDate: '',
    medicalCouncilRegistration: '',
    npiNumber: '',
    deaNumber: '',
    primarySpecialization: '',
    subSpecialization: '',
    yearsOfExperience: '',

    // Step 3: Education & Practice
    highestDegree: '',
    university: '',
    graduationYear: '',
    additionalCertifications: '',
    currentHospital: '',
    consultationFee: '',
    availableForTeleconsultation: false,
    languagesSpoken: '',
    consultationHours: '',
    professionalBio: '',

    // Step 4: Security
    password: '',
    confirmPassword: '',
  });

  const updateFormData = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Validate invitation token on mount
  useEffect(() => {
    if (!inviteToken) return;
    const validateToken = async () => {
      try {
        const data = await authService.validateInviteToken(inviteToken);
        setInviteData({ firstName: data.firstName, lastName: data.lastName, email: data.email });
        setFormData(prev => ({
          ...prev,
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          email: data.email || '',
        }));
        setInviteLoading(false);
      } catch (error: any) {
        const message = error.response?.data?.message || error.message || 'Invalid or expired invitation link.';
        setInviteError(message);
        setInviteLoading(false);
      }
    };
    validateToken();
  }, [inviteToken]);

  // Handle email check (Step 0)
  const handleEmailCheck = async () => {
    if (!formData.email) {
      toast.error('Please enter your email address');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      const result = await authService.checkEmail(formData.email);
      setEmailCheckResult(result);

      if (result.exists) {
        if (result.hasDoctorAccess) {
          toast.error('You already have doctor access. Please login instead.');
          setTimeout(() => navigate('/login'), 2000);
          return;
        }

        // User exists but doesn't have doctor access
        setIsExistingUser(true);

        // Pre-fill data from existing user
        if (result.user) {
          setFormData(prev => ({
            ...prev,
            firstName: result.user?.firstName || prev.firstName,
            lastName: result.user?.lastName || prev.lastName,
            phone: result.user?.phone || prev.phone,
            address: result.user?.address || prev.address,
            city: result.user?.city || prev.city,
            state: result.user?.state || prev.state,
            country: result.user?.country || prev.country,
            pincode: result.user?.pincode || prev.pincode,
          }));
        }

        toast.info('You already have an account. Add doctor access to continue.');
      }

      setCurrentStep(1);
    } catch (error: any) {
      console.error('Email check error:', error);
      toast.error(error.message || 'Failed to check email');
    } finally {
      setLoading(false);
    }
  };

  // Send OTP for existing user
  const handleSendOtp = async () => {
    setLoading(true);
    try {
      const result = await authService.sendAddAccessOtp(formData.email);
      setOtpSent(true);
      toast.success('OTP sent to your email');

      // In development, show OTP in console
      if (result.otp) {
        console.log('Development OTP:', result.otp);
      }
    } catch (error: any) {
      console.error('Send OTP error:', error);
      toast.error(error.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  // Add doctor access for existing user
  const handleAddDoctorAccess = async () => {
    if (!otp) {
      toast.error('Please enter the OTP');
      return;
    }

    setLoading(true);
    try {
      await authService.addDoctorAccess({
        email: formData.email,
        otp,
        medicalLicenseNumber: formData.medicalLicenseNumber,
        licenseExpiryDate: formData.licenseExpiryDate || undefined,
        medicalCouncilRegistration: formData.medicalCouncilRegistration || undefined,
        npiNumber: formData.npiNumber || undefined,
        deaNumber: formData.deaNumber || undefined,
        primarySpecialization: formData.primarySpecialization,
        subSpecialization: formData.subSpecialization || undefined,
        yearsOfExperience: formData.yearsOfExperience ? parseInt(formData.yearsOfExperience) : undefined,
        highestDegree: formData.highestDegree || undefined,
        university: formData.university || undefined,
        graduationYear: formData.graduationYear || undefined,
        additionalCertifications: formData.additionalCertifications || undefined,
        currentHospital: formData.currentHospital || undefined,
        consultationFee: formData.consultationFee || undefined,
        availableForTeleconsultation: formData.availableForTeleconsultation,
        languagesSpoken: formData.languagesSpoken || undefined,
        consultationHours: formData.consultationHours || undefined,
        professionalBio: formData.professionalBio || undefined,
      });

      toast.success('Doctor access added successfully!');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (error: any) {
      console.error('Add access error:', error);
      toast.error(error.message || 'Failed to add doctor access');
    } finally {
      setLoading(false);
    }
  };

  const validateStep1 = () => {
    if (!formData.firstName || !formData.lastName || !formData.email) {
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
    if (!formData.medicalLicenseNumber || !formData.primarySpecialization) {
      toast.error('Please fill in medical license number and primary specialization');
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    if (!formData.highestDegree) {
      toast.error('Please fill in your highest degree');
      return false;
    }
    return true;
  };

  const validateStep4 = () => {
    if (!formData.password || !formData.confirmPassword) {
      toast.error('Please enter and confirm your password');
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
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
    if (!passwordRegex.test(formData.password)) {
      toast.error('Password must contain uppercase, lowercase, number and special character');
      return false;
    }
    if (!agreedToTerms) {
      toast.error('Please agree to the terms and conditions');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3);
    } else if (currentStep === 3 && validateStep3()) {
      // For existing users, step 4 is OTP verification, otherwise password
      setCurrentStep(4);
    }
  };

  const handleBack = () => {
    if (currentStep === 1) {
      if (inviteToken) {
        // Don't go back to Step 0 when invited — email is already validated
        return;
      }
      // Go back to email check step
      setCurrentStep(0);
      setEmailCheckResult(null);
      setIsExistingUser(false);
      setOtpSent(false);
      setOtp('');
    } else if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as Step);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateStep4()) return;

    setLoading(true);

    try {
      // Prepare registration data
      const registrationData = {
        // Personal Information
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone || undefined,
        dateOfBirth: formData.dateOfBirth || undefined,
        gender: formData.gender || undefined,
        address: formData.address || undefined,
        city: formData.city || undefined,
        state: formData.state || undefined,
        country: formData.country || undefined,
        pincode: formData.pincode || undefined,

        // Professional Credentials
        medicalLicenseNumber: formData.medicalLicenseNumber,
        licenseExpiryDate: formData.licenseExpiryDate || undefined,
        medicalCouncilRegistration: formData.medicalCouncilRegistration || undefined,
        npiNumber: formData.npiNumber || undefined,
        deaNumber: formData.deaNumber || undefined,
        primarySpecialization: formData.primarySpecialization,
        subSpecialization: formData.subSpecialization || undefined,
        yearsOfExperience: formData.yearsOfExperience ? parseInt(formData.yearsOfExperience) : undefined,

        // Education & Practice
        highestDegree: formData.highestDegree || undefined,
        university: formData.university || undefined,
        graduationYear: formData.graduationYear || undefined,
        additionalCertifications: formData.additionalCertifications || undefined,
        currentHospital: formData.currentHospital || undefined,
        consultationFee: formData.consultationFee || undefined,
        availableForTeleconsultation: formData.availableForTeleconsultation,
        languagesSpoken: formData.languagesSpoken || undefined,
        consultationHours: formData.consultationHours || undefined,
        professionalBio: formData.professionalBio || undefined,

        // Security
        password: formData.password,

        // Invitation token (if present)
        ...(inviteToken ? { inviteToken } : {}),
      };

      // Use authService to register
      await authService.register(registrationData as any);

      toast.success('Registration successful! Redirecting to dashboard...');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (error: any) {
      console.error('Registration error:', error);
      const message = error.message || 'Registration failed. Please try again.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const steps = inviteToken
    ? [
        { number: 1, title: 'Personal Info', icon: User },
        { number: 2, title: 'Credentials', icon: Award },
        { number: 3, title: 'Education & Practice', icon: GraduationCap },
        { number: 4, title: 'Security', icon: Lock },
      ]
    : [
        { number: 0, title: 'Email', icon: Mail },
        { number: 1, title: 'Personal Info', icon: User },
        { number: 2, title: 'Credentials', icon: Award },
        { number: 3, title: 'Education & Practice', icon: GraduationCap },
        { number: 4, title: isExistingUser ? 'Verify OTP' : 'Security', icon: isExistingUser ? Shield : Lock },
      ];

  const stats = [
    { value: '10K+', label: 'Active Doctors' },
    { value: '500+', label: 'Partner Hospitals' },
    { value: '1M+', label: 'Patients Treated' },
    { value: '24/7', label: 'Support' },
  ];

  const features = [
    { icon: Users, title: 'Patient Management', desc: 'Manage your patient cases' },
    { icon: FileText, title: 'Treatment Plans', desc: 'Create detailed proposals' },
    { icon: Calendar, title: 'Smart Scheduling', desc: 'Efficient appointments' },
    { icon: Shield, title: 'Secure Platform', desc: 'HIPAA compliant' },
  ];

  // ── Invitation gate: no token → show "Invitation Required" ──
  if (!inviteToken) {
    return (
      <div className="min-h-screen flex items-center justify-center dark bg-[#0F1D18]">
        <div className="w-full max-w-md text-center p-8">
          <div className="flex justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent shadow-lg shadow-primary/20">
              <Stethoscope className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Invitation Required</h1>
          <p className="text-gray-400 mb-6">
            Doctor registration is by invitation only. Please contact the Super Admin to receive an invitation link.
          </p>
          <div className="p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35] mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <p className="text-sm text-gray-300 text-left">
                If you have received an invitation email, please click the registration link in the email to complete your registration.
              </p>
            </div>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary via-secondary to-accent text-white font-semibold hover:opacity-90 transition-opacity"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  // ── Invitation loading ──
  if (inviteLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center dark bg-[#0F1D18]">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-400 text-lg">Validating your invitation...</p>
        </div>
      </div>
    );
  }

  // ── Invitation error ──
  if (inviteError) {
    return (
      <div className="min-h-screen flex items-center justify-center dark bg-[#0F1D18]">
        <div className="w-full max-w-md text-center p-8">
          <div className="flex justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/20 border border-red-500/30">
              <AlertCircle className="h-8 w-8 text-red-400" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Invalid Invitation</h1>
          <p className="text-gray-400 mb-6">{inviteError}</p>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary via-secondary to-accent text-white font-semibold hover:opacity-90 transition-opacity"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex dark bg-[#0F1D18]">
      {/* Left side - Enhanced Branding */}
      <div className="hidden lg:flex lg:w-[40%] bg-gradient-to-br from-[#0F1D18] via-[#1a2f26] to-[#0F1D18] relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-accent/5 rounded-full blur-3xl" />
        </div>

        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(76,173,124,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(76,173,124,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />

        {/* Floating icons decoration */}
        <div className="absolute top-32 right-12 p-3 bg-[#192A23]/80 backdrop-blur rounded-xl border border-[#2a3f35] animate-pulse">
          <Activity className="h-6 w-6 text-primary" />
        </div>
        <div className="absolute bottom-40 left-10 p-3 bg-[#192A23]/80 backdrop-blur rounded-xl border border-[#2a3f35] animate-pulse delay-300">
          <HeartPulse className="h-6 w-6 text-secondary" />
        </div>

        <div className="relative z-10 flex flex-col justify-center px-8 xl:px-12 py-12">
          {/* Logo */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent shadow-lg shadow-primary/20">
              <Stethoscope className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">CareBrew</h1>
              <p className="text-xs text-primary/80 font-medium">Doctor Portal</p>
            </div>
          </div>

          {/* Tagline */}
          <h2 className="text-2xl xl:text-3xl font-bold text-white leading-tight mb-3">
            Join Our Network of
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">
              Healthcare Experts
            </span>
          </h2>

          <p className="text-sm text-gray-400 mb-5 max-w-md">
            Register to access comprehensive patient management tools, treatment planning, and collaborate with healthcare teams.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-2 mb-5">
            {stats.map((stat, index) => (
              <div key={index} className="text-center p-2 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
                <div className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
                  {stat.value}
                </div>
                <div className="text-xs text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Progress Steps */}
          <div className="space-y-2 mb-5">
            {steps.map((step) => {
              const StepIcon = step.icon;
              const isActive = currentStep === step.number;
              const isCompleted = currentStep > step.number;

              return (
                <div
                  key={step.number}
                  className={cn(
                    'flex items-center gap-3 p-2 rounded-xl transition-all',
                    isActive && 'bg-primary/10 border border-primary/20',
                    isCompleted && 'opacity-60'
                  )}
                >
                  <div
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-full transition-all',
                      isActive && 'bg-primary text-white',
                      isCompleted && 'bg-primary/20 text-primary',
                      !isActive && !isCompleted && 'bg-[#192A23] text-gray-500'
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <StepIcon className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <p className={cn(
                      'font-medium text-xs',
                      isActive ? 'text-white' : 'text-gray-400'
                    )}>
                      Step {step.number}
                    </p>
                    <p className={cn(
                      'text-xs',
                      isActive ? 'text-primary' : 'text-gray-500'
                    )}>
                      {step.title}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Features */}
          <div className="grid grid-cols-2 gap-2">
            {features.map((feature, index) => (
              <div
                key={index}
                className="flex items-start gap-2 p-2 rounded-lg bg-[#192A23]/30 border border-[#2a3f35]/50"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <feature.icon className="h-3.5 w-3.5 text-primary" />
                </div>
                <div>
                  <div className="font-medium text-white text-xs">{feature.title}</div>
                  <div className="text-xs text-gray-500">{feature.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Trust badges */}
          <div className="flex items-center gap-4 mt-5 pt-4 border-t border-[#2a3f35]">
            <div className="flex items-center gap-1 text-gray-400 text-xs">
              <Award className="h-4 w-4 text-primary" />
              <span>Verified</span>
            </div>
            <div className="flex items-center gap-1 text-gray-400 text-xs">
              <Globe className="h-4 w-4 text-primary" />
              <span>Global</span>
            </div>
            <div className="flex items-center gap-1 text-gray-400 text-xs">
              <Shield className="h-4 w-4 text-primary" />
              <span>HIPAA</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Registration Form */}
      <div className="w-full lg:w-[60%] flex items-start justify-center bg-[#0F1D18] p-4 lg:p-6 overflow-y-auto max-h-screen">
        <div className="w-full max-w-3xl py-4">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-secondary to-accent">
              <Stethoscope className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">CareBrew</h1>
              <p className="text-xs text-primary/80 font-medium">Doctor Portal</p>
            </div>
          </div>

          {/* Mobile Progress */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-4">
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

          {/* Form Header */}
          <div className="text-center mb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-3">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs text-primary font-medium">Step {inviteToken ? currentStep : currentStep + 1} of {inviteToken ? 4 : 5}</span>
            </div>
            <h2 className="text-xl font-bold text-white mb-1">
              {currentStep === 0 && 'Enter Your Email'}
              {currentStep === 1 && 'Personal Information'}
              {currentStep === 2 && 'Professional Credentials'}
              {currentStep === 3 && 'Education & Practice Details'}
              {currentStep === 4 && (isExistingUser ? 'Verify Your Identity' : 'Create Your Password')}
            </h2>
            <p className="text-gray-400 text-sm">
              {currentStep === 0 && "Let's start by checking if you already have an account"}
              {currentStep === 1 && (isExistingUser ? 'Verify your information (pre-filled from your account)' : 'Tell us about yourself')}
              {currentStep === 2 && 'Share your medical credentials and license details'}
              {currentStep === 3 && 'Provide your education and practice information'}
              {currentStep === 4 && (isExistingUser ? 'Enter the OTP sent to your email' : 'Secure your account with a strong password')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Step 0: Email Check */}
            {currentStep === 0 && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <Mail className="h-4 w-4 text-primary" />
                    Email Address
                  </h3>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-300">Enter your email to get started *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                      <Input
                        type="email"
                        placeholder="doctor@example.com"
                        className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.email}
                        onChange={(e) => updateFormData('email', e.target.value)}
                        required
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      We'll check if you already have an account with CareBrew
                    </p>
                  </div>
                </div>

                {/* Info Notice */}
                <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="flex items-start gap-2">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/20">
                      <UserPlus className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-300 font-medium">Cross-Portal Registration</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        If you're already registered as a patient or hospital admin, you can add doctor access using the same email without creating a new account.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Continue Button */}
                <Button
                  type="button"
                  onClick={handleEmailCheck}
                  disabled={loading || !formData.email}
                  className="w-full h-10 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      Continue
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            )}

            {/* Step 1: Personal Information */}
            {currentStep === 1 && (
              <div className="space-y-4 animate-fade-in">
                {/* Basic Info Section */}
                <div className="p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <User className="h-4 w-4 text-primary" />
                    Basic Information
                  </h3>

                  {/* Name Row */}
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">First Name *</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="John"
                          className={cn("h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary", inviteData && "opacity-60 cursor-not-allowed")}
                          value={formData.firstName}
                          onChange={(e) => updateFormData('firstName', e.target.value)}
                          readOnly={!!inviteData}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Last Name *</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="Doe"
                          className={cn("h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary", inviteData && "opacity-60 cursor-not-allowed")}
                          value={formData.lastName}
                          onChange={(e) => updateFormData('lastName', e.target.value)}
                          readOnly={!!inviteData}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Email & Phone */}
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Email Address *</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="email"
                          placeholder="doctor@example.com"
                          className={cn("h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary", inviteData && "opacity-60 cursor-not-allowed")}
                          value={formData.email}
                          onChange={(e) => updateFormData('email', e.target.value)}
                          readOnly={!!inviteData}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="tel"
                          placeholder="+1 (555) 000-0000"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.phone}
                          onChange={(e) => updateFormData('phone', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* DOB & Gender */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Date of Birth</label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="date"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.dateOfBirth}
                          onChange={(e) => updateFormData('dateOfBirth', e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Gender</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="e.g., Male, Female, Other"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.gender}
                          onChange={(e) => updateFormData('gender', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Address Section */}
                <div className="p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    Address Information
                  </h3>

                  <div className="space-y-1.5 mb-3">
                    <label className="text-xs font-medium text-gray-300">Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                      <Input
                        type="text"
                        placeholder="123 Medical Center Drive"
                        className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.address}
                        onChange={(e) => updateFormData('address', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">City</label>
                      <Input
                        type="text"
                        placeholder="New York"
                        className="h-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.city}
                        onChange={(e) => updateFormData('city', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">State</label>
                      <Input
                        type="text"
                        placeholder="NY"
                        className="h-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.state}
                        onChange={(e) => updateFormData('state', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Country</label>
                      <Input
                        type="text"
                        placeholder="USA"
                        className="h-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.country}
                        onChange={(e) => updateFormData('country', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Pincode</label>
                      <Input
                        type="text"
                        placeholder="10001"
                        className="h-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.pincode}
                        onChange={(e) => updateFormData('pincode', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Professional Credentials */}
            {currentStep === 2 && (
              <div className="space-y-4 animate-fade-in">
                {/* Medical License Section */}
                <div className="p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <FileCheck className="h-4 w-4 text-primary" />
                    Medical License & Registration
                  </h3>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Medical License Number *</label>
                      <div className="relative">
                        <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="e.g., MD-123456789"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.medicalLicenseNumber}
                          onChange={(e) => updateFormData('medicalLicenseNumber', e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">License Expiry Date</label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="date"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.licenseExpiryDate}
                          onChange={(e) => updateFormData('licenseExpiryDate', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Medical Council Registration</label>
                      <div className="relative">
                        <FileCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="e.g., MCI/NMC, GMC, AMC"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.medicalCouncilRegistration}
                          onChange={(e) => updateFormData('medicalCouncilRegistration', e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">NPI Number (US)</label>
                      <div className="relative">
                        <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="e.g., 1234567890"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.npiNumber}
                          onChange={(e) => updateFormData('npiNumber', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-300">DEA Number (US - for prescriptions)</label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                      <Input
                        type="text"
                        placeholder="e.g., AB1234567"
                        className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.deaNumber}
                        onChange={(e) => updateFormData('deaNumber', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Specialization Section */}
                <div className="p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-primary" />
                    Specialization
                  </h3>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Primary Specialization *</label>
                      <div className="relative">
                        <Stethoscope className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="e.g., Cardiology, Neurology, Pediatrics"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.primarySpecialization}
                          onChange={(e) => updateFormData('primarySpecialization', e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Sub-Specialization</label>
                      <div className="relative">
                        <Stethoscope className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="e.g., Interventional Cardiology"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.subSpecialization}
                          onChange={(e) => updateFormData('subSpecialization', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-300">Years of Experience</label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                      <Input
                        type="number"
                        placeholder="e.g., 10"
                        min="0"
                        className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.yearsOfExperience}
                        onChange={(e) => updateFormData('yearsOfExperience', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Verification Notice */}
                <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="flex items-start gap-2">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/20">
                      <Shield className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-300 font-medium">Credential Verification</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Your medical credentials will be verified with the relevant medical board before account activation.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Education & Practice */}
            {currentStep === 3 && (
              <div className="space-y-4 animate-fade-in">
                {/* Education Section */}
                <div className="p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-primary" />
                    Education & Qualifications
                  </h3>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Highest Degree *</label>
                      <div className="relative">
                        <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="e.g., MBBS, MD, MS, DM, MCh"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.highestDegree}
                          onChange={(e) => updateFormData('highestDegree', e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Graduation Year</label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="e.g., 2015"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.graduationYear}
                          onChange={(e) => updateFormData('graduationYear', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 mb-3">
                    <label className="text-xs font-medium text-gray-300">University / Medical College</label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                      <Input
                        type="text"
                        placeholder="e.g., Harvard Medical School, AIIMS"
                        className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.university}
                        onChange={(e) => updateFormData('university', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-300">Additional Certifications / Fellowships</label>
                    <div className="relative">
                      <Award className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                      <textarea
                        placeholder="e.g., FACC, FRCP, Board Certifications..."
                        className="w-full min-h-[60px] pl-10 pr-3 py-2.5 text-sm bg-[#0F1D18] border border-[#2a3f35] rounded-md text-white placeholder:text-gray-500 focus:border-primary focus:outline-none resize-none"
                        value={formData.additionalCertifications}
                        onChange={(e) => updateFormData('additionalCertifications', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Practice Details Section */}
                <div className="p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-primary" />
                    Practice Details
                  </h3>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Current Hospital / Clinic</label>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="e.g., City General Hospital"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.currentHospital}
                          onChange={(e) => updateFormData('currentHospital', e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Consultation Fee Range</label>
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="e.g., $100-$200 or ₹500-₹1000"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.consultationFee}
                          onChange={(e) => updateFormData('consultationFee', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Languages Spoken</label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="e.g., English, Hindi, Spanish"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.languagesSpoken}
                          onChange={(e) => updateFormData('languagesSpoken', e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Consultation Hours</label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="e.g., Mon-Fri 9AM-5PM"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.consultationHours}
                          onChange={(e) => updateFormData('consultationHours', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Teleconsultation Toggle */}
                  <label
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all mb-3',
                      formData.availableForTeleconsultation
                        ? 'bg-primary/10 border-primary/30'
                        : 'bg-[#0F1D18] border-[#2a3f35] hover:border-[#3a4f45]'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={formData.availableForTeleconsultation}
                      onChange={(e) => updateFormData('availableForTeleconsultation', e.target.checked)}
                      className="sr-only"
                    />
                    <Video className={cn(
                      'h-5 w-5',
                      formData.availableForTeleconsultation ? 'text-primary' : 'text-gray-500'
                    )} />
                    <div>
                      <span className={cn(
                        'text-sm font-medium',
                        formData.availableForTeleconsultation ? 'text-white' : 'text-gray-400'
                      )}>
                        Available for Teleconsultation
                      </span>
                      <p className="text-xs text-gray-500">Enable online video consultations with patients</p>
                    </div>
                  </label>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-300">Professional Bio / About</label>
                    <div className="relative">
                      <BookOpen className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                      <textarea
                        placeholder="Brief description about your expertise, approach to patient care, and notable achievements..."
                        className="w-full min-h-[80px] pl-10 pr-3 py-2.5 text-sm bg-[#0F1D18] border border-[#2a3f35] rounded-md text-white placeholder:text-gray-500 focus:border-primary focus:outline-none resize-none"
                        value={formData.professionalBio}
                        onChange={(e) => updateFormData('professionalBio', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Security (for new users) or OTP Verification (for existing users) */}
            {currentStep === 4 && (
              <div className="space-y-4 animate-fade-in">
                {isExistingUser ? (
                  /* OTP Verification for existing users */
                  <>
                    {/* Existing User Notice */}
                    <div className="p-3 rounded-xl bg-secondary/10 border border-secondary/20">
                      <div className="flex items-start gap-2">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-secondary/20">
                          <AlertCircle className="h-3.5 w-3.5 text-secondary" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-300 font-medium">Adding Doctor Access</p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            You're adding doctor access to your existing CareBrew account ({formData.email}).
                            {emailCheckResult?.hasPatientAccess && ' You already have patient access.'}
                            {emailCheckResult?.hasHospitalAccess && ' You already have hospital admin access.'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Send OTP Button */}
                    {!otpSent ? (
                      <Button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={loading}
                        className="w-full h-10 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25"
                      >
                        {loading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <Mail className="h-4 w-4 mr-2" />
                            Send Verification OTP
                          </>
                        )}
                      </Button>
                    ) : (
                      <>
                        {/* OTP Input */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-gray-300">Enter OTP *</label>
                          <div className="relative">
                            <Shield className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                            <Input
                              type="text"
                              placeholder="Enter 6-digit OTP"
                              className="h-10 pl-10 text-sm bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary text-center tracking-widest"
                              value={otp}
                              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                              maxLength={6}
                            />
                          </div>
                          <p className="text-xs text-gray-500">
                            OTP sent to {formData.email}.{' '}
                            <button
                              type="button"
                              onClick={handleSendOtp}
                              className="text-primary hover:underline"
                              disabled={loading}
                            >
                              Resend OTP
                            </button>
                          </p>
                        </div>

                        {/* Submit Button for existing users */}
                        <Button
                          type="button"
                          onClick={handleAddDoctorAccess}
                          disabled={loading || otp.length !== 6}
                          className="w-full h-10 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25"
                        >
                          {loading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <>
                              Add Doctor Access
                              <ArrowRight className="h-4 w-4 ml-2" />
                            </>
                          )}
                        </Button>
                      </>
                    )}
                  </>
                ) : (
                  /* Password creation for new users */
                  <>
                {/* Password */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-300">Password *</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Create a strong password"
                      className="h-10 pl-10 pr-10 text-sm bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                      value={formData.password}
                      onChange={(e) => updateFormData('password', e.target.value)}
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {[
                      { label: '8+ characters', valid: formData.password.length >= 8 },
                      { label: 'Uppercase', valid: /[A-Z]/.test(formData.password) },
                      { label: 'Lowercase', valid: /[a-z]/.test(formData.password) },
                      { label: 'Number', valid: /\d/.test(formData.password) },
                      { label: 'Special char', valid: /[@$!%*?&]/.test(formData.password) },
                    ].map((rule) => (
                      <div key={rule.label} className="flex items-center gap-1.5 text-xs">
                        <div className={cn(
                          'h-3.5 w-3.5 rounded-full flex items-center justify-center',
                          rule.valid ? 'bg-primary/20' : 'bg-[#2a3f35]'
                        )}>
                          <CheckCircle2 className={cn(
                            'h-2.5 w-2.5',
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
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-300">Confirm Password *</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    <Input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm your password"
                      className="h-10 pl-10 pr-10 text-sm bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                      value={formData.confirmPassword}
                      onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {formData.confirmPassword && (
                    <div className="flex items-center gap-1.5 text-xs">
                      <div className={cn(
                        'h-3.5 w-3.5 rounded-full flex items-center justify-center',
                        formData.password === formData.confirmPassword ? 'bg-primary/20' : 'bg-destructive/20'
                      )}>
                        <CheckCircle2 className={cn(
                          'h-2.5 w-2.5',
                          formData.password === formData.confirmPassword ? 'text-primary' : 'text-destructive'
                        )} />
                      </div>
                      <span className={formData.password === formData.confirmPassword ? 'text-primary' : 'text-destructive'}>
                        {formData.password === formData.confirmPassword ? 'Passwords match' : 'Passwords do not match'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Terms & Conditions */}
                <div className="p-3 rounded-xl bg-[#192A23] border border-[#2a3f35]">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-[#2a3f35] bg-[#0F1D18] text-primary focus:ring-primary/20"
                    />
                    <span className="text-xs text-gray-400">
                      I agree to the{' '}
                      <a href="#" className="text-primary hover:underline">Terms of Service</a>,{' '}
                      <a href="#" className="text-primary hover:underline">Privacy Policy</a>, and{' '}
                      <a href="#" className="text-primary hover:underline">Medical Practice Agreement</a>.
                      I confirm that all information provided is accurate and I am a licensed medical professional.
                    </span>
                  </label>
                </div>

                {/* Review Notice */}
                <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="flex items-start gap-2">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/20">
                      <Shield className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-300 font-medium">Verification Required</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        After registration, your credentials will be verified with the relevant medical board. This typically takes 24-48 hours.
                      </p>
                    </div>
                  </div>
                </div>
                  </>
                )}
              </div>
            )}

            {/* Navigation Buttons - only show for steps 1-3, or step 4 for new users */}
            {currentStep > 0 && !(currentStep === 4 && isExistingUser) && (
              <div className="flex gap-3 pt-2">
                {currentStep > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBack}
                    className="flex-1 h-10 border-[#2a3f35] text-white hover:bg-[#192A23]"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                  </Button>
                )}

                {currentStep < 4 ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    className="flex-1 h-10 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25"
                  >
                    Continue
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                ) : (
                  !isExistingUser && (
                    <Button
                      type="submit"
                      className="flex-1 h-10 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25"
                      disabled={loading}
                    >
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          Submit Registration
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </>
                      )}
                    </Button>
                  )
                )}
              </div>
            )}
          </form>

          {/* Sign In Link */}
          <div className="text-center mt-4">
            <p className="text-xs text-gray-500">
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
