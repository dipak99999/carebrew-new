import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '@/services/auth.service';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Crown,
  Stethoscope,
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Check,
  X,
  FileText,
  GraduationCap,
  Briefcase,
  Shield,
  Calendar,
} from 'lucide-react';

const STEPS = [
  { label: 'Personal Info', icon: User },
  { label: 'Credentials', icon: FileText },
  { label: 'Specialization', icon: Stethoscope },
  { label: 'Education', icon: GraduationCap },
  { label: 'Practice', icon: Briefcase },
  { label: 'Security', icon: Lock },
];

interface DoctorFormData {
  // Step 0 - Personal
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  // Step 1 - Credentials
  medicalLicenseNumber: string;
  licenseExpiryDate: string;
  medicalCouncilRegistration: string;
  npiNumber: string;
  deaNumber: string;
  // Step 2 - Specialization
  primarySpecialization: string;
  subSpecialization: string;
  yearsOfExperience: string;
  // Step 3 - Education
  highestDegree: string;
  university: string;
  graduationYear: string;
  additionalCertifications: string;
  // Step 4 - Practice
  currentHospital: string;
  consultationFee: string;
  availableForTeleconsultation: boolean;
  languagesSpoken: string;
  consultationHours: string;
  professionalBio: string;
  // Step 5 - Security
  password: string;
  confirmPassword: string;
}

const initialFormData: DoctorFormData = {
  firstName: '', lastName: '', email: '', phone: '', dateOfBirth: '', gender: '',
  address: '', city: '', state: '', country: '', pincode: '',
  medicalLicenseNumber: '', licenseExpiryDate: '', medicalCouncilRegistration: '',
  npiNumber: '', deaNumber: '',
  primarySpecialization: '', subSpecialization: '', yearsOfExperience: '',
  highestDegree: '', university: '', graduationYear: '', additionalCertifications: '',
  currentHospital: '', consultationFee: '', availableForTeleconsultation: false,
  languagesSpoken: '', consultationHours: '', professionalBio: '',
  password: '', confirmPassword: '',
};

const specializations = [
  'Cardiology', 'Neurology', 'Orthopedics', 'Oncology', 'Dermatology',
  'Ophthalmology', 'Pediatrics', 'Gastroenterology', 'Pulmonology',
  'Endocrinology', 'Urology', 'Nephrology', 'Dentistry', 'Psychiatry',
  'General Surgery', 'Internal Medicine', 'Radiology', 'Anesthesiology',
  'Emergency Medicine', 'Family Medicine',
];

