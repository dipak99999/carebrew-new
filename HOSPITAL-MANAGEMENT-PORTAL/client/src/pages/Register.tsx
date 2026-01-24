import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import {
  Mail,
  Lock,
  Loader2,
  Eye,
  EyeOff,
  Building2,
  User,
  Phone,
  MapPin,
  ArrowRight,
  ArrowLeft,
  Check,
  BedDouble,
  Stethoscope,
  Shield,
  Activity,
  Users,
  HeartPulse,
} from 'lucide-react';
import { authService } from '@/lib/api';

interface FormData {
  // Hospital Info
  hospitalName: string;
  hospitalType: string;
  hospitalSize: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  // Admin Info
  adminFirstName: string;
  adminLastName: string;
  email: string;
  phone: string;
  // Security
  password: string;
  confirmPassword: string;
  agreeToTerms: boolean;
}

const hospitalTypes = [
  'General Hospital',
  'Specialty Hospital',
  'Teaching Hospital',
  'Multi-Specialty Hospital',
  'Community Hospital',
  'Private Hospital',
  'Government Hospital',
  'Research Hospital',
];

const hospitalSizes = [
  '1-50 beds (Small)',
  '51-150 beds (Medium)',
  '151-300 beds (Large)',
  '301-500 beds (Very Large)',
  '500+ beds (Super Specialty)',
];

