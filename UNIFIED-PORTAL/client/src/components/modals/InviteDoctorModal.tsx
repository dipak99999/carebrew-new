import { useState } from 'react';
import { X, Stethoscope, Mail, RefreshCw, CheckCircle, Globe, User } from 'lucide-react';
import { toast } from 'sonner';
import { useInviteDoctor } from '@/hooks/useDoctors';

// Sub-components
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
  'w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400';

const specializations = [
  'Cardiology',
  'Orthopedics',
  'Neurology',
  'Oncology',
  'Gastroenterology',
  'Dermatology',
  'Ophthalmology',
  'Pediatrics',
  'General Surgery',
  'Internal Medicine',
];

// Main Modal
export function InviteDoctorModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', specialization: '' });
  const [success, setSuccess] = useState(false);
  const [invitedEmail, setInvitedEmail] = useState('');
  const inviteDoctorMutation = useInviteDoctor();

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const validate = () => {
    if (!form.firstName.trim()) { toast.error('First name is required'); return false; }
    if (!form.lastName.trim()) { toast.error('Last name is required'); return false; }
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) {
      toast.error('Valid email is required'); return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    try {
      await inviteDoctorMutation.mutateAsync({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        specialization: form.specialization || undefined,
      });
      setInvitedEmail(form.email);
      setSuccess(true);
    } catch {
      // Error is handled by the mutation hook
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-emerald-50 dark:bg-emerald-950/20">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-100 dark:bg-emerald-900/40 p-2">
              <Stethoscope className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white">Invite Doctor</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {success ? 'Invitation sent' : 'Send a registration invite to a doctor'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">

          {!success ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 p-3 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
                <Mail className="h-4 w-4 shrink-0 mt-0.5" />
                <span>A registration link will be emailed to the doctor. They will complete all remaining details during registration on the Doctor Portal.</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="First Name" required>
                  <div className="relative">
                    <User className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                    <input className={`${inputCls} pl-8`} placeholder="Jane" value={form.firstName} onChange={set('firstName')} />
                  </div>
                </Field>
                <Field label="Last Name" required>
                  <input className={inputCls} placeholder="Smith" value={form.lastName} onChange={set('lastName')} />
                </Field>
              </div>
              <Field label="Email" required>
                <div className="relative">
                  <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                  <input className={`${inputCls} pl-8`} type="email" placeholder="doctor@example.com" value={form.email} onChange={set('email')} />
                </div>
              </Field>
              <Field label="Specialization (Optional)">
                <select className={inputCls} value={form.specialization} onChange={set('specialization')}>
                  <option value="">Select specialization...</option>
                  {specializations.map((spec) => (
                    <option key={spec} value={spec}>{spec}</option>
                  ))}
                </select>
              </Field>
            </div>
          ) : (
            <div className="text-center py-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 mb-4">
                <CheckCircle className="h-9 w-9 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Invitation Sent!</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                A registration invite has been sent to <strong className="text-gray-900 dark:text-white">Dr. {form.firstName} {form.lastName}</strong>.
              </p>
              <div className="rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 text-left space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span className="text-gray-500 dark:text-gray-400">Invitation email sent to:</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{invitedEmail}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Globe className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span className="text-gray-500 dark:text-gray-400">Email includes a registration link to Doctor Portal</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Stethoscope className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span className="text-gray-500 dark:text-gray-400">Status:</span>
                  <span className="font-semibold text-yellow-600 dark:text-yellow-400">Pending Registration</span>
                </div>
              </div>
              <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">
                The doctor will receive an email with a link to complete their registration with all professional details and credentials.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          {!success ? (
            <>
              <button onClick={onClose} className="flex-1 rounded-xl border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-medium">
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={inviteDoctorMutation.isPending}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-4 py-2.5 text-sm text-white font-medium transition-colors"
              >
                {inviteDoctorMutation.isPending ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                {inviteDoctorMutation.isPending ? 'Sending Invite...' : 'Send Invitation'}
              </button>
            </>
          ) : (
            <button onClick={onClose} className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-sm text-white font-medium transition-colors">
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