export function RegisterDoctor() {
  const [step, setStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState<DoctorFormData>(initialFormData);
  const navigate = useNavigate();

  const update = (field: keyof DoctorFormData, value: any) => {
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
        if (!formData.firstName || !formData.lastName || !formData.email) {
          toast.error('First name, last name, and email are required');
          return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          toast.error('Please enter a valid email');
          return false;
        }
        return true;
      case 1:
        if (!formData.medicalLicenseNumber) {
          toast.error('Medical license number is required');
          return false;
        }
        return true;
      case 2:
        if (!formData.primarySpecialization) {
          toast.error('Primary specialization is required');
          return false;
        }
        return true;
      case 5:
        if (!formData.password || formData.password.length < 8) {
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
    if (!validateStep(5)) return;
    setIsLoading(true);
    try {
      const payload: Record<string, any> = {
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
        password: formData.password,
      };

      Object.keys(payload).forEach(key => {
        if (payload[key] === undefined) delete payload[key];
      });

      await authService.registerDoctor(payload);
      toast.success('Doctor registered successfully! Your credentials will be verified.');
      navigate('/login');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = "w-full bg-[#192A23] border border-[#2a3f35] rounded-xl py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors";
  const inputSimpleClass = "w-full bg-[#192A23] border border-[#2a3f35] rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors";
  const labelClass = "block text-sm font-medium text-gray-300 mb-2";

  return (
    <div className="flex min-h-screen">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-[42%] bg-gradient-to-br from-[#0d1520] via-[#142030] to-[#0d1520] p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-20 right-20 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-40 left-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Crown className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="text-2xl font-bold text-white">CareBrew</span>
              <span className="text-blue-400 text-sm block -mt-1">Doctor Registration</span>
            </div>
          </div>

          <div className="space-y-6 mb-12">
            <h1 className="text-4xl font-bold text-white leading-tight">
              Join as a
              <span className="text-blue-400 block">Medical Professional</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-md">
              Register your medical credentials to practice on the CareBrew platform and connect with patients worldwide.
            </p>
          </div>

          {/* Step Progress */}
          <div className="space-y-2">
            {STEPS.map((s, i) => (
              <div key={i} className={`flex items-center gap-3 p-2.5 rounded-xl transition-all ${step === i ? 'bg-blue-500/10 border border-blue-500/30' : step > i ? 'opacity-60' : 'opacity-40'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium ${step > i ? 'bg-emerald-500 text-white' : step === i ? 'bg-blue-500 text-white' : 'bg-gray-700 text-gray-400'}`}>
                  {step > i ? <Check className="w-3 h-3" /> : i + 1}
                </div>
                <span className={`text-sm ${step === i ? 'text-blue-400 font-medium' : 'text-gray-400'}`}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-gray-500 text-xs">Your credentials will be verified before activation</p>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-[58%] flex items-start justify-center p-8 bg-[#0F1410] overflow-y-auto max-h-screen">
        <div className="w-full max-w-lg py-4">
          {/* Mobile Header */}
          <div className="lg:hidden flex items-center gap-3 mb-6 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">Doctor Registration</span>
          </div>

          <h2 className="text-xl font-bold text-white mb-1">{STEPS[step].label}</h2>
          <p className="text-gray-400 text-sm mb-6">Step {step + 1} of {STEPS.length}</p>

          {/* Step 0: Personal Info */}
          {step === 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>First Name <span className="text-blue-400">*</span></label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input type="text" value={formData.firstName} onChange={e => update('firstName', e.target.value)} className={inputClass} placeholder="John" />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Last Name <span className="text-blue-400">*</span></label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input type="text" value={formData.lastName} onChange={e => update('lastName', e.target.value)} className={inputClass} placeholder="Doe" />
                  </div>
                </div>
              </div>
              <div>
                <label className={labelClass}>Email <span className="text-blue-400">*</span></label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="email" value={formData.email} onChange={e => update('email', e.target.value)} className={inputClass} placeholder="doctor@example.com" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Phone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input type="tel" value={formData.phone} onChange={e => update('phone', e.target.value)} className={inputClass} placeholder="+1234567890" />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Date of Birth</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input type="date" value={formData.dateOfBirth} onChange={e => update('dateOfBirth', e.target.value)} className={inputClass} />
                  </div>
                </div>
              </div>
              <div>
                <label className={labelClass}>Gender</label>
                <select value={formData.gender} onChange={e => update('gender', e.target.value)} className={inputSimpleClass}>
                  <option value="">Select gender...</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="text" value={formData.address} onChange={e => update('address', e.target.value)} className={inputClass} placeholder="123 Medical Drive" />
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

          {/* Step 1: Credentials */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Medical License Number <span className="text-blue-400">*</span></label>
                <div className="relative">
                  <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="text" value={formData.medicalLicenseNumber} onChange={e => update('medicalLicenseNumber', e.target.value)} className={inputClass} placeholder="MD-123456789" />
                </div>
              </div>
              <div>
                <label className={labelClass}>License Expiry Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="date" value={formData.licenseExpiryDate} onChange={e => update('licenseExpiryDate', e.target.value)} className={inputClass} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Medical Council Registration</label>
                <input type="text" value={formData.medicalCouncilRegistration} onChange={e => update('medicalCouncilRegistration', e.target.value)} className={inputSimpleClass} placeholder="State Medical Council" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>NPI Number</label>
                  <input type="text" value={formData.npiNumber} onChange={e => update('npiNumber', e.target.value)} className={inputSimpleClass} placeholder="1234567890" />
                </div>
                <div>
                  <label className={labelClass}>DEA Number</label>
                  <input type="text" value={formData.deaNumber} onChange={e => update('deaNumber', e.target.value)} className={inputSimpleClass} placeholder="AB1234567" />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Specialization */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Primary Specialization <span className="text-blue-400">*</span></label>
                <select value={formData.primarySpecialization} onChange={e => update('primarySpecialization', e.target.value)} className={inputSimpleClass}>
                  <option value="">Select specialization...</option>
                  {specializations.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Sub-Specialization</label>
                <input type="text" value={formData.subSpecialization} onChange={e => update('subSpecialization', e.target.value)} className={inputSimpleClass} placeholder="e.g., Interventional Cardiology" />
              </div>
              <div>
                <label className={labelClass}>Years of Experience</label>
                <input type="number" value={formData.yearsOfExperience} onChange={e => update('yearsOfExperience', e.target.value)} className={inputSimpleClass} placeholder="10" />
              </div>
            </div>
          )}

          {/* Step 3: Education */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Highest Degree</label>
                <select value={formData.highestDegree} onChange={e => update('highestDegree', e.target.value)} className={inputSimpleClass}>
                  <option value="">Select degree...</option>
                  <option value="MBBS">MBBS</option>
                  <option value="MD">MD</option>
                  <option value="MS">MS</option>
                  <option value="DO">DO</option>
                  <option value="PhD">PhD</option>
                  <option value="DM">DM</option>
                  <option value="MCh">MCh</option>
                  <option value="DNB">DNB</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>University</label>
                <div className="relative">
                  <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="text" value={formData.university} onChange={e => update('university', e.target.value)} className={inputClass} placeholder="Harvard Medical School" />
                </div>
              </div>
              <div>
                <label className={labelClass}>Graduation Year</label>
                <input type="text" value={formData.graduationYear} onChange={e => update('graduationYear', e.target.value)} className={inputSimpleClass} placeholder="2015" />
              </div>
              <div>
                <label className={labelClass}>Additional Certifications</label>
                <textarea value={formData.additionalCertifications} onChange={e => update('additionalCertifications', e.target.value)} className={inputSimpleClass + " min-h-[80px] resize-none"} placeholder="FACC, Board Certified..." />
              </div>
            </div>
          )}

          {/* Step 4: Practice */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Current Hospital</label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="text" value={formData.currentHospital} onChange={e => update('currentHospital', e.target.value)} className={inputClass} placeholder="City General Hospital" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Consultation Fee</label>
                  <input type="text" value={formData.consultationFee} onChange={e => update('consultationFee', e.target.value)} className={inputSimpleClass} placeholder="$150" />
                </div>
                <div>
                  <label className={labelClass}>Consultation Hours</label>
                  <input type="text" value={formData.consultationHours} onChange={e => update('consultationHours', e.target.value)} className={inputSimpleClass} placeholder="Mon-Fri 9AM-5PM" />
                </div>
              </div>
              <div>
                <label className={labelClass}>Languages Spoken</label>
                <input type="text" value={formData.languagesSpoken} onChange={e => update('languagesSpoken', e.target.value)} className={inputSimpleClass} placeholder="English, Spanish" />
              </div>
              <button
                type="button"
                onClick={() => update('availableForTeleconsultation', !formData.availableForTeleconsultation)}
                className={`w-full p-4 rounded-xl border text-left transition-all flex items-center gap-3 ${
                  formData.availableForTeleconsultation
                    ? 'bg-emerald-500/10 border-emerald-500 ring-1 ring-emerald-500'
                    : 'bg-[#192A23] border-[#2a3f35] hover:border-blue-500/50'
                }`}
              >
                <Globe className={`w-5 h-5 ${formData.availableForTeleconsultation ? 'text-emerald-400' : 'text-gray-500'}`} />
                <span className={`text-sm ${formData.availableForTeleconsultation ? 'text-white' : 'text-gray-400'}`}>Available for Teleconsultation</span>
                {formData.availableForTeleconsultation && <Check className="w-4 h-4 text-emerald-400 ml-auto" />}
              </button>
              <div>
                <label className={labelClass}>Professional Bio</label>
                <textarea value={formData.professionalBio} onChange={e => update('professionalBio', e.target.value)} className={inputSimpleClass + " min-h-[100px] resize-none"} placeholder="Brief description of your practice and expertise..." />
              </div>
            </div>
          )}

          {/* Step 5: Security */}
          {step === 5 && (
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Password <span className="text-blue-400">*</span></label>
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
                <label className={labelClass}>Confirm Password <span className="text-blue-400">*</span></label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="password" value={formData.confirmPassword} onChange={e => update('confirmPassword', e.target.value)} className={inputClass} placeholder="Confirm password" />
                </div>
                {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                  <p className="text-xs text-red-400 mt-1 flex items-center gap-1"><X className="w-3 h-3" />Passwords do not match</p>
                )}
                {formData.confirmPassword && formData.password === formData.confirmPassword && (
                  <p className="text-xs text-emerald-400 mt-1 flex items-center gap-1"><Check className="w-3 h-3" />Passwords match</p>
                )}
              </div>

              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-blue-400 text-sm font-medium">Credential Verification</p>
                    <p className="text-gray-400 text-xs mt-1">
                      Your medical credentials will be verified by our team before your account is fully activated.
                    </p>
                  </div>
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
              <Button type="button" onClick={handleNext} className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white py-3 rounded-xl font-medium shadow-lg shadow-blue-500/20">
                <span className="flex items-center justify-center gap-2">Next <ArrowRight className="w-5 h-5" /></span>
              </Button>
            ) : (
              <Button type="button" onClick={handleSubmit} disabled={isLoading} className="flex-1 bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white py-3 rounded-xl font-medium shadow-lg shadow-emerald-500/20 disabled:opacity-50">
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Registering...</span>
                ) : (
                  <span className="flex items-center justify-center gap-2"><Stethoscope className="w-5 h-5" /> Register as Doctor</span>
                )}
              </Button>
            )}
          </div>

          {/* Links */}
          <div className="mt-6 text-center">
            <p className="text-gray-400 text-sm">
              Already registered?{' '}
              <Link to="/login" className="text-blue-400 hover:text-blue-300 font-medium">Sign In</Link>
              {' | '}
              <Link to="/register" className="text-blue-400 hover:text-blue-300 font-medium">Admin Registration</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