export default function Register() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    hospitalName: '',
    hospitalType: '',
    hospitalSize: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    adminFirstName: '',
    adminLastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
  });

  const updateFormData = (field: keyof FormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateStep1 = () => {
    if (!formData.hospitalName || !formData.hospitalType || !formData.hospitalSize) {
      toast.error('Please fill in all hospital details');
      return false;
    }
    if (!formData.address || !formData.city || !formData.state) {
      toast.error('Please fill in the hospital address');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!formData.adminFirstName || !formData.adminLastName) {
      toast.error('Please enter admin name');
      return false;
    }
    if (!formData.email) {
      toast.error('Please enter email address');
      return false;
    }
    if (!formData.phone) {
      toast.error('Please enter phone number');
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
      await authService.register({
        email: formData.email,
        password: formData.password,
        hospitalName: formData.hospitalName,
        hospitalType: formData.hospitalType,
        hospitalSize: formData.hospitalSize,
        adminFirstName: formData.adminFirstName,
        adminLastName: formData.adminLastName,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
      });
      toast.success('Registration successful! Welcome to CareBrew+');
      navigate('/');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Registration failed');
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
              <Building2 className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">CareBrew+</h1>
              <p className="text-xs text-gray-400">Hospital Management System</p>
            </div>
          </div>

          {/* Main Content */}
          <div className="space-y-8">
            <div>
              <h2 className="text-4xl font-bold text-white leading-tight">
                Transform Your<br />
                <span className="text-primary">Hospital Operations</span>
              </h2>
              <p className="mt-4 text-gray-400 text-lg max-w-md">
                Join 500+ hospitals using CareBrew+ to streamline operations, improve patient care, and boost efficiency.
              </p>
            </div>

            {/* Benefits */}
            <div className="space-y-4">
              <div className="flex items-start gap-4 bg-[#192A23]/60 rounded-xl p-4 border border-[#2a3f35]">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <BedDouble className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-white font-medium">Complete Bed Management</h3>
                  <p className="text-sm text-gray-400 mt-1">
                    Track bed availability, admissions, and discharges in real-time across all departments.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 bg-[#192A23]/60 rounded-xl p-4 border border-[#2a3f35]">
                <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                  <Stethoscope className="h-6 w-6 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-white font-medium">Integrated Diagnostics</h3>
                  <p className="text-sm text-gray-400 mt-1">
                    Seamless integration with laboratory and radiology for faster results and better care.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 bg-[#192A23]/60 rounded-xl p-4 border border-[#2a3f35]">
                <div className="w-12 h-12 rounded-lg bg-teal-500/10 flex items-center justify-center flex-shrink-0">
                  <Activity className="h-6 w-6 text-teal-400" />
                </div>
                <div>
                  <h3 className="text-white font-medium">Advanced Analytics</h3>
                  <p className="text-sm text-gray-400 mt-1">
                    Comprehensive reporting and analytics to make data-driven decisions.
                  </p>
                </div>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-primary">
                  <Shield className="h-5 w-5" />
                </div>
                <p className="text-sm text-gray-400 mt-1">HIPAA Compliant</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-emerald-400">
                  <Users className="h-5 w-5" />
                </div>
                <p className="text-sm text-gray-400 mt-1">24/7 Support</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-teal-400">
                  <HeartPulse className="h-5 w-5" />
                </div>
                <p className="text-sm text-gray-400 mt-1">99.9% Uptime</p>
              </div>
            </div>
          </div>

          {/* Bottom Stats */}
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-[#192A23]/80 backdrop-blur-sm rounded-xl p-4 border border-[#2a3f35]">
              <span className="text-2xl font-bold text-white">500+</span>
              <p className="text-sm text-gray-400">Hospitals</p>
            </div>
            <div className="bg-[#192A23]/80 backdrop-blur-sm rounded-xl p-4 border border-[#2a3f35]">
              <span className="text-2xl font-bold text-white">50K+</span>
              <p className="text-sm text-gray-400">Daily Users</p>
            </div>
            <div className="bg-[#192A23]/80 backdrop-blur-sm rounded-xl p-4 border border-[#2a3f35]">
              <span className="text-2xl font-bold text-white">40%</span>
              <p className="text-sm text-gray-400">Efficiency Gain</p>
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
              <Building2 className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">CareBrew+</h1>
              <p className="text-xs text-gray-400">Hospital Management System</p>
            </div>
          </div>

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
              Hospital Info
            </span>
            <span className={`text-xs ${currentStep >= 2 ? 'text-primary' : 'text-gray-500'}`}>
              Admin Details
            </span>
            <span className={`text-xs ${currentStep >= 3 ? 'text-primary' : 'text-gray-500'}`}>
              Security
            </span>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Step 1: Hospital Information */}
            {currentStep === 1 && (
              <div className="space-y-5">
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold text-white">Hospital Information</h2>
                  <p className="text-gray-400 text-sm mt-1">Tell us about your hospital</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Hospital Name *</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <Input
                      type="text"
                      placeholder="Metro General Hospital"
                      value={formData.hospitalName}
                      onChange={(e) => updateFormData('hospitalName', e.target.value)}
                      className="pl-10 h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Hospital Type *</label>
                    <select
                      value={formData.hospitalType}
                      onChange={(e) => updateFormData('hospitalType', e.target.value)}
                      className="w-full h-12 px-3 bg-[#192A23] border border-[#2a3f35] rounded-md text-white focus:border-primary focus:outline-none"
                      required
                    >
                      <option value="">Select type</option>
                      {hospitalTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Hospital Size *</label>
                    <select
                      value={formData.hospitalSize}
                      onChange={(e) => updateFormData('hospitalSize', e.target.value)}
                      className="w-full h-12 px-3 bg-[#192A23] border border-[#2a3f35] rounded-md text-white focus:border-primary focus:outline-none"
                      required
                    >
                      <option value="">Select size</option>
                      {hospitalSizes.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Address *</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <Input
                      type="text"
                      placeholder="123 Healthcare Avenue"
                      value={formData.address}
                      onChange={(e) => updateFormData('address', e.target.value)}
                      className="pl-10 h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">City *</label>
                    <Input
                      type="text"
                      placeholder="City"
                      value={formData.city}
                      onChange={(e) => updateFormData('city', e.target.value)}
                      className="h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">State *</label>
                    <Input
                      type="text"
                      placeholder="State"
                      value={formData.state}
                      onChange={(e) => updateFormData('state', e.target.value)}
                      className="h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">ZIP Code</label>
                    <Input
                      type="text"
                      placeholder="12345"
                      value={formData.zipCode}
                      onChange={(e) => updateFormData('zipCode', e.target.value)}
                      className="h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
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

            {/* Step 2: Admin Details */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold text-white">Administrator Details</h2>
                  <p className="text-gray-400 text-sm mt-1">Who will manage the system?</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">First Name *</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                      <Input
                        type="text"
                        placeholder="John"
                        value={formData.adminFirstName}
                        onChange={(e) => updateFormData('adminFirstName', e.target.value)}
                        className="pl-10 h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Last Name *</label>
                    <Input
                      type="text"
                      placeholder="Doe"
                      value={formData.adminLastName}
                      onChange={(e) => updateFormData('adminLastName', e.target.value)}
                      className="h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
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
                      placeholder="admin@hospital.com"
                      value={formData.email}
                      onChange={(e) => updateFormData('email', e.target.value)}
                      className="pl-10 h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary"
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
                    <a href="#" className="text-primary hover:underline">HIPAA Compliance Agreement</a>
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
                        Registering...
                      </>
                    ) : (
                      <>
                        Complete Registration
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
