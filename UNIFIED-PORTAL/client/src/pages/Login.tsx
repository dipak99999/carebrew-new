import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Lock, Loader2, Eye, EyeOff, ArrowRight, Shield, Stethoscope, Building2, Hospital, Smartphone, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type Method = 'password' | 'otp';

export default function Login() {
  const navigate = useNavigate();
  const { login, sendOtp, verifyOtp, isAuthenticated, isLoading: authLoading } = useAuth();
  const [method, setMethod] = useState<Method>('password');
  const [showPw, setShowPw] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', otp: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => { if (isAuthenticated) navigate('/select-portal', { replace: true }); }, [isAuthenticated, navigate]);

  const set = (f: string, v: string) => { setForm(p => ({ ...p, [f]: v })); if (errors[f]) setErrors(p => ({ ...p, [f]: '' })); };

  const okEmail = () => {
    if (!form.email.trim()) { setErrors(p => ({ ...p, email: 'Email required' })); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setErrors(p => ({ ...p, email: 'Invalid email' })); return false; }
    return true;
  };

  const handlePwLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!okEmail() || !form.password) { if (!form.password) setErrors(p => ({ ...p, password: 'Password required' })); return; }
    setLoading(true);
    try { await login(form.email, form.password); } catch (err: any) { toast.error(err?.response?.data?.message || 'Login failed'); } finally { setLoading(false); }
  };

  const handleSendOtp = async () => {
    if (!okEmail()) return;
    setLoading(true);
    try { await sendOtp(form.email); setOtpSent(true); } catch (err: any) { toast.error(err?.response?.data?.message || 'Failed to send OTP'); } finally { setLoading(false); }
  };

  const handleOtpLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.otp.length !== 6) { setErrors(p => ({ ...p, otp: 'Enter 6-digit OTP' })); return; }
    setLoading(true);
    try { await verifyOtp(form.email, form.otp); } catch (err: any) { toast.error(err?.response?.data?.message || 'OTP verification failed'); } finally { setLoading(false); }
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center bg-[#0a0f0d]"><Loader2 className="h-10 w-10 animate-spin text-emerald-500" /></div>;

  return (
    <div className="min-h-screen flex bg-[#0a0f0d]">
      {/* Left branding */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a0f0d] via-[#111a15] to-[#0a0f0d]">
          <div className="absolute top-20 left-20 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-40 right-20 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.02)_1px,transparent_1px)] bg-[size:60px_60px]" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center"><Shield className="h-7 w-7 text-white" /></div>
            <div><h1 className="text-2xl font-bold text-white">CareBrew+</h1><p className="text-xs text-emerald-400/80 font-medium">Unified Healthcare Portal</p></div>
          </div>
          <div className="space-y-8">
            <div>
              <h2 className="text-4xl font-bold text-white leading-tight">One Platform,<br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400">Every Portal</span></h2>
              <p className="mt-4 text-gray-400 text-lg max-w-md">Access Doctor Portal, Hospital Administration, and Hospital Management — all from a single login.</p>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: Stethoscope, label: 'Doctor Portal', desc: 'Cases, treatments, credentials', color: 'emerald' },
                { icon: Building2, label: 'Hospital Admin', desc: 'Staff, billing, compliance', color: 'teal' },
                { icon: Hospital, label: 'Hospital Mgmt', desc: 'OPD, IPD, pharmacy, lab', color: 'cyan' },
              ].map(p => (
                <div key={p.label} className="bg-[#111a15]/80 backdrop-blur-sm rounded-xl p-5 border border-[#1a2f23]">
                  <div className={`w-10 h-10 rounded-lg bg-${p.color}-500/10 flex items-center justify-center mb-3`}><p.icon className={`h-5 w-5 text-${p.color}-400`} /></div>
                  <p className="text-sm font-medium text-white">{p.label}</p>
                  <p className="text-xs text-gray-500 mt-1">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3 text-gray-500 text-sm"><CheckCircle2 className="h-4 w-4 text-emerald-500" /><span>HIPAA Compliant &bull; Role-Based Access &bull; End-to-End Encrypted</span></div>
        </div>
      </div>

      {/* Right form */}
      <div className="w-full lg:w-[45%] flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center"><Shield className="h-7 w-7 text-white" /></div>
            <div><h1 className="text-2xl font-bold text-white">CareBrew+</h1><p className="text-xs text-emerald-400/80">Unified Healthcare Portal</p></div>
          </div>
          <div className="text-center mb-8"><h2 className="text-2xl font-bold text-white">Welcome Back</h2><p className="text-gray-400 mt-2">Sign in to access your portals</p></div>

          {/* Method toggle */}
          <div className="flex gap-2 p-1 bg-[#111a15] rounded-lg mb-6">
            {(['password', 'otp'] as const).map(m => (
              <button key={m} type="button" onClick={() => { setMethod(m); setOtpSent(false); setForm(f => ({ ...f, password: '', otp: '' })); }}
                className={cn('flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-all',
                  method === m ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg' : 'text-gray-400 hover:text-white')}>
                {m === 'password' ? <><Lock className="w-4 h-4" />Password</> : <><Smartphone className="w-4 h-4" />OTP</>}
              </button>
            ))}
          </div>

          {/* Email */}
          <div className="space-y-2 mb-5">
            <label className="text-sm font-medium text-gray-300">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
              <Input type="email" placeholder="you@hospital.com" className={cn('h-12 pl-12 bg-[#111a15] border-[#1a2f23] text-white placeholder:text-gray-500 focus:border-emerald-500', errors.email && 'border-red-500')}
                value={form.email} onChange={e => set('email', e.target.value)} disabled={loading || (method === 'otp' && otpSent)} />
            </div>
            {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
          </div>

          {/* Password form */}
          {method === 'password' && (
            <form onSubmit={handlePwLogin} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                  <Input type={showPw ? 'text' : 'password'} placeholder="Enter your password"
                    className={cn('h-12 pl-12 pr-12 bg-[#111a15] border-[#1a2f23] text-white placeholder:text-gray-500 focus:border-emerald-500', errors.password && 'border-red-500')}
                    value={form.password} onChange={e => set('password', e.target.value)} disabled={loading} />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                    {showPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-sm text-red-500">{errors.password}</p>}
              </div>
              <Button type="submit" className="w-full h-12 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90 text-white font-semibold shadow-lg shadow-emerald-500/25" disabled={loading}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Sign In<ArrowRight className="h-5 w-5 ml-2" /></>}
              </Button>
            </form>
          )}

          {/* OTP form */}
          {method === 'otp' && !otpSent && (
            <Button type="button" onClick={handleSendOtp} className="w-full h-12 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90 text-white font-semibold" disabled={loading || !form.email}>
              {loading ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Sending...</> : <><Mail className="mr-2 h-5 w-5" />Send OTP to Email</>}
            </Button>
          )}
          {method === 'otp' && otpSent && (
            <form onSubmit={handleOtpLogin} className="space-y-5">
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20"><p className="text-emerald-400 text-sm text-center">OTP sent to {form.email}</p></div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Enter OTP</label>
                <Input type="text" placeholder="6-digit OTP" className="h-12 bg-[#111a15] border-[#1a2f23] text-white text-center tracking-widest text-lg"
                  value={form.otp} onChange={e => set('otp', e.target.value.replace(/\D/g, '').slice(0, 6))} maxLength={6} disabled={loading} />
              </div>
              <button type="button" onClick={() => { setOtpSent(false); setForm(f => ({ ...f, otp: '' })); }} className="flex items-center gap-1 text-sm text-gray-400 hover:text-emerald-400"><ArrowLeft className="w-4 h-4" />Change email</button>
              <Button type="submit" className="w-full h-12 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90 text-white font-semibold" disabled={loading}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Verify & Sign In<ArrowRight className="h-5 w-5 ml-2" /></>}
              </Button>
            </form>
          )}

          <div className="mt-8 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0"><Shield className="h-5 w-5 text-emerald-400" /></div>
              <div><p className="text-sm font-medium text-white">Invitation Only</p><p className="text-xs text-gray-400 mt-1">Access requires an invitation from Super Admin.</p></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
