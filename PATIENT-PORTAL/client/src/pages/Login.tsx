import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import {
  Mail,
  Lock,
  Loader2,
  Shield,
  Eye,
  EyeOff,
  Smartphone,
  ArrowRight,
  CheckCircle2,
  Sparkles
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

  // Get the redirect path from location state or default to home
  const from = (location.state as any)?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (loginMethod === 'password') {
        await login(formData.email, formData.password);
      } else {
        // OTP login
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
      const message = error.response?.data?.message || 'Login failed. Please check your credentials.';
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

      // In development, show the OTP in console for testing
      if (response.otp) {
        console.log('Development OTP:', response.otp);
        toast.info(`Dev OTP: ${response.otp}`, { duration: 10000 });
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to send OTP';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex dark">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#0F1D18] via-[#1a2f26] to-[#0F1D18] relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-accent/5 rounded-full blur-3xl" />
        </div>

        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(76,173,124,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(76,173,124,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />

        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-20">
          {/* Logo */}
          <div className="flex items-center gap-4 mb-12">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent shadow-lg shadow-primary/20">
              <Shield className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">CareBrew+</h1>
              <p className="text-sm text-primary/80 font-medium">Patient Portal</p>
            </div>
          </div>

          {/* Tagline */}
          <h2 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-6">
            Your Health Journey,
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">
              Simplified
            </span>
          </h2>

          <p className="text-lg text-gray-400 mb-10 max-w-md">
            Access your medical records, connect with healthcare providers, and manage your wellness all in one secure place.
          </p>

          {/* Features */}
          <div className="space-y-4">
            {[
              'Secure Health Wallet with blockchain verification',
              'Find and compare verified healthcare providers',
              'Track treatments and medication reminders',
              'Seamless video consultations'
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3 text-gray-300">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                </div>
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-[#0F1D18] p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-secondary to-accent">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">CareBrew+</h1>
              <p className="text-xs text-primary/80 font-medium">Patient Portal</p>
            </div>
          </div>

          {/* Form Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm text-primary font-medium">Welcome Back</span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Sign in to your account</h2>
            <p className="text-gray-400">
              Enter your credentials to access your health portal
            </p>
          </div>

          {/* Login Method Toggle */}
          <div className="flex gap-2 p-1.5 bg-[#192A23] rounded-xl mb-8">
            <button
              type="button"
              onClick={() => setLoginMethod('password')}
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
              onClick={() => setLoginMethod('otp')}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all',
                loginMethod === 'otp'
                  ? 'bg-primary text-white shadow-lg shadow-primary/25'
                  : 'text-gray-400 hover:text-white'
              )}
            >
              <Smartphone className="h-4 w-4" />
              OTP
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
                  placeholder="patient@example.com"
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
                    placeholder="••••••••"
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
                    disabled={loading}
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
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="text-sm text-primary hover:text-primary/80 transition-colors"
                  >
                    Resend OTP
                  </button>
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
                  Sign In
                  <ArrowRight className="h-5 w-5 ml-2" />
                </>
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#2a3f35]" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-[#0F1D18] text-gray-500">New to CareBrew+?</span>
            </div>
          </div>

          {/* Sign Up Link */}
          <Link to="/register">
            <Button
              type="button"
              variant="outline"
              className="w-full h-12 border-[#2a3f35] text-white hover:bg-[#192A23] hover:border-primary/50 transition-all"
            >
              Create an Account
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>

          {/* Footer */}
          <p className="text-center text-sm text-gray-500 mt-8">
            By signing in, you agree to our{' '}
            <a href="#" className="text-primary hover:underline">Terms of Service</a>
            {' '}and{' '}
            <a href="#" className="text-primary hover:underline">Privacy Policy</a>
          </p>
        </div>
      </div>
    </div>
  );
}
