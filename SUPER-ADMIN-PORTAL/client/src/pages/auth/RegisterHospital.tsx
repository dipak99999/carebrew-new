import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '@/services/auth.service';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Crown,
  Building2,
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  Shield,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Check,
  X,
  FileText,
  Bed,
  Stethoscope,
  Ambulance,
  Heart,
} from 'lucide-react';

const STEPS = [
  { label: 'Hospital Info', icon: Building2 },
  { label: 'Admin Account', icon: User },
  { label: 'Hospital Profile', icon: FileText },
  { label: 'Infrastructure', icon: Bed },
  { label: 'Services', icon: Heart },
];

interface HospitalFormData {
  // Step 1 - Hospital Info
  hospitalName: string;
  hospitalEmail: string;
  hospitalPhone: string;
  hospitalAddress: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  // Step 2 - Admin Account
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  // Step 3 - Hospital Profile
  hospitalType: string;
  registrationNumber: string;
  taxId: string;
  accreditation: string;
  accreditationNumber: string;
  yearEstablished: string;
  websiteUrl: string;
  // Step 4 - Infrastructure
  totalBeds: string;
  icuBeds: string;
  operationTheaters: string;
  specialties: string;
  // Step 5 - Services
  hasEmergency: boolean;
  emergencyOpen24x7: boolean;
  hasAmbulance: boolean;
  hasBloodBank: boolean;
  hasPharmacy: boolean;
  hasDiagnostics: boolean;
  numberOfDoctors: string;
  numberOfNurses: string;
}

const initialFormData: HospitalFormData = {
  hospitalName: '', hospitalEmail: '', hospitalPhone: '', hospitalAddress: '',
  city: '', state: '', country: '', pincode: '',
  firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '',
  hospitalType: '', registrationNumber: '', taxId: '', accreditation: '',
  accreditationNumber: '', yearEstablished: '', websiteUrl: '',
  totalBeds: '', icuBeds: '', operationTheaters: '', specialties: '',
  hasEmergency: false, emergencyOpen24x7: false, hasAmbulance: false,
  hasBloodBank: false, hasPharmacy: false, hasDiagnostics: false,
  numberOfDoctors: '', numberOfNurses: '',
};

