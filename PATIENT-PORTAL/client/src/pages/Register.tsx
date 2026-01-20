import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authService } from '@/services';
import { toast } from 'sonner';
import {
  Mail,
  Lock,
  Loader2,
  Shield,
  Eye,
  EyeOff,
  User,
  Phone,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Calendar,
  Globe,
  CreditCard,
  Heart,
  AlertTriangle,
  Pill,
  Stethoscope,
  UserCircle,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';

type Step = 1 | 2 | 3;

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const genders = ['Male', 'Female', 'Other', 'Prefer not to say'];

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [formData, setFormData] = useState({
    // Step 1: Personal Information
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    nationality: '',
    passportNumber: '',
    emergencyContactName: '',
    emergencyContactPhone: '',

    // Step 2: Medical Profile
    bloodType: '',
    allergies: '',
    chronicConditions: '',
    currentMedications: '',
    pastSurgeries: '',

    // Step 3: Security
    password: '',
    confirmPassword: '',
  });

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
    // Medical profile is optional, so always return true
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
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-zA-Z\d@$!%*?&]/;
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
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as Step);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateStep3()) return;

    setLoading(true);

    try {
      // Parse text fields to arrays
      const parseToArray = (text: string): string[] | undefined => {
        if (!text || !text.trim()) return undefined;
        return text.split(/[,\n]/).map(item => item.trim()).filter(item => item !== '');
      };

      const registerData = {
        // Step 1: Personal Information
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone || undefined,
        dateOfBirth: formData.dateOfBirth || undefined,
        gender: formData.gender || undefined,
        nationality: formData.nationality || undefined,
        passportNumber: formData.passportNumber || undefined,
        emergencyContactName: formData.emergencyContactName || undefined,
        emergencyContactPhone: formData.emergencyContactPhone || undefined,

        // Step 2: Medical Profile
        bloodType: formData.bloodType || undefined,
        allergies: parseToArray(formData.allergies),
        chronicConditions: parseToArray(formData.chronicConditions),
        currentMedications: parseToArray(formData.currentMedications),
        pastSurgeries: parseToArray(formData.pastSurgeries),
      };

      const response = await authService.register(registerData);

      toast.success('Account created successfully!');

      // Auto-login and navigate to dashboard
      if (response.accessToken) {
        navigate('/');
      } else {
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

  const steps = [
    { number: 1, title: 'Personal Info', icon: UserCircle },
    { number: 2, title: 'Medical Profile', icon: Heart },
    { number: 3, title: 'Security', icon: Lock },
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
              <Shield className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">CareBrew+</h1>
              <p className="text-sm text-primary/80 font-medium">Patient Portal</p>
            </div>
          </div>

          {/* Tagline */}
          <h2 className="text-3xl xl:text-4xl font-bold text-white leading-tight mb-6">
            Begin Your
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">
              Health Journey
            </span>
          </h2>

          <p className="text-base text-gray-400 mb-8 max-w-sm">
            Create your account and take control of your health records, treatments, and wellness.
          </p>

          {/* Progress Steps */}
          <div className="space-y-4">
            {steps.map((step, index) => {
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
        <div className="w-full max-w-2xl">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-secondary to-accent">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">CareBrew+</h1>
              <p className="text-xs text-primary/80 font-medium">Patient Portal</p>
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

          {/* Form Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm text-primary font-medium">Step {currentStep} of 3</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {currentStep === 1 && 'Personal Information'}
              {currentStep === 2 && 'Medical Profile'}
              {currentStep === 3 && 'Create Your Password'}
            </h2>
            <p className="text-gray-400 text-sm">
              {currentStep === 1 && 'Tell us about yourself to personalize your experience'}
              {currentStep === 2 && 'Help us provide better care with your medical information'}
              {currentStep === 3 && 'Secure your account with a strong password'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Step 1: Personal Information */}
            {currentStep === 1 && (
              <div className="space-y-5 animate-fade-in">
                {/* Name Row */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">First Name *</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                      <Input
                        type="text"
                        placeholder="John"
                        className="h-12 pl-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.firstName}
                        onChange={(e) => updateFormData('firstName', e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Last Name *</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                      <Input
                        type="text"
                        placeholder="Doe"
                        className="h-12 pl-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.lastName}
                        onChange={(e) => updateFormData('lastName', e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Email Address *</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <Input
                      type="email"
                      placeholder="patient@example.com"
                      className="h-12 pl-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                      value={formData.email}
                      onChange={(e) => updateFormData('email', e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Phone & DOB Row */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                      <Input
                        type="tel"
                        placeholder="+1234567890"
                        className="h-12 pl-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.phone}
                        onChange={(e) => updateFormData('phone', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Date of Birth</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                      <Input
                        type="date"
                        className="h-12 pl-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.dateOfBirth}
                        onChange={(e) => updateFormData('dateOfBirth', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Gender & Nationality Row */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Gender</label>
                    <select
                      className="h-12 w-full px-4 bg-[#192A23] border border-[#2a3f35] rounded-lg text-white focus:border-primary focus:outline-none"
                      value={formData.gender}
                      onChange={(e) => updateFormData('gender', e.target.value)}
                    >
                      <option value="" className="bg-[#192A23]">Select gender</option>
                      {genders.map((g) => (
                        <option key={g} value={g} className="bg-[#192A23]">{g}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Nationality</label>
                    <div className="relative">
                      <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                      <Input
                        type="text"
                        placeholder="Indian"
                        className="h-12 pl-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.nationality}
                        onChange={(e) => updateFormData('nationality', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Passport */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Passport Number (Optional)</label>
                  <div className="relative">
                    <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <Input
                      type="text"
                      placeholder="AB1234567"
                      className="h-12 pl-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                      value={formData.passportNumber}
                      onChange={(e) => updateFormData('passportNumber', e.target.value)}
                    />
                  </div>
                </div>

                {/* Emergency Contact */}
                <div className="p-4 rounded-xl bg-[#192A23] border border-[#2a3f35]">
                  <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-warning" />
                    Emergency Contact
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-gray-400">Contact Name</label>
                      <Input
                        type="text"
                        placeholder="Jane Doe"
                        className="h-10 bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.emergencyContactName}
                        onChange={(e) => updateFormData('emergencyContactName', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-gray-400">Contact Phone</label>
                      <Input
                        type="tel"
                        placeholder="+1234567890"
                        className="h-10 bg-[#0F1D18] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        value={formData.emergencyContactPhone}
                        onChange={(e) => updateFormData('emergencyContactPhone', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Medical Profile */}
            {currentStep === 2 && (
              <div className="space-y-5 animate-fade-in">
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 mb-4">
                  <p className="text-sm text-gray-400">
                    <span className="text-primary font-medium">Optional:</span> This information helps healthcare providers give you better care. You can always update this later.
                  </p>
                </div>

                {/* Blood Type */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Blood Type</label>
                  <div className="grid grid-cols-4 gap-2">
                    {bloodTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => updateFormData('bloodType', type)}
                        className={cn(
                          'h-12 rounded-lg border text-sm font-medium transition-all',
                          formData.bloodType === type
                            ? 'bg-primary border-primary text-white'
                            : 'bg-[#192A23] border-[#2a3f35] text-gray-400 hover:border-primary/50'
                        )}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Allergies */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-warning" />
                    Allergies
                  </label>
                  <textarea
                    placeholder="List any allergies (medications, food, environmental)..."
                    className="w-full h-24 px-4 py-3 bg-[#192A23] border border-[#2a3f35] rounded-lg text-white placeholder:text-gray-500 focus:border-primary focus:outline-none resize-none"
                    value={formData.allergies}
                    onChange={(e) => updateFormData('allergies', e.target.value)}
                  />
                </div>

                {/* Chronic Conditions */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <Heart className="h-4 w-4 text-destructive" />
                    Chronic Conditions
                  </label>
                  <textarea
                    placeholder="List any chronic conditions (diabetes, hypertension, asthma, etc.)..."
                    className="w-full h-24 px-4 py-3 bg-[#192A23] border border-[#2a3f35] rounded-lg text-white placeholder:text-gray-500 focus:border-primary focus:outline-none resize-none"
                    value={formData.chronicConditions}
                    onChange={(e) => updateFormData('chronicConditions', e.target.value)}
                  />
                </div>

                {/* Current Medications */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <Pill className="h-4 w-4 text-info" />
                    Current Medications
                  </label>
                  <textarea
                    placeholder="List any medications you're currently taking..."
                    className="w-full h-24 px-4 py-3 bg-[#192A23] border border-[#2a3f35] rounded-lg text-white placeholder:text-gray-500 focus:border-primary focus:outline-none resize-none"
                    value={formData.currentMedications}
                    onChange={(e) => updateFormData('currentMedications', e.target.value)}
                  />
                </div>

                {/* Past Surgeries */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-secondary" />
                    Past Surgeries
                  </label>
                  <textarea
                    placeholder="List any previous surgeries with approximate dates..."
                    className="w-full h-24 px-4 py-3 bg-[#192A23] border border-[#2a3f35] rounded-lg text-white placeholder:text-gray-500 focus:border-primary focus:outline-none resize-none"
                    value={formData.pastSurgeries}
                    onChange={(e) => updateFormData('pastSurgeries', e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Step 3: Security */}
            {currentStep === 3 && (
              <div className="space-y-5 animate-fade-in">
                {/* Password */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Password *</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      className="h-12 pl-12 pr-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                      value={formData.password}
                      onChange={(e) => updateFormData('password', e.target.value)}
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {[
                      { label: '8+ characters', valid: formData.password.length >= 8 },
                      { label: 'Uppercase letter', valid: /[A-Z]/.test(formData.password) },
                      { label: 'Lowercase letter', valid: /[a-z]/.test(formData.password) },
                      { label: 'Number', valid: /\d/.test(formData.password) },
                      { label: 'Special character', valid: /[@$!%*?&]/.test(formData.password) },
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
                      placeholder="••••••••"
                      className="h-12 pl-12 pr-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                      value={formData.confirmPassword}
                      onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {formData.confirmPassword && (
                    <div className="flex items-center gap-2 text-xs">
                      <div className={cn(
                        'h-4 w-4 rounded-full flex items-center justify-center',
                        formData.password === formData.confirmPassword ? 'bg-primary/20' : 'bg-destructive/20'
                      )}>
                        <CheckCircle2 className={cn(
                          'h-3 w-3',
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
                      <a href="#" className="text-primary hover:underline">Data Processing Agreement</a>.
                      I understand that my health data will be stored securely and processed in accordance with HIPAA guidelines.
                    </span>
                  </label>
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

              {currentStep < 3 ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  className={cn(
                    'h-12 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25',
                    currentStep === 1 && 'flex-1'
                  )}
                  style={{ flex: currentStep > 1 ? 1 : undefined }}
                >
                  Continue
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  className="flex-1 h-12 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25"
                  disabled={loading}
                >
                  {loading ? (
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
