import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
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
  Smartphone,
  ArrowRight,
  Sparkles,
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
} from 'lucide-react';
import { cn } from '@/lib/utils';

type LoginMethod = 'password' | 'otp';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, sendOtp, verifyOtp } = useAuth();
  const [loading, setLoading] = useState(false);
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('password');
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    otp: '',
  });

  const from = (location.state as any)?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (loginMethod === 'password') {
        await login(formData.email, formData.password);
      } else {
        if (!formData.otp || formData.otp.length !== 6) {
          toast.error('Please enter a valid 6-digit OTP');
          setLoading(false);
          return;
        }
        await verifyOtp(formData.email, formData.otp);
      }

      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (error: any) {
      console.error('Login error:', error);
      const message = error.response?.data?.message || error.message || 'Login failed. Please check your credentials.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!formData.email) {
      toast.error('Please enter your email first');
      return;
    }
    setLoading(true);
    try {
      const response = await sendOtp(formData.email);
      setOtpSent(true);
      toast.success(response.message || 'OTP sent to your email!');

      if (response.otp) {
        console.log('Development OTP:', response.otp);
        toast.info(`Dev OTP: ${response.otp}`, { duration: 10000 });
      }
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to send OTP';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { value: '500+', label: 'Partner Hospitals' },
    { value: '50K+', label: 'Patients Served' },
    { value: '99.9%', label: 'Uptime' },
    { value: '24/7', label: 'Support' },
  ];

  const features = [
    { icon: Users, title: 'Staff Management', desc: 'Manage doctors, nurses, and administrative staff' },
    { icon: FileText, title: 'Treatment Proposals', desc: 'Handle patient treatment plans and approvals' },
    { icon: BarChart3, title: 'Real-time Analytics', desc: 'Track revenue, occupancy, and KPIs' },
    { icon: Shield, title: 'HIPAA Compliant', desc: 'Enterprise-grade security and compliance' },
    { icon: Stethoscope, title: 'Doctor Profiles', desc: 'Showcase expertise and specializations' },
    { icon: HeartPulse, title: 'Patient Journey', desc: 'End-to-end patient care coordination' },
  ];

  return (
    <div className="min-h-screen flex dark">
      {/* Left side - Enhanced Branding */}
      <div className="hidden lg:flex lg:w-[55%] bg-gradient-to-br from-[#0F1D18] via-[#1a2f26] to-[#0F1D18] relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-accent/5 rounded-full blur-3xl" />
          <div className="absolute top-40 right-40 w-48 h-48 bg-primary/5 rounded-full blur-2xl" />
        </div>

        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(76,173,124,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(76,173,124,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />

        {/* Floating icons decoration */}
        <div className="absolute top-32 right-24 p-3 bg-[#192A23]/80 backdrop-blur rounded-xl border border-[#2a3f35] animate-pulse">
          <Activity className="h-6 w-6 text-primary" />
        </div>
        <div className="absolute bottom-40 left-16 p-3 bg-[#192A23]/80 backdrop-blur rounded-xl border border-[#2a3f35] animate-pulse delay-300">
          <HeartPulse className="h-6 w-6 text-secondary" />
        </div>
        <div className="absolute top-1/2 right-12 p-3 bg-[#192A23]/80 backdrop-blur rounded-xl border border-[#2a3f35] animate-pulse delay-500">
          <Stethoscope className="h-6 w-6 text-accent" />
        </div>

        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-16 py-12">
          {/* Logo */}
          <div className="flex items-center gap-4 mb-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent shadow-lg shadow-primary/20">
              <Building2 className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">CareBrew+</h1>
              <p className="text-sm text-primary/80 font-medium">Hospital Admin Portal</p>
            </div>
          </div>

          {/* Tagline */}
          <h2 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-4">
            Empowering
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">
              Healthcare Excellence
            </span>
          </h2>

          <p className="text-lg text-gray-400 mb-8 max-w-lg">
            The complete hospital management solution. Streamline operations, enhance patient care, and drive growth with our comprehensive administrative platform.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 mb-10">
            {stats.map((stat, index) => (
              <div key={index} className="text-center p-3 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
                <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
                  {stat.value}
                </div>
                <div className="text-xs text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-2 gap-4">
            {features.map((feature, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-3 rounded-xl bg-[#192A23]/30 border border-[#2a3f35]/50 hover:bg-[#192A23]/50 hover:border-primary/30 transition-all group"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="font-medium text-white text-sm">{feature.title}</div>
                  <div className="text-xs text-gray-500">{feature.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Trust badges */}
          <div className="flex items-center gap-6 mt-8 pt-6 border-t border-[#2a3f35]">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Award className="h-5 w-5 text-primary" />
              <span>ISO 27001 Certified</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Globe className="h-5 w-5 text-primary" />
              <span>GDPR Compliant</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Shield className="h-5 w-5 text-primary" />
              <span>HIPAA Ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="w-full lg:w-[45%] flex items-center justify-center bg-[#0F1D18] p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-secondary to-accent">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">CareBrew+</h1>
              <p className="text-xs text-primary/80 font-medium">Hospital Admin Portal</p>
            </div>
          </div>

          {/* Form Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm text-primary font-medium">Admin Access</span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
            <p className="text-gray-400">
              Sign in to manage your hospital operations
            </p>
          </div>

          {/* Invitation Notice */}
          <div className="mb-6 p-4 rounded-xl bg-[#192A23]/50 border border-[#2a3f35]">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/20">
                <Mail className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm text-gray-300 font-medium">Invitation Only Access</p>
                <p className="text-xs text-gray-500 mt-1">
                  This portal is for invited hospital administrators only. Use your invitation credentials to sign in.
                </p>
              </div>
            </div>
          </div>

          {/* Login Method Toggle */}
          <div className="flex gap-2 p-1.5 bg-[#192A23] rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setLoginMethod('password');
                setOtpSent(false);
              }}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all',
                loginMethod === 'password'
                  ? 'bg-primary text-white shadow-lg shadow-primary/25'
                  : 'text-gray-400 hover:text-white'
              )}
            >
              <Lock className="h-4 w-4" />
              Password
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMethod('otp');
                setOtpSent(false);
              }}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all',
                loginMethod === 'otp'
                  ? 'bg-primary text-white shadow-lg shadow-primary/25'
                  : 'text-gray-400 hover:text-white'
              )}
            >
              <Smartphone className="h-4 w-4" />
              OTP Login
            </button>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                <Input
                  type="email"
                  placeholder="admin@hospital.com"
                  className="h-12 pl-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary/20"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            {loginMethod === 'password' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-300">Password</label>
                  <Link to="/forgot-password" className="text-sm text-primary hover:text-primary/80 transition-colors">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    className="h-12 pl-12 pr-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary/20"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            )}

            {/* OTP Field */}
            {loginMethod === 'otp' && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">One-Time Password</label>
                {!otpSent ? (
                  <Button
                    type="button"
                    onClick={handleSendOtp}
                    variant="outline"
                    className="w-full h-12 border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
                    disabled={loading || !formData.email}
                  >
                    {loading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        <Mail className="h-5 w-5 mr-2" />
                        Send OTP to Email
                      </>
                    )}
                  </Button>
                ) : (
                  <div className="relative">
                    <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <Input
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      className="h-12 pl-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary/20 text-center text-lg tracking-[0.5em]"
                      value={formData.otp}
                      onChange={(e) => setFormData({ ...formData, otp: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                      maxLength={6}
                      required
                    />
                  </div>
                )}
                {otpSent && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Didn't receive the code?</span>
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={loading}
                      className="text-sm text-primary hover:text-primary/80 transition-colors"
                    >
                      Resend OTP
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Remember Me */}
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="remember"
                className="h-4 w-4 rounded border-[#2a3f35] bg-[#192A23] text-primary focus:ring-primary/20"
              />
              <label htmlFor="remember" className="text-sm text-gray-400 cursor-pointer">
                Keep me signed in for 30 days
              </label>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full h-12 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25 transition-all"
              disabled={loading || (loginMethod === 'otp' && !otpSent)}
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  Access Dashboard
                  <ArrowRight className="h-5 w-5 ml-2" />
                </>
              )}
            </Button>
          </form>

          {/* Security Notice */}
          <div className="mt-6 p-4 rounded-xl bg-[#192A23]/30 border border-[#2a3f35]/50">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-gray-300">Secure Access</span>
            </div>
            <p className="text-xs text-gray-500">
              Your connection is encrypted and protected. We use industry-standard security protocols to safeguard your data.
            </p>
          </div>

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
