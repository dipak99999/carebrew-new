import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { apiClient, tokenManager } from '@/lib/api-client';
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
  Building2,
  Users,
  FileText,
  BarChart3,
  Shield,
  Stethoscope,
  HeartPulse,
  Activity,
  Award,
  Globe,
  MapPin,
  Briefcase,
  Sparkles,
  Hash,
  Bed,
  Clock,
  Link as LinkIcon,
  Ambulance,
  Syringe,
  Pill,
  CalendarDays,
  AlertCircle,
  UserPlus,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CheckEmailResponse {
  exists: boolean;
  message?: string;
  hasPatientAccess?: boolean;
  hasDoctorAccess?: boolean;
  hasHospitalAccess?: boolean;
  user?: {
    firstName: string;
    lastName: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    pincode?: string;
  };
}

type Step = 0 | 1 | 2 | 3;


export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const inviteToken = searchParams.get('token');
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<Step>(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Invitation state
  const [inviteLoading, setInviteLoading] = useState(!!inviteToken);
  const [inviteError, setInviteError] = useState('');
  const [inviteData, setInviteData] = useState<{ firstName: string; lastName: string; email: string; hospitalName: string } | null>(null);

  // Email check state
  const [emailCheckResult, setEmailCheckResult] = useState<CheckEmailResponse | null>(null);
  const [isExistingUser, setIsExistingUser] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  // Validate invitation token on mount
  useEffect(() => {
    if (!inviteToken) return;

    const validateToken = async () => {
      setInviteLoading(true);
      try {
        const response = await apiClient.get(`/auth/invite/validate/${inviteToken}`);
        const data = (response.data as any).data || response.data;
        setInviteData({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          hospitalName: data.hospitalName,
        });
        // Pre-fill form and skip to step 1
        setFormData(prev => ({
          ...prev,
          adminFirstName: data.firstName,
          adminLastName: data.lastName,
          adminEmail: data.email,
          hospitalName: data.hospitalName || '',
        }));
        setCurrentStep(1);
      } catch (error: any) {
        const message = error.response?.data?.message || 'Invalid or expired invitation';
        setInviteError(message);
      } finally {
        setInviteLoading(false);
      }
    };

    validateToken();
  }, [inviteToken]);

  const [formData, setFormData] = useState({
    // Step 1: Hospital & Admin Information
    hospitalName: '',
    hospitalEmail: '',
    hospitalPhone: '',
    hospitalAddress: '',
    hospitalCity: '',
    hospitalState: '',
    hospitalCountry: '',
    hospitalPincode: '',
    adminFirstName: '',
    adminLastName: '',
    adminEmail: '',
    adminPhone: '',
    adminDesignation: '',

    // Step 2: Hospital Profile & Services
    hospitalType: '',
    registrationNumber: '',
    taxId: '',
    accreditation: '',
    accreditationNumber: '',
    yearEstablished: '',
    websiteUrl: '',
    totalBeds: '',
    icuBeds: '',
    operationTheaters: '',
    specialties: '',
    hasEmergency: false,
    emergencyOpen24x7: false,
    hasAmbulance: false,
    hasBloodBank: false,
    hasPharmacy: false,
    hasDiagnostics: false,
    numberOfDoctors: '',
    numberOfNurses: '',

    // Step 3: Security
    password: '',
    confirmPassword: '',
  });

  const updateFormData = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Handle email check (Step 0)
  const handleEmailCheck = async () => {
    if (!formData.adminEmail) {
      toast.error('Please enter your email address');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.adminEmail)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.post('/auth/check-email', { email: formData.adminEmail });
      const result = (response.data as any).data || response.data;
      setEmailCheckResult(result);

      if (result.exists) {
        if (result.hasHospitalAccess) {
          toast.error('You already have hospital access. Please login instead.');
          setTimeout(() => navigate('/login'), 2000);
          return;
        }

        // User exists but doesn't have hospital access
        setIsExistingUser(true);

        // Pre-fill data from existing user
        if (result.user) {
          setFormData(prev => ({
            ...prev,
            adminFirstName: result.user?.firstName || prev.adminFirstName,
            adminLastName: result.user?.lastName || prev.adminLastName,
            adminPhone: result.user?.phone || prev.adminPhone,
            hospitalAddress: result.user?.address || prev.hospitalAddress,
            hospitalCity: result.user?.city || prev.hospitalCity,
            hospitalState: result.user?.state || prev.hospitalState,
            hospitalCountry: result.user?.country || prev.hospitalCountry,
            hospitalPincode: result.user?.pincode || prev.hospitalPincode,
          }));
        }

        toast.info('You already have an account. Add hospital access to continue.');
      }

      setCurrentStep(1);
    } catch (error: any) {
      console.error('Email check error:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to check email');
    } finally {
      setLoading(false);
    }
  };

  // Send OTP for existing user
  const handleSendOtp = async () => {
    setLoading(true);
    try {
      const response = await apiClient.post('/auth/send-add-access-otp', { email: formData.adminEmail });
      const result = (response.data as any).data || response.data;
      setOtpSent(true);
      toast.success('OTP sent to your email');

      // In development, show OTP in console
      if (result.otp) {
        console.log('Development OTP:', result.otp);
      }
    } catch (error: any) {
      console.error('Send OTP error:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  // Add hospital access for existing user
  const handleAddHospitalAccess = async () => {
    if (!otp) {
      toast.error('Please enter the OTP');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.post('/auth/add-hospital-access', {
        email: formData.adminEmail,
        otp,
        hospitalName: formData.hospitalName,
        hospitalEmail: formData.hospitalEmail,
        hospitalPhone: formData.hospitalPhone,
        hospitalType: formData.hospitalType || undefined,
        registrationNumber: formData.registrationNumber || undefined,
        taxId: formData.taxId || undefined,
        accreditation: formData.accreditation || undefined,
        accreditationNumber: formData.accreditationNumber || undefined,
        yearEstablished: formData.yearEstablished || undefined,
        websiteUrl: formData.websiteUrl || undefined,
        totalBeds: formData.totalBeds ? parseInt(formData.totalBeds) : undefined,
        icuBeds: formData.icuBeds ? parseInt(formData.icuBeds) : undefined,
        operationTheaters: formData.operationTheaters ? parseInt(formData.operationTheaters) : undefined,
        numberOfDoctors: formData.numberOfDoctors ? parseInt(formData.numberOfDoctors) : undefined,
        numberOfNurses: formData.numberOfNurses ? parseInt(formData.numberOfNurses) : undefined,
        hasEmergency: formData.hasEmergency,
        emergencyOpen24x7: formData.emergencyOpen24x7,
        hasAmbulance: formData.hasAmbulance,
        hasBloodBank: formData.hasBloodBank,
        hasPharmacy: formData.hasPharmacy,
        hasDiagnostics: formData.hasDiagnostics,
        specialties: formData.specialties ? formData.specialties.split(',').map(s => s.trim()) : undefined,
      });

      const result = (response.data as any).data || response.data;

      // Store tokens
      if (result.accessToken && result.refreshToken) {
        tokenManager.setTokens(result.accessToken, result.refreshToken);
      }

      toast.success('Hospital access added successfully!');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (error: any) {
      console.error('Add access error:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to add hospital access');
    } finally {
      setLoading(false);
    }
  };

  const validateStep1 = () => {
    if (!formData.hospitalName || !formData.hospitalEmail || !formData.adminFirstName || !formData.adminLastName || !formData.adminEmail) {
      toast.error('Please fill in all required fields');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.hospitalEmail)) {
      toast.error('Please enter a valid hospital email address');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.adminEmail)) {
      toast.error('Please enter a valid admin email address');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!formData.hospitalType) {
      toast.error('Please select hospital type');
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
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
    }
  };

  const handleBack = () => {
    if (currentStep === 1) {
      if (inviteData) {
        // Can't go back past step 1 in invitation flow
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

    if (!validateStep3()) return;

    setLoading(true);

    try {
      // Prepare the registration data
      const registrationData = {
        // Hospital Information
        hospitalName: formData.hospitalName,
        hospitalEmail: formData.hospitalEmail,
        hospitalPhone: formData.hospitalPhone,
        address: formData.hospitalAddress,
        city: formData.hospitalCity,
        state: formData.hospitalState,
        country: formData.hospitalCountry,
        pincode: formData.hospitalPincode,

        // Admin Information
        firstName: formData.adminFirstName,
        lastName: formData.adminLastName,
        email: formData.adminEmail,
        phone: formData.adminPhone,

        // Hospital Profile
        hospitalType: formData.hospitalType,
        registrationNumber: formData.registrationNumber,
        taxId: formData.taxId,
        accreditation: formData.accreditation,
        accreditationNumber: formData.accreditationNumber,
        yearEstablished: formData.yearEstablished,
        websiteUrl: formData.websiteUrl,
        totalBeds: formData.totalBeds ? parseInt(formData.totalBeds) : undefined,
        icuBeds: formData.icuBeds ? parseInt(formData.icuBeds) : undefined,
        operationTheaters: formData.operationTheaters ? parseInt(formData.operationTheaters) : undefined,
        specialties: formData.specialties ? formData.specialties.split(',').map(s => s.trim()) : undefined,
        hasEmergency: formData.hasEmergency,
        emergencyOpen24x7: formData.emergencyOpen24x7,
        hasAmbulance: formData.hasAmbulance,
        hasBloodBank: formData.hasBloodBank,
        hasPharmacy: formData.hasPharmacy,
        hasDiagnostics: formData.hasDiagnostics,
        numberOfDoctors: formData.numberOfDoctors ? parseInt(formData.numberOfDoctors) : undefined,
        numberOfNurses: formData.numberOfNurses ? parseInt(formData.numberOfNurses) : undefined,

        // Password
        password: formData.password,

        // Include invite token if present
        ...(inviteToken ? { inviteToken } : {}),
      };

      // Call Hospital Admin API to register
      const response = await apiClient.post('/auth/register-hospital-admin', registrationData);
      const result = (response.data as any).data || response.data;

      console.log('Registration response:', result);

      // Store tokens if returned
      if (result.accessToken && result.refreshToken) {
        tokenManager.setTokens(result.accessToken, result.refreshToken);
        toast.success('Registration successful! Redirecting to dashboard...');
        setTimeout(() => navigate('/dashboard'), 2000);
      } else {
        toast.success('Registration submitted successfully! Our team will review your application.');
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const steps = inviteData
    ? [
        { number: 1, title: 'Hospital & Admin Details', icon: Building2 },
        { number: 2, title: 'Hospital Profile', icon: Stethoscope },
        { number: 3, title: 'Security', icon: Lock },
      ]
    : [
        { number: 0, title: 'Email', icon: Mail },
        { number: 1, title: 'Hospital & Admin Details', icon: Building2 },
        { number: 2, title: 'Hospital Profile', icon: Stethoscope },
        { number: 3, title: isExistingUser ? 'Verify OTP' : 'Security', icon: isExistingUser ? Shield : Lock },
      ];

  const stats = [
    { value: '500+', label: 'Partner Hospitals' },
    { value: '50K+', label: 'Patients Served' },
    { value: '99.9%', label: 'Uptime' },
    { value: '24/7', label: 'Support' },
  ];

  const features = [
    { icon: Users, title: 'Staff Management', desc: 'Manage doctors and staff' },
    { icon: FileText, title: 'Treatment Proposals', desc: 'Handle patient treatments' },
    { icon: BarChart3, title: 'Real-time Analytics', desc: 'Track revenue and KPIs' },
    { icon: Shield, title: 'HIPAA Compliant', desc: 'Enterprise-grade security' },
  ];

  // Show invitation required message if no token
  if (!inviteToken) {
    return (
      <div className="min-h-screen flex items-center justify-center dark bg-[#0F1D18] p-4">
        <div className="w-full max-w-md text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/20 mx-auto mb-6">
            <Shield className="h-8 w-8 text-amber-500" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-3">Invitation Required</h1>
          <p className="text-gray-400 mb-6">
            Hospital registration is by invitation only. You need a valid invitation link from a Super Admin to register your hospital.
          </p>
          <div className="p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35] mb-6">
            <p className="text-sm text-gray-400">
              If you've received an invitation email, please click the registration link in that email to get started.
            </p>
          </div>
          <Link to="/login">
            <Button className="w-full h-12 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold">
              Go to Login
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Show loading while validating token
  if (inviteLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center dark bg-[#0F1D18]">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-400">Validating your invitation...</p>
        </div>
      </div>
    );
  }

  // Show error if token is invalid
  if (inviteError) {
    return (
      <div className="min-h-screen flex items-center justify-center dark bg-[#0F1D18] p-4">
        <div className="w-full max-w-md text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 border border-red-500/20 mx-auto mb-6">
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-3">Invalid Invitation</h1>
          <p className="text-gray-400 mb-6">{inviteError}</p>
          <Link to="/login">
            <Button className="w-full h-12 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold">
              Go to Login
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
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
        <div className="absolute top-32 right-16 p-3 bg-[#192A23]/80 backdrop-blur rounded-xl border border-[#2a3f35] animate-pulse">
          <Activity className="h-6 w-6 text-primary" />
        </div>
        <div className="absolute bottom-40 left-12 p-3 bg-[#192A23]/80 backdrop-blur rounded-xl border border-[#2a3f35] animate-pulse delay-300">
          <HeartPulse className="h-6 w-6 text-secondary" />
        </div>
        <div className="absolute top-1/2 right-8 p-3 bg-[#192A23]/80 backdrop-blur rounded-xl border border-[#2a3f35] animate-pulse delay-500">
          <Stethoscope className="h-6 w-6 text-accent" />
        </div>

        <div className="relative z-10 flex flex-col justify-center px-8 xl:px-12 py-12">
          {/* Logo */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent shadow-lg shadow-primary/20">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">CareBrew+</h1>
              <p className="text-xs text-primary/80 font-medium">Hospital Admin Portal</p>
            </div>
          </div>

          {/* Tagline */}
          <h2 className="text-2xl xl:text-3xl font-bold text-white leading-tight mb-3">
            Join Our Network of
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">
              Healthcare Excellence
            </span>
          </h2>

          <p className="text-sm text-gray-400 mb-5 max-w-md">
            Register your hospital and unlock powerful tools to streamline operations, enhance patient care, and grow your practice.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-2 mb-6">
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
                      'flex h-9 w-9 items-center justify-center rounded-full transition-all',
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
              <span>ISO 27001</span>
            </div>
            <div className="flex items-center gap-1 text-gray-400 text-xs">
              <Globe className="h-4 w-4 text-primary" />
              <span>GDPR</span>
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
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">CareBrew+</h1>
              <p className="text-xs text-primary/80 font-medium">Hospital Admin Portal</p>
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
              <span className="text-xs text-primary font-medium">
                {inviteData
                  ? `Step ${currentStep} of 3`
                  : `Step ${currentStep + 1} of 4`
                }
              </span>
            </div>
            <h2 className="text-xl font-bold text-white mb-1">
              {currentStep === 0 && 'Enter Your Email'}
              {currentStep === 1 && 'Hospital & Admin Details'}
              {currentStep === 2 && 'Hospital Profile & Services'}
              {currentStep === 3 && (isExistingUser ? 'Verify Your Identity' : 'Create Your Password')}
            </h2>
            <p className="text-gray-400 text-sm">
              {currentStep === 0 && "Let's start by checking if you already have an account"}
              {currentStep === 1 && (isExistingUser ? 'Verify your information (pre-filled from your account)' : 'Tell us about your hospital and who will manage the account')}
              {currentStep === 2 && 'Provide details about your hospital facilities and services'}
              {currentStep === 3 && (isExistingUser ? 'Enter the OTP sent to your email' : 'Secure your account with a strong password')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Step 0: Email Check */}
            {currentStep === 0 && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <Mail className="h-4 w-4 text-primary" />
                    Admin Email Address
                  </h3>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-300">Enter your email to get started *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                      <Input
                        type="email"
                        placeholder="admin@hospital.com"
                        className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.adminEmail}
                        onChange={(e) => updateFormData('adminEmail', e.target.value)}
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
                        If you're already registered as a patient or doctor, you can add hospital admin access using the same email without creating a new account.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Continue Button */}
                <Button
                  type="button"
                  onClick={handleEmailCheck}
                  disabled={loading || !formData.adminEmail}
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

            {/* Step 1: Hospital & Admin Information */}
            {currentStep === 1 && (
              <div className="space-y-4 animate-fade-in">
                {/* Hospital Information Section */}
                <div className="p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    Hospital Information
                  </h3>

                  {/* Hospital Name */}
                  <div className="space-y-1.5 mb-3">
                    <label className="text-xs font-medium text-gray-300">Hospital Name *</label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                      <Input
                        type="text"
                        placeholder="City General Hospital"
                        className={cn("h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary", inviteData?.hospitalName && "opacity-60 cursor-not-allowed")}
                        value={formData.hospitalName}
                        onChange={(e) => updateFormData('hospitalName', e.target.value)}
                        readOnly={!!inviteData?.hospitalName}
                        required
                      />
                    </div>
                  </div>

                  {/* Hospital Email & Phone */}
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Hospital Email *</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="email"
                          placeholder="info@hospital.com"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.hospitalEmail}
                          onChange={(e) => updateFormData('hospitalEmail', e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Hospital Phone</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="tel"
                          placeholder="+1234567890"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.hospitalPhone}
                          onChange={(e) => updateFormData('hospitalPhone', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Hospital Address */}
                  <div className="space-y-1.5 mb-3">
                    <label className="text-xs font-medium text-gray-300">Hospital Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                      <Input
                        type="text"
                        placeholder="123 Medical Center Drive"
                        className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.hospitalAddress}
                        onChange={(e) => updateFormData('hospitalAddress', e.target.value)}
                      />
                    </div>
                  </div>

                  {/* City, State, Country, Pincode */}
                  <div className="grid grid-cols-4 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">City</label>
                      <Input
                        type="text"
                        placeholder="New York"
                        className="h-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.hospitalCity}
                        onChange={(e) => updateFormData('hospitalCity', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">State</label>
                      <Input
                        type="text"
                        placeholder="NY"
                        className="h-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.hospitalState}
                        onChange={(e) => updateFormData('hospitalState', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Country</label>
                      <Input
                        type="text"
                        placeholder="USA"
                        className="h-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.hospitalCountry}
                        onChange={(e) => updateFormData('hospitalCountry', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Pincode</label>
                      <Input
                        type="text"
                        placeholder="10001"
                        className="h-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.hospitalPincode}
                        onChange={(e) => updateFormData('hospitalPincode', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Admin Information Section */}
                <div className="p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <User className="h-4 w-4 text-primary" />
                    Admin Information
                  </h3>

                  {/* Admin Name */}
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">First Name *</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="John"
                          className={cn("h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary", inviteData && "opacity-60 cursor-not-allowed")}
                          value={formData.adminFirstName}
                          onChange={(e) => updateFormData('adminFirstName', e.target.value)}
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
                          value={formData.adminLastName}
                          onChange={(e) => updateFormData('adminLastName', e.target.value)}
                          readOnly={!!inviteData}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Admin Email & Phone */}
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Admin Email *</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="email"
                          placeholder="admin@hospital.com"
                          className={cn("h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary", inviteData && "opacity-60 cursor-not-allowed")}
                          value={formData.adminEmail}
                          onChange={(e) => updateFormData('adminEmail', e.target.value)}
                          readOnly={!!inviteData}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Admin Phone</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="tel"
                          placeholder="+1234567890"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.adminPhone}
                          onChange={(e) => updateFormData('adminPhone', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Designation */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-300">Designation</label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                      <Input
                        type="text"
                        placeholder="Hospital Administrator"
                        className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.adminDesignation}
                        onChange={(e) => updateFormData('adminDesignation', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Hospital Profile & Services */}
            {currentStep === 2 && (
              <div className="space-y-4 animate-fade-in">
                {/* Legal & Registration */}
                <div className="p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    Legal & Registration
                  </h3>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Hospital Type *</label>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="e.g., Private, Government, Multi-Specialty"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.hospitalType}
                          onChange={(e) => updateFormData('hospitalType', e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Year Established</label>
                      <div className="relative">
                        <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="1990"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.yearEstablished}
                          onChange={(e) => updateFormData('yearEstablished', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Registration / License No</label>
                      <div className="relative">
                        <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="REG-2024-XXXXX"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.registrationNumber}
                          onChange={(e) => updateFormData('registrationNumber', e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">GST / Tax ID</label>
                      <div className="relative">
                        <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="GSTIN / Tax ID"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.taxId}
                          onChange={(e) => updateFormData('taxId', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Accreditation</label>
                      <div className="relative">
                        <Award className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="e.g., JCI, NABH, ISO 9001"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.accreditation}
                          onChange={(e) => updateFormData('accreditation', e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Accreditation Number</label>
                      <div className="relative">
                        <Award className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="ACC-XXXXX"
                          className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                          value={formData.accreditationNumber}
                          onChange={(e) => updateFormData('accreditationNumber', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-300">Website URL</label>
                    <div className="relative">
                      <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                      <Input
                        type="url"
                        placeholder="https://www.yourhospital.com"
                        className="h-10 pl-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.websiteUrl}
                        onChange={(e) => updateFormData('websiteUrl', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Infrastructure */}
                <div className="p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <Bed className="h-4 w-4 text-primary" />
                    Infrastructure
                  </h3>

                  <div className="grid grid-cols-4 gap-3 mb-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Total Beds</label>
                      <Input
                        type="number"
                        placeholder="100"
                        className="h-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.totalBeds}
                        onChange={(e) => updateFormData('totalBeds', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">ICU/CCU Beds</label>
                      <Input
                        type="number"
                        placeholder="20"
                        className="h-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.icuBeds}
                        onChange={(e) => updateFormData('icuBeds', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Operation Theaters</label>
                      <Input
                        type="number"
                        placeholder="5"
                        className="h-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.operationTheaters}
                        onChange={(e) => updateFormData('operationTheaters', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-gray-300">Doctors</label>
                      <Input
                        type="number"
                        placeholder="50"
                        className="h-10 text-sm bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.numberOfDoctors}
                        onChange={(e) => updateFormData('numberOfDoctors', e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Services Checkboxes */}
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'hasEmergency', label: 'Emergency Services', icon: Activity },
                      { key: 'emergencyOpen24x7', label: '24/7 Emergency', icon: Clock },
                      { key: 'hasAmbulance', label: 'Ambulance Service', icon: Ambulance },
                      { key: 'hasBloodBank', label: 'Blood Bank', icon: Syringe },
                      { key: 'hasPharmacy', label: 'Pharmacy', icon: Pill },
                      { key: 'hasDiagnostics', label: 'Diagnostics (X-Ray, MRI, CT)', icon: Activity },
                    ].map(service => (
                      <label
                        key={service.key}
                        className={cn(
                          'flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all',
                          formData[service.key as keyof typeof formData]
                            ? 'bg-primary/10 border-primary/30'
                            : 'bg-[#0F1D18] border-[#2a3f35] hover:border-[#3a4f45]'
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={formData[service.key as keyof typeof formData] as boolean}
                          onChange={(e) => updateFormData(service.key, e.target.checked)}
                          className="sr-only"
                        />
                        <service.icon className={cn(
                          'h-4 w-4',
                          formData[service.key as keyof typeof formData] ? 'text-primary' : 'text-gray-500'
                        )} />
                        <span className={cn(
                          'text-xs',
                          formData[service.key as keyof typeof formData] ? 'text-white' : 'text-gray-400'
                        )}>
                          {service.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Specialties */}
                <div className="p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-primary" />
                    Specialties
                  </h3>

                  <div className="space-y-1.5">
                    <div className="relative">
                      <Stethoscope className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                      <textarea
                        placeholder="e.g., Cardiology, Neurology, Orthopedics, Oncology, Pediatrics..."
                        className="w-full min-h-[80px] pl-10 pr-3 py-2.5 text-sm bg-[#0F1D18] border border-[#2a3f35] rounded-md text-white placeholder:text-gray-500 focus:border-primary focus:outline-none resize-none"
                        value={formData.specialties}
                        onChange={(e) => updateFormData('specialties', e.target.value)}
                      />
                    </div>
                    <p className="text-xs text-gray-500">Enter specialties separated by commas</p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Security (for new users) or OTP Verification (for existing users) */}
            {currentStep === 3 && (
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
                          <p className="text-xs text-gray-300 font-medium">Adding Hospital Access</p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            You're adding hospital admin access to your existing CareBrew account ({formData.adminEmail}).
                            {emailCheckResult?.hasPatientAccess && ' You already have patient access.'}
                            {emailCheckResult?.hasDoctorAccess && ' You already have doctor access.'}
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
                            OTP sent to {formData.adminEmail}.{' '}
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
                          onClick={handleAddHospitalAccess}
                          disabled={loading || otp.length !== 6}
                          className="w-full h-10 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25"
                        >
                          {loading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <>
                              Add Hospital Access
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
                      <a href="#" className="text-primary hover:underline">Business Associate Agreement</a>.
                      I understand that patient data will be handled in accordance with HIPAA regulations.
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
                        After registration, our team will verify your hospital credentials before activating your account. This typically takes 1-2 business days.
                      </p>
                    </div>
                  </div>
                </div>
                  </>
                )}
              </div>
            )}

            {/* Navigation Buttons - only show for steps 1-2, or step 3 for new users */}
            {currentStep > 0 && !(currentStep === 3 && isExistingUser) && (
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

                {currentStep < 3 ? (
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
