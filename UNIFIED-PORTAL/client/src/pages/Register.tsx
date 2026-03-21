import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { authService } from '@/lib/api/auth.service';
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
  Shield,
  Building2,
  Stethoscope,
  User,
  Phone,
  AlertCircle,
  Heart,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type InvitationType = 'hospital' | 'doctor' | 'patient';

interface InvitationData {
  firstName: string;
  lastName: string;
  email: string;
  hospitalName?: string;
  type: string;
}

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [inviteLoading, setInviteLoading] = useState(!!token);
  const [inviteError, setInviteError] = useState('');
  const [invitationData, setInvitationData] = useState<InvitationData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Hospital registration
  const [hospitalStep, setHospitalStep] = useState(1);
  // Doctor registration
  const [doctorStep, setDoctorStep] = useState(1);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [formData, setFormData] = useState({
    // Hospital fields
    hospitalName: '',
    hospitalEmail: '',
    hospitalPhone: '',
    hospitalAddress: '',
    adminFirstName: '',
    adminLastName: '',
    adminEmail: '',
    // Doctor fields
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialization: '',
    licenseNumber: '',
    // Common
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Validate invitation token on mount
  useEffect(() => {
    if (!token) return;

    const validate = async () => {
      try {
        const data = await authService.validateInviteToken(token);
        setInvitationData(data);

        if (data.type === 'hospital') {
          setFormData(prev => ({
            ...prev,
            adminFirstName: data.firstName || '',
            adminLastName: data.lastName || '',
            adminEmail: data.email || '',
            hospitalName: data.hospitalName || '',
          }));
        } else if (data.type === 'doctor') {
          setFormData(prev => ({
            ...prev,
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            email: data.email || '',
          }));
        }
      } catch (error: any) {
        setInviteError(
          error.response?.data?.message || error.message || 'Invalid or expired invitation token'
        );
      } finally {
        setInviteLoading(false);
      }
    };

    validate();
  }, [token]);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // ===================== NO TOKEN =====================
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="w-full max-w-md text-center">
          <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-6">
            <Shield className="h-10 w-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-3">Invitation Required</h2>
          <p className="text-muted-foreground mb-8">
            Registration requires an invitation from the Super Admin. If you've received an invitation email, please use the link provided.
          </p>
          <Link to="/login">
            <Button className="h-12 px-8">
              Back to Sign In
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // ===================== LOADING =====================
  if (inviteLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Validating your invitation...</p>
        </div>
      </div>
    );
  }

  // ===================== ERROR =====================
  if (inviteError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="w-full max-w-md text-center">
          <div className="w-20 h-20 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="h-10 w-10 text-red-400" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-3">Invalid Invitation</h2>
          <p className="text-muted-foreground mb-8">{inviteError}</p>
          <Link to="/login">
            <Button className="h-12 px-8">
              Back to Sign In
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const invitationType = invitationData?.type as InvitationType;

  // ===================== HOSPITAL REGISTRATION =====================
  if (invitationType === 'hospital') {
    const validateHospitalStep1 = () => {
      const e: Record<string, string> = {};
      if (!formData.hospitalName.trim()) e.hospitalName = 'Hospital name is required';
      if (!formData.hospitalEmail.trim()) e.hospitalEmail = 'Hospital email is required';
      if (!formData.adminFirstName.trim()) e.adminFirstName = 'First name is required';
      if (!formData.adminLastName.trim()) e.adminLastName = 'Last name is required';
      if (!formData.adminEmail.trim()) e.adminEmail = 'Email is required';
      setErrors(e);
      return Object.keys(e).length === 0;
    };

    const validateHospitalStep2 = () => {
      const e: Record<string, string> = {};
      if (!formData.password || formData.password.length < 8) e.password = 'Password must be at least 8 characters';
      if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match';
      if (!agreedToTerms) e.terms = 'You must agree to the terms';
      setErrors(e);
      return Object.keys(e).length === 0;
    };

    const handleHospitalSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!validateHospitalStep2()) return;

      setIsSubmitting(true);
      try {
        await authService.register({
          hospitalName: formData.hospitalName,
          email: formData.adminEmail,
          firstName: formData.adminFirstName,
          lastName: formData.adminLastName,
          password: formData.password,
          inviteToken: token!,
        });
        navigate('/');
      } catch (error: any) {
        setErrors({ submit: error.message || 'Registration failed' });
      } finally {
        setIsSubmitting(false);
      }
    };

    return (
      <div className="min-h-screen flex dark">
        {/* Left - Branding */}
        <div className="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-background via-card to-background relative overflow-hidden">
          <div className="absolute inset-0">
            <div className="absolute top-20 left-10 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-32 right-10 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
          </div>
          <div className="relative z-10 flex flex-col justify-center px-10 xl:px-16">
            <div className="flex items-center gap-4 mb-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-primary shadow-lg">
                <Building2 className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">CareBrew+</h1>
                <p className="text-sm text-primary font-medium">Hospital Registration</p>
              </div>
            </div>
            <h2 className="text-3xl font-bold text-foreground leading-tight mb-4">
              Register Your <span className="text-primary">Hospital</span>
            </h2>
            <p className="text-muted-foreground max-w-sm">
              Join the CareBrew unified healthcare platform. Manage patients, doctors, billing, and more from one place.
            </p>

            {/* Steps */}
            <div className="mt-10 space-y-4">
              {[{ n: 1, title: 'Hospital Details', icon: Building2 }, { n: 2, title: 'Security', icon: Lock }].map(s => (
                <div key={s.n} className={cn('flex items-center gap-4 p-4 rounded-xl transition-all', hospitalStep === s.n && 'bg-primary/10 border border-primary/20', hospitalStep > s.n && 'opacity-60')}>
                  <div className={cn('flex h-10 w-10 items-center justify-center rounded-full', hospitalStep === s.n && 'bg-primary text-white', hospitalStep > s.n && 'bg-primary/20 text-primary', hospitalStep < s.n && 'bg-card text-muted-foreground')}>
                    {hospitalStep > s.n ? <CheckCircle2 className="h-5 w-5" /> : <s.icon className="h-5 w-5" />}
                  </div>
                  <div>
                    <p className={cn('font-medium', hospitalStep === s.n ? 'text-foreground' : 'text-muted-foreground')}>Step {s.n}</p>
                    <p className={cn('text-sm', hospitalStep === s.n ? 'text-primary' : 'text-muted-foreground')}>{s.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right - Form */}
        <div className="w-full lg:w-3/5 flex items-center justify-center bg-background p-6 lg:p-8 overflow-y-auto">
          <div className="w-full max-w-xl">
            {/* Invitation banner */}
            <div className="mb-6 p-4 rounded-xl bg-primary/5 border border-primary/20">
              <div className="flex items-center gap-2 text-primary text-sm font-medium mb-1">
                <CheckCircle2 className="h-4 w-4" />
                Invitation Verified — Hospital Registration
              </div>
              <p className="text-xs text-muted-foreground">
                Fields pre-filled from your invitation. Complete the remaining details to register.
              </p>
            </div>

            <form onSubmit={handleHospitalSubmit} className="space-y-5">
              {hospitalStep === 1 && (
                <div className="space-y-5 animate-in fade-in">
                  <div className="p-4 rounded-xl bg-card border">
                    <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-primary" /> Hospital Information
                    </h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground">Hospital Name *</label>
                        <Input value={formData.hospitalName} onChange={e => handleChange('hospitalName', e.target.value)} readOnly={!!invitationData?.hospitalName} className={cn(invitationData?.hospitalName && 'opacity-60', errors.hospitalName && 'border-red-500')} />
                        {errors.hospitalName && <p className="text-sm text-red-500">{errors.hospitalName}</p>}
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground">Hospital Email *</label>
                        <Input type="email" value={formData.hospitalEmail} onChange={e => handleChange('hospitalEmail', e.target.value)} className={cn(errors.hospitalEmail && 'border-red-500')} />
                        {errors.hospitalEmail && <p className="text-sm text-red-500">{errors.hospitalEmail}</p>}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-card border">
                    <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                      <User className="h-4 w-4 text-primary" /> Admin Information
                    </h3>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-muted-foreground">First Name *</label>
                          <Input value={formData.adminFirstName} onChange={e => handleChange('adminFirstName', e.target.value)} readOnly={!!invitationData} className={cn(invitationData && 'opacity-60', errors.adminFirstName && 'border-red-500')} />
                          {errors.adminFirstName && <p className="text-sm text-red-500">{errors.adminFirstName}</p>}
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-muted-foreground">Last Name *</label>
                          <Input value={formData.adminLastName} onChange={e => handleChange('adminLastName', e.target.value)} readOnly={!!invitationData} className={cn(invitationData && 'opacity-60', errors.adminLastName && 'border-red-500')} />
                          {errors.adminLastName && <p className="text-sm text-red-500">{errors.adminLastName}</p>}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground">Email *</label>
                        <Input type="email" value={formData.adminEmail} onChange={e => handleChange('adminEmail', e.target.value)} readOnly={!!invitationData} className={cn(invitationData && 'opacity-60', errors.adminEmail && 'border-red-500')} />
                        {errors.adminEmail && <p className="text-sm text-red-500">{errors.adminEmail}</p>}
                      </div>
                    </div>
                  </div>

                  <Button type="button" onClick={() => { if (validateHospitalStep1()) setHospitalStep(2); }} className="w-full h-12">
                    Continue <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              )}

              {hospitalStep === 2 && (
                <div className="space-y-5 animate-in fade-in">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Password *</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input type={showPassword ? 'text' : 'password'} placeholder="Min 8 characters" className={cn('pl-10 pr-10 h-12', errors.password && 'border-red-500')} value={formData.password} onChange={e => handleChange('password', e.target.value)} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    {errors.password && <p className="text-sm text-red-500">{errors.password}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Confirm Password *</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input type={showConfirmPassword ? 'text' : 'password'} placeholder="Re-enter password" className={cn('pl-10 pr-10 h-12', errors.confirmPassword && 'border-red-500')} value={formData.confirmPassword} onChange={e => handleChange('confirmPassword', e.target.value)} />
                      <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword}</p>}
                  </div>

                  <label className="flex items-start gap-3 cursor-pointer p-4 rounded-xl bg-card border">
                    <input type="checkbox" checked={agreedToTerms} onChange={e => setAgreedToTerms(e.target.checked)} className="mt-1 h-4 w-4 rounded" />
                    <span className="text-sm text-muted-foreground">
                      I agree to the <a href="#" className="text-primary hover:underline">Terms of Service</a> and <a href="#" className="text-primary hover:underline">Privacy Policy</a>.
                    </span>
                  </label>
                  {errors.terms && <p className="text-sm text-red-500">{errors.terms}</p>}
                  {errors.submit && <p className="text-sm text-red-500 text-center">{errors.submit}</p>}

                  <div className="flex gap-4">
                    <Button type="button" variant="outline" onClick={() => setHospitalStep(1)} className="flex-1 h-12">
                      <ArrowLeft className="h-4 w-4 mr-2" /> Back
                    </Button>
                    <Button type="submit" className="flex-1 h-12" disabled={isSubmitting}>
                      {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Create Account <ArrowRight className="h-4 w-4 ml-2" /></>}
                    </Button>
                  </div>
                </div>
              )}
            </form>

            <div className="text-center mt-6">
              <p className="text-sm text-muted-foreground">
                Already have an account? <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===================== DOCTOR REGISTRATION =====================
  if (invitationType === 'doctor') {
    const validateDoctorStep1 = () => {
      const e: Record<string, string> = {};
      if (!formData.firstName.trim()) e.firstName = 'First name is required';
      if (!formData.lastName.trim()) e.lastName = 'Last name is required';
      if (!formData.email.trim()) e.email = 'Email is required';
      setErrors(e);
      return Object.keys(e).length === 0;
    };

    const validateDoctorStep2 = () => {
      const e: Record<string, string> = {};
      if (!formData.password || formData.password.length < 8) e.password = 'Password must be at least 8 characters';
      if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match';
      if (!agreedToTerms) e.terms = 'You must agree to the terms';
      setErrors(e);
      return Object.keys(e).length === 0;
    };

    const handleDoctorSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!validateDoctorStep2()) return;

      setIsSubmitting(true);
      try {
        await authService.register({
          email: formData.email,
          firstName: formData.firstName,
          lastName: formData.lastName,
          password: formData.password,
          phone: formData.phone,
          specialization: formData.specialization,
          licenseNumber: formData.licenseNumber,
          inviteToken: token!,
        });
        navigate('/');
      } catch (error: any) {
        setErrors({ submit: error.message || 'Registration failed' });
      } finally {
        setIsSubmitting(false);
      }
    };

    return (
      <div className="min-h-screen flex dark">
        {/* Left - Branding */}
        <div className="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-background via-card to-background relative overflow-hidden">
          <div className="absolute inset-0">
            <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-32 right-10 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
          </div>
          <div className="relative z-10 flex flex-col justify-center px-10 xl:px-16">
            <div className="flex items-center gap-4 mb-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-primary shadow-lg">
                <Stethoscope className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground">CareBrew+</h1>
                <p className="text-sm text-emerald-400 font-medium">Doctor Registration</p>
              </div>
            </div>
            <h2 className="text-3xl font-bold text-foreground leading-tight mb-4">
              Join as a <span className="text-emerald-400">Doctor</span>
            </h2>
            <p className="text-muted-foreground max-w-sm">
              Access patient cases, treatment plans, clinical notes, and more through the unified healthcare portal.
            </p>

            <div className="mt-10 space-y-4">
              {[{ n: 1, title: 'Personal Details', icon: User }, { n: 2, title: 'Security', icon: Lock }].map(s => (
                <div key={s.n} className={cn('flex items-center gap-4 p-4 rounded-xl transition-all', doctorStep === s.n && 'bg-emerald-500/10 border border-emerald-500/20', doctorStep > s.n && 'opacity-60')}>
                  <div className={cn('flex h-10 w-10 items-center justify-center rounded-full', doctorStep === s.n && 'bg-emerald-500 text-white', doctorStep > s.n && 'bg-emerald-500/20 text-emerald-400', doctorStep < s.n && 'bg-card text-muted-foreground')}>
                    {doctorStep > s.n ? <CheckCircle2 className="h-5 w-5" /> : <s.icon className="h-5 w-5" />}
                  </div>
                  <div>
                    <p className={cn('font-medium', doctorStep === s.n ? 'text-foreground' : 'text-muted-foreground')}>Step {s.n}</p>
                    <p className={cn('text-sm', doctorStep === s.n ? 'text-emerald-400' : 'text-muted-foreground')}>{s.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right - Form */}
        <div className="w-full lg:w-3/5 flex items-center justify-center bg-background p-6 lg:p-8 overflow-y-auto">
          <div className="w-full max-w-xl">
            <div className="mb-6 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
              <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium mb-1">
                <CheckCircle2 className="h-4 w-4" />
                Invitation Verified — Doctor Registration
              </div>
              <p className="text-xs text-muted-foreground">
                Complete your profile to start managing patients on the unified portal.
              </p>
            </div>

            <form onSubmit={handleDoctorSubmit} className="space-y-5">
              {doctorStep === 1 && (
                <div className="space-y-5 animate-in fade-in">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">First Name *</label>
                      <Input value={formData.firstName} onChange={e => handleChange('firstName', e.target.value)} readOnly={!!invitationData} className={cn(invitationData && 'opacity-60', errors.firstName && 'border-red-500')} />
                      {errors.firstName && <p className="text-sm text-red-500">{errors.firstName}</p>}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">Last Name *</label>
                      <Input value={formData.lastName} onChange={e => handleChange('lastName', e.target.value)} readOnly={!!invitationData} className={cn(invitationData && 'opacity-60', errors.lastName && 'border-red-500')} />
                      {errors.lastName && <p className="text-sm text-red-500">{errors.lastName}</p>}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Email *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input type="email" className={cn('pl-10 h-12', invitationData && 'opacity-60', errors.email && 'border-red-500')} value={formData.email} onChange={e => handleChange('email', e.target.value)} readOnly={!!invitationData} />
                    </div>
                    {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Phone</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input type="tel" className="pl-10 h-12" placeholder="+1 (555) 000-0000" value={formData.phone} onChange={e => handleChange('phone', e.target.value)} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">Specialization</label>
                      <Input placeholder="e.g. Cardiology" value={formData.specialization} onChange={e => handleChange('specialization', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">License Number</label>
                      <Input placeholder="e.g. MD-12345" value={formData.licenseNumber} onChange={e => handleChange('licenseNumber', e.target.value)} />
                    </div>
                  </div>

                  <Button type="button" onClick={() => { if (validateDoctorStep1()) setDoctorStep(2); }} className="w-full h-12 bg-emerald-600 hover:bg-emerald-700">
                    Continue <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              )}

              {doctorStep === 2 && (
                <div className="space-y-5 animate-in fade-in">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Password *</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input type={showPassword ? 'text' : 'password'} placeholder="Min 8 characters" className={cn('pl-10 pr-10 h-12', errors.password && 'border-red-500')} value={formData.password} onChange={e => handleChange('password', e.target.value)} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    {errors.password && <p className="text-sm text-red-500">{errors.password}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Confirm Password *</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input type={showConfirmPassword ? 'text' : 'password'} placeholder="Re-enter password" className={cn('pl-10 pr-10 h-12', errors.confirmPassword && 'border-red-500')} value={formData.confirmPassword} onChange={e => handleChange('confirmPassword', e.target.value)} />
                      <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                    {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword}</p>}
                  </div>

                  <label className="flex items-start gap-3 cursor-pointer p-4 rounded-xl bg-card border">
                    <input type="checkbox" checked={agreedToTerms} onChange={e => setAgreedToTerms(e.target.checked)} className="mt-1 h-4 w-4 rounded" />
                    <span className="text-sm text-muted-foreground">
                      I agree to the <a href="#" className="text-primary hover:underline">Terms of Service</a> and <a href="#" className="text-primary hover:underline">Privacy Policy</a>.
                    </span>
                  </label>
                  {errors.terms && <p className="text-sm text-red-500">{errors.terms}</p>}
                  {errors.submit && <p className="text-sm text-red-500 text-center">{errors.submit}</p>}

                  <div className="flex gap-4">
                    <Button type="button" variant="outline" onClick={() => setDoctorStep(1)} className="flex-1 h-12">
                      <ArrowLeft className="h-4 w-4 mr-2" /> Back
                    </Button>
                    <Button type="submit" className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-700" disabled={isSubmitting}>
                      {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Create Account <ArrowRight className="h-4 w-4 ml-2" /></>}
                    </Button>
                  </div>
                </div>
              )}
            </form>

            <div className="text-center mt-6">
              <p className="text-sm text-muted-foreground">
                Already have an account? <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===================== UNKNOWN TYPE — FALLBACK =====================
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="w-full max-w-md text-center">
        <div className="w-20 h-20 rounded-full bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="h-10 w-10 text-yellow-400" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-3">Unsupported Invitation Type</h2>
        <p className="text-muted-foreground mb-8">
          This invitation type ({invitationType}) is not handled by the unified portal. Please use the correct portal to register.
        </p>
        <Link to="/login">
          <Button className="h-12 px-8">
            Back to Sign In
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
