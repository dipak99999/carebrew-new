import { useState } from 'react';
import {
  X, Stethoscope, Mail, Phone, User, ChevronRight, ChevronLeft,
  Eye, EyeOff, RefreshCw, CheckCircle, Shuffle, Globe,
} from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '@/services/auth.service';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function generatePassword(): string {
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const nums = '0123456789';
  const special = '@$!%*?&';
  const pick = (s: string) => s[Math.floor(Math.random() * s.length)];
  const base = Array.from({ length: 5 }, () => pick(lower + upper + nums)).join('');
  return pick(upper) + pick(lower) + pick(nums) + pick(special) + base;
}

interface FormState {
  // Step 1 — Doctor Info
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  primarySpecialization: string;
  subSpecialization: string;
  yearsOfExperience: string;
  medicalLicenseNumber: string;
  licenseExpiryDate: string;
  highestDegree: string;
  currentHospital: string;
  // Step 2 — Credentials
  password: string;
}

const INITIAL_FORM: FormState = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  gender: '',
  primarySpecialization: '',
  subSpecialization: '',
  yearsOfExperience: '',
  medicalLicenseNumber: '',
  licenseExpiryDate: '',
  highestDegree: '',
  currentHospital: '',
  password: '',
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1 uppercase tracking-wide">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  'w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400';

// ─── Main Modal ───────────────────────────────────────────────────────────────

