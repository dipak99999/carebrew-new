import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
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
  Sparkles,
  Plane,
  Users,
  Globe,
  Building2,
  Shield,
  Smartphone,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type LoginMethod = 'password' | 'otp';

export default function Login() {
  const navigate = useNavigate();
  const { login, sendOtp, loginWithOtp, isLoading, isAuthenticated } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('password');
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    otp: '',
  });
  const [errors, setErrors] = useState<{ email?: string; password?: string; otp?: string }>({});

  // Navigate to dashboard when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateEmail = () => {
    if (!formData.email.trim()) {
      setErrors((prev) => ({ ...prev, email: 'Email is required' }));
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setErrors((prev) => ({ ...prev, email: 'Invalid email format' }));
      return false;
    }
    return true;
  };

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendOtp = async () => {
    if (!validateEmail()) return;

    setSendingOtp(true);
    try {
      await sendOtp(formData.email);
      setOtpSent(true);
    } catch (error) {
      console.error('Send OTP error:', error);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loginMethod === 'password') {
      if (!validateForm()) return;

      try {
        await login({
          email: formData.email,
          password: formData.password,
        });
        // Navigation will happen via useEffect when isAuthenticated becomes true
      } catch (error) {
        console.error('Login error:', error);
      }
    } else {
      // OTP login
      if (!formData.email || !formData.otp) {
        setErrors({
          email: !formData.email ? 'Email is required' : undefined,
          otp: !formData.otp ? 'OTP is required' : undefined,
        });
        return;
      }

      try {
        await loginWithOtp(formData.email, formData.otp);
        // Navigation will happen via useEffect when isAuthenticated becomes true
      } catch (error) {
        console.error('OTP verification error:', error);
      }
    }
  };

  const switchToOtp = () => {
    setLoginMethod('otp');
    setErrors({});
    setOtpSent(false);
    setFormData({ ...formData, password: '', otp: '' });
  };

  const switchToPassword = () => {
    setLoginMethod('password');
    setErrors({});
    setOtpSent(false);
    setFormData({ ...formData, password: '', otp: '' });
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
              <Plane className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">CareBrew+</h1>
              <p className="text-sm text-primary/80 font-medium">Agency Portal</p>
            </div>
          </div>

          {/* Tagline */}
          <h2 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-6">
            Medical Tourism
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">
              Made Simple
            </span>
          </h2>

          <p className="text-lg text-gray-400 mb-10 max-w-md">
            Connect patients with world-class healthcare providers. Manage bookings, travel, and treatments effortlessly.
          </p>

          {/* Features */}
          <div className="space-y-4">
            {[
              { icon: Users, text: 'Manage patient journeys end-to-end' },
              { icon: Building2, text: 'Partner with verified hospitals worldwide' },
              { icon: Globe, text: 'Coordinate travel and accommodations' },
              { icon: CheckCircle2, text: 'Track commissions and revenue' },
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3 text-gray-300">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20">
                  <feature.icon className="h-4 w-4 text-primary" />
                </div>
                <span>{feature.text}</span>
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
              <Plane className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">CareBrew+</h1>
              <p className="text-xs text-primary/80 font-medium">Agency Portal</p>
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
              Enter your credentials to access your agency portal
            </p>
          </div>

          {/* Login Method Tabs */}
          <div className="flex gap-2 p-1 bg-[#192A23] rounded-lg mb-6">
            <button
              type="button"
              onClick={switchToPassword}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-all",
                loginMethod === 'password'
                  ? 'bg-gradient-to-r from-primary via-secondary to-accent text-white shadow-lg'
                  : 'text-gray-400 hover:text-white'
              )}
            >
              <Lock className="w-4 h-4" />
              Password
            </button>
            <button
              type="button"
              onClick={switchToOtp}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium transition-all",
                loginMethod === 'otp'
                  ? 'bg-gradient-to-r from-primary via-secondary to-accent text-white shadow-lg'
                  : 'text-gray-400 hover:text-white'
              )}
            >
              <Smartphone className="w-4 h-4" />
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
                  placeholder="you@agency.com"
                  className={cn(
                    "h-12 pl-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary/20",
                    errors.email && "border-red-500"
                  )}
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  disabled={isLoading || sendingOtp}
                />
              </div>
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email}</p>
              )}
            </div>

            {loginMethod === 'password' ? (
              <>
                {/* Password Field */}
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
                      className={cn(
                        "h-12 pl-12 pr-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary/20",
                        errors.password && "border-red-500"
                      )}
                      value={formData.password}
                      onChange={(e) => handleChange('password', e.target.value)}
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-sm text-red-500">{errors.password}</p>
                  )}
                </div>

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
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="h-5 w-5 ml-2" />
                    </>
                  )}
                </Button>
              </>
            ) : (
              <>
                {/* OTP Login Flow */}
                {!otpSent ? (
                  <Button
                    type="button"
                    onClick={handleSendOtp}
                    className="w-full h-12 bg-[#192A23] border border-[#2a3f35] text-primary hover:bg-primary/10 hover:text-primary"
                    disabled={sendingOtp || !formData.email}
                  >
                    {sendingOtp ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Sending OTP...
                      </>
                    ) : (
                      <>
                        <Mail className="mr-2 h-5 w-5" />
                        Send OTP to Email
                      </>
                    )}
                  </Button>
                ) : (
                  <>
                    <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                      <p className="text-primary text-sm text-center">
                        OTP sent to {formData.email}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-300">Enter OTP</label>
                      <div className="relative">
                        <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                        <Input
                          type="text"
                          placeholder="Enter 6-digit OTP"
                          className={cn(
                            "h-12 pl-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary/20 text-center tracking-widest text-lg",
                            errors.otp && "border-red-500"
                          )}
                          value={formData.otp}
                          onChange={(e) => handleChange('otp', e.target.value)}
                          maxLength={6}
                          disabled={isLoading}
                        />
                      </div>
                      {errors.otp && (
                        <p className="text-sm text-red-500">{errors.otp}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setOtpSent(false)}
                      className="flex items-center gap-1 text-sm text-gray-400 hover:text-primary transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Change email or resend OTP
                    </button>

                    {/* Submit OTP Button */}
                    <Button
                      type="submit"
                      className="w-full h-12 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25 transition-all"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <>
                          Verify & Sign In
                          <ArrowRight className="h-5 w-5 ml-2" />
                        </>
                      )}
                    </Button>
                  </>
                )}
              </>
            )}
          </form>

          {/* Invitation Only Notice */}
          <div className="mt-8 p-4 rounded-xl bg-primary/5 border border-primary/20">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Invitation Only Registration</p>
                <p className="text-xs text-gray-400 mt-1">
                  Agency registration requires an invitation from the Super Admin. If you've received an invitation email, please use the link provided.
                </p>
              </div>
            </div>
          </div>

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