export function RegisterHospital() {
  const [step, setStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState<HospitalFormData>(initialFormData);
  const navigate = useNavigate();

  const update = (field: keyof HospitalFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const passwordRequirements = [
    { label: 'At least 8 characters', met: formData.password.length >= 8 },
    { label: 'Uppercase letter', met: /[A-Z]/.test(formData.password) },
    { label: 'Lowercase letter', met: /[a-z]/.test(formData.password) },
    { label: 'Number', met: /\d/.test(formData.password) },
    { label: 'Special character', met: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password) },
  ];

  const validateStep = (s: number): boolean => {
    switch (s) {
      case 0:
        if (!formData.hospitalName || !formData.hospitalEmail) {
          toast.error('Hospital name and email are required');
          return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.hospitalEmail)) {
          toast.error('Please enter a valid hospital email');
          return false;
        }
        return true;
      case 1:
        if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
          toast.error('Please fill in all required fields');
          return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          toast.error('Please enter a valid admin email');
          return false;
        }
        if (formData.password.length < 8) {
          toast.error('Password must be at least 8 characters');
          return false;
        }
        if (formData.password !== formData.confirmPassword) {
          toast.error('Passwords do not match');
          return false;
        }
        if (!passwordRequirements.every(r => r.met)) {
          toast.error('Password does not meet all requirements');
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (validateStep(step)) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const payload: Record<string, any> = {
        hospitalName: formData.hospitalName,
        hospitalEmail: formData.hospitalEmail,
        hospitalPhone: formData.hospitalPhone || undefined,
        hospitalAddress: formData.hospitalAddress || undefined,
        city: formData.city || undefined,
        state: formData.state || undefined,
        country: formData.country || undefined,
        pincode: formData.pincode || undefined,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone || undefined,
        password: formData.password,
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
        specialties: formData.specialties || undefined,
        hasEmergency: formData.hasEmergency,
        emergencyOpen24x7: formData.emergencyOpen24x7,
        hasAmbulance: formData.hasAmbulance,
        hasBloodBank: formData.hasBloodBank,
        hasPharmacy: formData.hasPharmacy,
        hasDiagnostics: formData.hasDiagnostics,
        numberOfDoctors: formData.numberOfDoctors ? parseInt(formData.numberOfDoctors) : undefined,
        numberOfNurses: formData.numberOfNurses ? parseInt(formData.numberOfNurses) : undefined,
      };

      // Remove undefined values
      Object.keys(payload).forEach(key => {
        if (payload[key] === undefined) delete payload[key];
      });

      await authService.registerHospital(payload);
      toast.success('Hospital registered successfully! You can now login.');
      navigate('/login');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = "w-full bg-[#192A23] border border-[#2a3f35] rounded-xl py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors";
  const inputSimpleClass = "w-full bg-[#192A23] border border-[#2a3f35] rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors";
  const labelClass = "block text-sm font-medium text-gray-300 mb-2";

  return (
    <div className="flex min-h-screen">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-[#1a1510] via-[#251c14] to-[#1a1510] p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-20 right-20 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-40 left-10 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Crown className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="text-2xl font-bold text-white">CareBrew</span>
              <span className="text-amber-400 text-sm block -mt-1">Hospital Registration</span>
            </div>
          </div>

          <div className="space-y-6 mb-12">
            <h1 className="text-4xl font-bold text-white leading-tight">
              Register Your
              <span className="text-amber-400 block">Hospital</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-md">
              Join the CareBrew healthcare platform. Register your hospital to manage doctors, patients, and services.
            </p>
          </div>

          {/* Step Progress */}
          <div className="space-y-3">
            {STEPS.map((s, i) => (
              <div key={i} className={`flex items-center gap-3 p-3 rounded-xl transition-all ${step === i ? 'bg-amber-500/10 border border-amber-500/30' : step > i ? 'opacity-60' : 'opacity-40'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step > i ? 'bg-emerald-500 text-white' : step === i ? 'bg-amber-500 text-white' : 'bg-gray-700 text-gray-400'}`}>
                  {step > i ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`text-sm ${step === i ? 'text-amber-400 font-medium' : 'text-gray-400'}`}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-gray-500 text-xs">Protected by enterprise-grade security</p>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-[55%] flex items-start justify-center p-8 bg-[#0F1410] overflow-y-auto max-h-screen">
        <div className="w-full max-w-lg py-4">
          {/* Mobile Header */}
          <div className="lg:hidden flex items-center gap-3 mb-6 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">Hospital Registration</span>
          </div>

          {/* Step Indicator (mobile) */}
          <div className="lg:hidden flex items-center justify-center mb-6 gap-2">
            {STEPS.map((_, i) => (
              <div key={i} className={`h-2 rounded-full transition-all ${step === i ? 'w-8 bg-amber-500' : step > i ? 'w-4 bg-emerald-500' : 'w-4 bg-gray-700'}`} />
            ))}
          </div>

          <h2 className="text-xl font-bold text-white mb-1">{STEPS[step].label}</h2>
          <p className="text-gray-400 text-sm mb-6">Step {step + 1} of {STEPS.length}</p>

          {/* Step 0: Hospital Information */}
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Hospital Name <span className="text-amber-400">*</span></label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="text" value={formData.hospitalName} onChange={e => update('hospitalName', e.target.value)} className={inputClass} placeholder="City General Hospital" />
                </div>
              </div>
              <div>
                <label className={labelClass}>Hospital Email <span className="text-amber-400">*</span></label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="email" value={formData.hospitalEmail} onChange={e => update('hospitalEmail', e.target.value)} className={inputClass} placeholder="info@hospital.com" />
                </div>
              </div>
              <div>
                <label className={labelClass}>Hospital Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="tel" value={formData.hospitalPhone} onChange={e => update('hospitalPhone', e.target.value)} className={inputClass} placeholder="+1234567890" />
                </div>
              </div>
              <div>
                <label className={labelClass}>Hospital Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="text" value={formData.hospitalAddress} onChange={e => update('hospitalAddress', e.target.value)} className={inputClass} placeholder="123 Medical Center Drive" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>City</label>
                  <input type="text" value={formData.city} onChange={e => update('city', e.target.value)} className={inputSimpleClass} placeholder="New York" />
                </div>
                <div>
                  <label className={labelClass}>State</label>
                  <input type="text" value={formData.state} onChange={e => update('state', e.target.value)} className={inputSimpleClass} placeholder="NY" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Country</label>
                  <input type="text" value={formData.country} onChange={e => update('country', e.target.value)} className={inputSimpleClass} placeholder="USA" />
                </div>
                <div>
                  <label className={labelClass}>Pincode</label>
                  <input type="text" value={formData.pincode} onChange={e => update('pincode', e.target.value)} className={inputSimpleClass} placeholder="10001" />
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Admin Account */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>First Name <span className="text-amber-400">*</span></label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input type="text" value={formData.firstName} onChange={e => update('firstName', e.target.value)} className={inputClass} placeholder="John" />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Last Name <span className="text-amber-400">*</span></label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input type="text" value={formData.lastName} onChange={e => update('lastName', e.target.value)} className={inputClass} placeholder="Doe" />
                  </div>
                </div>
              </div>
              <div>
                <label className={labelClass}>Admin Email <span className="text-amber-400">*</span></label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="email" value={formData.email} onChange={e => update('email', e.target.value)} className={inputClass} placeholder="admin@hospital.com" />
                </div>
              </div>
              <div>
                <label className={labelClass}>Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="tel" value={formData.phone} onChange={e => update('phone', e.target.value)} className={inputClass} placeholder="+1234567890" />
                </div>
              </div>
              <div>
                <label className={labelClass}>Password <span className="text-amber-400">*</span></label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type={showPassword ? 'text' : 'password'} value={formData.password} onChange={e => update('password', e.target.value)} className={inputClass} placeholder="Create a strong password" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              {formData.password && (
                <div className="bg-[#192A23] rounded-xl p-3 border border-[#2a3f35]">
                  <div className="grid grid-cols-2 gap-2">
                    {passwordRequirements.map((req, i) => (
                      <div key={i} className="flex items-center gap-2">
                        {req.met ? <Check className="w-3 h-3 text-emerald-400" /> : <X className="w-3 h-3 text-gray-500" />}
                        <span className={`text-xs ${req.met ? 'text-emerald-400' : 'text-gray-500'}`}>{req.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <label className={labelClass}>Confirm Password <span className="text-amber-400">*</span></label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="password" value={formData.confirmPassword} onChange={e => update('confirmPassword', e.target.value)} className={inputClass} placeholder="Confirm password" />
                </div>
                {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                  <p className="text-xs text-red-400 mt-1 flex items-center gap-1"><X className="w-3 h-3" />Passwords do not match</p>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Hospital Profile */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Hospital Type</label>
                <select value={formData.hospitalType} onChange={e => update('hospitalType', e.target.value)} className={inputSimpleClass}>
                  <option value="">Select type...</option>
                  <option value="Private">Private</option>
                  <option value="Public">Public</option>
                  <option value="Government">Government</option>
                  <option value="Non-Profit">Non-Profit</option>
                  <option value="Teaching">Teaching Hospital</option>
                  <option value="Specialty">Specialty Hospital</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Registration Number</label>
                  <input type="text" value={formData.registrationNumber} onChange={e => update('registrationNumber', e.target.value)} className={inputSimpleClass} placeholder="REG-123456" />
                </div>
                <div>
                  <label className={labelClass}>Tax ID</label>
                  <input type="text" value={formData.taxId} onChange={e => update('taxId', e.target.value)} className={inputSimpleClass} placeholder="TAX-789012" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Accreditation</label>
                  <select value={formData.accreditation} onChange={e => update('accreditation', e.target.value)} className={inputSimpleClass}>
                    <option value="">Select...</option>
                    <option value="JCI">JCI</option>
                    <option value="NABH">NABH</option>
                    <option value="ISO">ISO</option>
                    <option value="ACHSI">ACHSI</option>
                    <option value="GHA">GHA</option>
                    <option value="TEMOS">TEMOS</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Accreditation No.</label>
                  <input type="text" value={formData.accreditationNumber} onChange={e => update('accreditationNumber', e.target.value)} className={inputSimpleClass} placeholder="ACC-123456" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Year Established</label>
                  <input type="text" value={formData.yearEstablished} onChange={e => update('yearEstablished', e.target.value)} className={inputSimpleClass} placeholder="1990" />
                </div>
                <div>
                  <label className={labelClass}>Website</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input type="url" value={formData.websiteUrl} onChange={e => update('websiteUrl', e.target.value)} className={inputClass} placeholder="https://..." />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Infrastructure */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Total Beds</label>
                  <input type="number" value={formData.totalBeds} onChange={e => update('totalBeds', e.target.value)} className={inputSimpleClass} placeholder="500" />
                </div>
                <div>
                  <label className={labelClass}>ICU Beds</label>
                  <input type="number" value={formData.icuBeds} onChange={e => update('icuBeds', e.target.value)} className={inputSimpleClass} placeholder="50" />
                </div>
                <div>
                  <label className={labelClass}>Operation Theaters</label>
                  <input type="number" value={formData.operationTheaters} onChange={e => update('operationTheaters', e.target.value)} className={inputSimpleClass} placeholder="10" />
                </div>
              </div>
              <div>
                <label className={labelClass}>Specialties</label>
                <textarea
                  value={formData.specialties}
                  onChange={e => update('specialties', e.target.value)}
                  className={inputSimpleClass + " min-h-[100px] resize-none"}
                  placeholder="Cardiology, Neurology, Orthopedics, Oncology..."
                />
                <p className="text-xs text-gray-500 mt-1">Separate specialties with commas</p>
              </div>
            </div>
          )}

          {/* Step 4: Services */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'hasEmergency' as const, label: 'Emergency Department', icon: Heart },
                  { key: 'emergencyOpen24x7' as const, label: 'Emergency 24x7', icon: Shield },
                  { key: 'hasAmbulance' as const, label: 'Ambulance Service', icon: Ambulance },
                  { key: 'hasBloodBank' as const, label: 'Blood Bank', icon: Heart },
                  { key: 'hasPharmacy' as const, label: 'In-house Pharmacy', icon: Stethoscope },
                  { key: 'hasDiagnostics' as const, label: 'Diagnostics Lab', icon: FileText },
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => update(key, !formData[key])}
                    className={`p-4 rounded-xl border text-left transition-all flex items-center gap-3 ${
                      formData[key]
                        ? 'bg-emerald-500/10 border-emerald-500 ring-1 ring-emerald-500'
                        : 'bg-[#192A23] border-[#2a3f35] hover:border-amber-500/50'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${formData[key] ? 'text-emerald-400' : 'text-gray-500'}`} />
                    <span className={`text-sm ${formData[key] ? 'text-white' : 'text-gray-400'}`}>{label}</span>
                    {formData[key] && <Check className="w-4 h-4 text-emerald-400 ml-auto" />}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label className={labelClass}>Number of Doctors</label>
                  <input type="number" value={formData.numberOfDoctors} onChange={e => update('numberOfDoctors', e.target.value)} className={inputSimpleClass} placeholder="100" />
                </div>
                <div>
                  <label className={labelClass}>Number of Nurses</label>
                  <input type="number" value={formData.numberOfNurses} onChange={e => update('numberOfNurses', e.target.value)} className={inputSimpleClass} placeholder="200" />
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-4 mt-8">
            {step > 0 && (
              <Button type="button" onClick={handleBack} className="flex-1 bg-[#192A23] hover:bg-[#243830] text-white py-3 rounded-xl font-medium border border-[#2a3f35]">
                <span className="flex items-center justify-center gap-2"><ArrowLeft className="w-5 h-5" /> Back</span>
              </Button>
            )}
            {step < STEPS.length - 1 ? (
              <Button type="button" onClick={handleNext} className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white py-3 rounded-xl font-medium shadow-lg shadow-amber-500/20">
                <span className="flex items-center justify-center gap-2">Next <ArrowRight className="w-5 h-5" /></span>
              </Button>
            ) : (
              <Button type="button" onClick={handleSubmit} disabled={isLoading} className="flex-1 bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white py-3 rounded-xl font-medium shadow-lg shadow-emerald-500/20 disabled:opacity-50">
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Registering...</span>
                ) : (
                  <span className="flex items-center justify-center gap-2"><Building2 className="w-5 h-5" /> Register Hospital</span>
                )}
              </Button>
            )}
          </div>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-400 text-sm">
              Already registered?{' '}
              <Link to="/login" className="text-amber-400 hover:text-amber-300 font-medium">Sign In</Link>
              {' | '}
              <Link to="/register" className="text-amber-400 hover:text-amber-300 font-medium">Admin Registration</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
