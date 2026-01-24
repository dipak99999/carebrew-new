import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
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
  Users,
  Stethoscope,
  Activity,
  Shield,
  Clock,
  ArrowRight,
  Smartphone,
  KeyRound,
  BedDouble,
  Syringe,
  HeartPulse,
  Pill,
} from 'lucide-react';

type LoginMethod = 'password' | 'otp';

export default function Login() {
  const navigate = useNavigate();
  const { login, sendOtp, verifyOtp, isLoading } = useAuth();

  const [loginMethod, setLoginMethod] = useState<LoginMethod>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Invalid credentials');
    }
  };

  const handleSendOtp = async () => {
    if (!email) {
      toast.error('Please enter your email');
      return;
    }
    try {
      const response = await sendOtp(email);
      setOtpSent(true);
      toast.success(response.message || 'OTP sent to your email');
      // For development, show OTP if returned
      if (response.otp) {
        toast.info(`Development OTP: ${response.otp}`);
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    }
  };

  const handleOtpLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await verifyOtp(email, otp);
      toast.success('Welcome back!');
      navigate('/');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Invalid OTP');
    }
  };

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
                Complete Hospital<br />
                <span className="text-primary">Management Solution</span>
              </h2>
              <p className="mt-4 text-gray-400 text-lg max-w-md">
                Streamline operations, enhance patient care, and optimize resources with our comprehensive HMS.
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6">
              <div className="bg-[#192A23]/80 backdrop-blur-sm rounded-xl p-4 border border-[#2a3f35]">
                <div className="flex items-center gap-2 mb-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  <span className="text-2xl font-bold text-white">500+</span>
                </div>
                <p className="text-sm text-gray-400">Hospitals</p>
              </div>
              <div className="bg-[#192A23]/80 backdrop-blur-sm rounded-xl p-4 border border-[#2a3f35]">
                <div className="flex items-center gap-2 mb-2">
                  <BedDouble className="h-5 w-5 text-emerald-400" />
                  <span className="text-2xl font-bold text-white">50K+</span>
                </div>
                <p className="text-sm text-gray-400">Beds Managed</p>
              </div>
              <div className="bg-[#192A23]/80 backdrop-blur-sm rounded-xl p-4 border border-[#2a3f35]">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="h-5 w-5 text-teal-400" />
                  <span className="text-2xl font-bold text-white">2M+</span>
                </div>
                <p className="text-sm text-gray-400">Patients Served</p>
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 bg-[#192A23]/50 rounded-lg p-3 border border-[#2a3f35]/50">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Stethoscope className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">OPD/IPD Management</p>
                  <p className="text-xs text-gray-500">Complete patient flow</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-[#192A23]/50 rounded-lg p-3 border border-[#2a3f35]/50">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                  <Syringe className="h-5 w-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Laboratory & Radiology</p>
                  <p className="text-xs text-gray-500">Diagnostic integration</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-[#192A23]/50 rounded-lg p-3 border border-[#2a3f35]/50">
                <div className="w-10 h-10 rounded-lg bg-teal-500/10 flex items-center justify-center">
                  <Pill className="h-5 w-5 text-teal-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Pharmacy & Inventory</p>
                  <p className="text-xs text-gray-500">Stock management</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-[#192A23]/50 rounded-lg p-3 border border-[#2a3f35]/50">
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                  <HeartPulse className="h-5 w-5 text-cyan-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Emergency & OT</p>
                  <p className="text-xs text-gray-500">Critical care ready</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-[#192A23]/50 rounded-lg p-3 border border-[#2a3f35]/50">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <Activity className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Billing & Reports</p>
                  <p className="text-xs text-gray-500">Financial analytics</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-[#192A23]/50 rounded-lg p-3 border border-[#2a3f35]/50">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">HIPAA Compliant</p>
                  <p className="text-xs text-gray-500">Secure & certified</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Quote */}
          <div className="bg-[#192A23]/60 backdrop-blur-sm rounded-xl p-6 border border-[#2a3f35]">
            <p className="text-gray-300 italic">
              "CareBrew+ transformed our hospital operations. We've seen a 40% improvement in efficiency and significantly better patient satisfaction scores."
            </p>
            <div className="mt-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center text-white font-bold">
                RK
              </div>
              <div>
                <p className="text-sm font-medium text-white">Dr. Rajesh Kumar</p>
                <p className="text-xs text-gray-500">Medical Director, Metro General Hospital</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-[45%] flex items-center justify-center p-8">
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

          {/* Welcome Text */}
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
            <p className="text-gray-400 mt-2">Sign in to manage your hospital operations</p>
          </div>

          {/* Login Method Toggle */}
          <div className="flex gap-2 p-1 bg-[#192A23] rounded-lg mb-6">
            <button
              type="button"
              onClick={() => {
                setLoginMethod('password');
                setOtpSent(false);
                setOtp('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-all ${
                loginMethod === 'password'
                  ? 'bg-primary text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <KeyRound className="h-4 w-4" />
              Password
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMethod('otp');
                setPassword('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-all ${
                loginMethod === 'otp'
                  ? 'bg-primary text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Smartphone className="h-4 w-4" />
              OTP Login
            </button>
          </div>

          {/* Password Login Form */}
          {loginMethod === 'password' && (
            <form onSubmit={handlePasswordLogin} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                  <Input
                    type="email"
                    placeholder="admin@hospital.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-300">Password</label>
                  <button type="button" className="text-sm text-primary hover:underline">
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10 h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary"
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

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-medium"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </>
                )}
              </Button>
            </form>
          )}

          {/* OTP Login Form */}
          {loginMethod === 'otp' && (
            <form onSubmit={handleOtpLogin} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                  <Input
                    type="email"
                    placeholder="admin@hospital.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary"
                    required
                    disabled={otpSent}
                  />
                </div>
              </div>

              {!otpSent ? (
                <Button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={isLoading}
                  className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-medium"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      Send OTP
                      <ArrowRight className="h-5 w-5 ml-2" />
                    </>
                  )}
                </Button>
              ) : (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-gray-300">Enter OTP</label>
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        className="text-sm text-primary hover:underline"
                      >
                        Resend OTP
                      </button>
                    </div>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                      <Input
                        type="text"
                        placeholder="Enter 6-digit OTP"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="pl-10 h-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary tracking-widest text-center text-lg"
                        maxLength={6}
                        required
                      />
                    </div>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      OTP expires in 10 minutes
                    </p>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading || otp.length !== 6}
                    className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-medium"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin mr-2" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        Verify & Sign In
                        <ArrowRight className="h-5 w-5 ml-2" />
                      </>
                    )}
                  </Button>

                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtp('');
                    }}
                    className="w-full text-sm text-gray-400 hover:text-white"
                  >
                    Change email address
                  </button>
                </>
              )}
            </form>
          )}

          {/* Footer */}
          <p className="text-center text-sm text-gray-500 mt-6">
            By signing in, you agree to our{' '}
            <a href="#" className="text-primary hover:underline">Terms of Service</a>
            {' '}and{' '}
            <a href="#" className="text-primary hover:underline">Privacy Policy</a>
          </p>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#2a3f35]" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-[#0F1D18] text-gray-500">New to CareBrew+?</span>
            </div>
          </div>

          {/* Register Link */}
          <Link to="/register">
            <Button
              type="button"
              variant="outline"
              className="w-full h-12 border-[#2a3f35] text-white hover:bg-[#192A23] hover:border-primary/50 transition-all"
            >
              Register Your Hospital
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>

          {/* Support Link */}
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