export function InviteDoctorModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [invitedEmail, setInvitedEmail] = useState('');

  const set = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleGeneratePassword = () => {
    const pw = generatePassword();
    setForm((prev) => ({ ...prev, password: pw }));
    setShowPassword(true);
  };

  const validateStep1 = () => {
    if (!form.firstName.trim()) { toast.error('First name is required'); return false; }
    if (!form.lastName.trim()) { toast.error('Last name is required'); return false; }
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) {
      toast.error('Valid email is required'); return false;
    }
    if (!form.primarySpecialization.trim()) { toast.error('Primary specialization is required'); return false; }
    if (!form.medicalLicenseNumber.trim()) { toast.error('Medical license number is required'); return false; }
    return true;
  };

  const validateStep2 = () => {
    if (!form.password) { toast.error('Password is required'); return false; }
    const pwRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!pwRegex.test(form.password)) {
      toast.error('Password must be 8+ chars with uppercase, lowercase, number & special char (@$!%*?&)');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateStep2()) return;
    setIsSubmitting(true);
    try {
      await authService.registerDoctor({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone || undefined,
        gender: form.gender || undefined,
        primarySpecialization: form.primarySpecialization,
        subSpecialization: form.subSpecialization || undefined,
        yearsOfExperience: form.yearsOfExperience ? Number(form.yearsOfExperience) : undefined,
        medicalLicenseNumber: form.medicalLicenseNumber,
        licenseExpiryDate: form.licenseExpiryDate || undefined,
        highestDegree: form.highestDegree || undefined,
        currentHospital: form.currentHospital || undefined,
        password: form.password,
      });
      setInvitedEmail(form.email);
      setStep(3);
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Failed to register doctor';
      toast.error(Array.isArray(message) ? message.join(', ') : message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-blue-50 dark:bg-blue-950/20">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 dark:bg-blue-900/40 p-2">
              <Stethoscope className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white">Invite Doctor</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {step === 1 ? 'Doctor information' : step === 2 ? 'Access credentials' : 'Invitation sent'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Step Indicator */}
        {step !== 3 && (
          <div className="flex items-center gap-2 px-6 pt-4 pb-0">
            {[1, 2].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                  step >= s
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500'
                }`}>
                  {s}
                </div>
                <span className={`text-xs font-medium ${step >= s ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400'}`}>
                  {s === 1 ? 'Doctor Info' : 'Credentials'}
                </span>
                {s < 2 && <div className="w-8 h-px bg-gray-200 dark:bg-gray-700 mx-1" />}
              </div>
            ))}
          </div>
        )}

        {/* Body */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">

          {/* ── Step 1: Doctor Info ── */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="First Name" required>
                  <div className="relative">
                    <User className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                    <input className={`${inputCls} pl-8`} placeholder="John" value={form.firstName} onChange={set('firstName')} />
                  </div>
                </Field>
                <Field label="Last Name" required>
                  <input className={inputCls} placeholder="Doe" value={form.lastName} onChange={set('lastName')} />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Email" required>
                  <div className="relative">
                    <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                    <input className={`${inputCls} pl-8`} type="email" placeholder="doctor@example.com" value={form.email} onChange={set('email')} />
                  </div>
                </Field>
                <Field label="Phone">
                  <div className="relative">
                    <Phone className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                    <input className={`${inputCls} pl-8`} placeholder="+1234567890" value={form.phone} onChange={set('phone')} />
                  </div>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Gender">
                  <select className={inputCls} value={form.gender} onChange={set('gender')}>
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </Field>
                <Field label="Highest Degree">
                  <input className={inputCls} placeholder="MD, MBBS..." value={form.highestDegree} onChange={set('highestDegree')} />
                </Field>
              </div>
              <Field label="Primary Specialization" required>
                <div className="relative">
                  <Stethoscope className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                  <input className={`${inputCls} pl-8`} placeholder="Cardiology" value={form.primarySpecialization} onChange={set('primarySpecialization')} />
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Sub-Specialization">
                  <input className={inputCls} placeholder="Interventional Cardiology" value={form.subSpecialization} onChange={set('subSpecialization')} />
                </Field>
                <Field label="Years of Experience">
                  <input className={inputCls} type="number" min={0} placeholder="10" value={form.yearsOfExperience} onChange={set('yearsOfExperience')} />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Medical License No." required>
                  <input className={inputCls} placeholder="MD-123456789" value={form.medicalLicenseNumber} onChange={set('medicalLicenseNumber')} />
                </Field>
                <Field label="License Expiry">
                  <input className={inputCls} type="date" value={form.licenseExpiryDate} onChange={set('licenseExpiryDate')} />
                </Field>
              </div>
              <Field label="Current Hospital (optional)">
                <input className={inputCls} placeholder="City General Hospital" value={form.currentHospital} onChange={set('currentHospital')} />
              </Field>
            </div>
          )}

          {/* ── Step 2: Credentials ── */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 p-3 text-xs text-blue-800 dark:text-blue-300 flex items-start gap-2">
                <Mail className="h-4 w-4 shrink-0 mt-0.5" />
                <span>The login email and password entered here will be sent to <strong>{form.email}</strong> via invitation email, along with the Doctor Portal URL.</span>
              </div>
              <div className="rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 p-3 space-y-1">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Invite Summary</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Dr. {form.firstName} {form.lastName}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{form.primarySpecialization} · License: {form.medicalLicenseNumber}</p>
              </div>
              <Field label="Temporary Password" required>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className={`${inputCls} pr-20`}
                    placeholder="Auto-generate or type"
                    value={form.password}
                    onChange={set('password')}
                  />
                  <div className="absolute right-2 top-2 flex gap-1">
                    <button
                      type="button"
                      onClick={handleGeneratePassword}
                      title="Generate password"
                      className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-blue-500"
                    >
                      <Shuffle className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-xs text-gray-400">Min 8 chars, uppercase, lowercase, number & special char (@$!%*?&)</p>
              </Field>
            </div>
          )}

          {/* ── Step 3: Success ── */}
          {step === 3 && (
            <div className="text-center py-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 mb-4">
                <CheckCircle className="h-9 w-9 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Invitation Sent!</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                <strong className="text-gray-900 dark:text-white">Dr. {form.firstName} {form.lastName}</strong> has been registered.
              </p>
              <div className="rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 text-left space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-blue-500 shrink-0" />
                  <span className="text-gray-500 dark:text-gray-400">Invitation email sent to:</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{invitedEmail}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Globe className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span className="text-gray-500 dark:text-gray-400">Email includes Doctor Portal URL + login credentials</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Stethoscope className="h-4 w-4 text-blue-500 shrink-0" />
                  <span className="text-gray-500 dark:text-gray-400">Status:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">Active — can login immediately</span>
                </div>
              </div>
              <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">
                Doctors are registered as active by default. They can log in to the Doctor Portal right away using the credentials in the invitation email.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          {step === 1 && (
            <>
              <button onClick={onClose} className="flex-1 rounded-xl border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-medium">
                Cancel
              </button>
              <button
                onClick={() => { if (validateStep1()) setStep(2); }}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-sm text-white font-medium transition-colors"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
          {step === 2 && (
            <>
              <button onClick={() => setStep(1)} className="flex items-center gap-2 rounded-xl border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-medium">
                <ChevronLeft className="h-4 w-4" /> Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2.5 text-sm text-white font-medium transition-colors"
              >
                {isSubmitting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                {isSubmitting ? 'Sending Invite...' : 'Send Invitation'}
              </button>
            </>
          )}
          {step === 3 && (
            <button onClick={onClose} className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-sm text-white font-medium transition-colors">
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
