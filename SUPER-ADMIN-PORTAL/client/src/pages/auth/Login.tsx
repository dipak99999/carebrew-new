import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Crown,
  Mail,
  Shield,
  Users,
  Building2,
  Activity,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Globe,
  Heart,
  Stethoscope,
  FileText,
  Database,
  Settings
} from 'lucide-react';

export function Login() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const { sendOtp, verifyOtp, isAuthenticated } = useAdminAuth();
  const navigate = useNavigate();

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }
    setIsLoading(true);

    try {
      const response = await sendOtp(email);
      setOtpSent(true);
      toast.success(response.message || 'OTP sent to your email');
      if (response.otp) {
        console.log('Development OTP:', response.otp);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await verifyOtp(email, otp);
      toast.success('Welcome back, Administrator!');
      // Navigation will be handled by useEffect when isAuthenticated changes
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Invalid OTP. Please try again.');
      setIsLoading(false);
    }
  };

  const stats = [
    { label: 'Active Portals', value: '6', icon: Globe },
    { label: 'Total Users', value: '50K+', icon: Users },
    { label: 'System Uptime', value: '99.9%', icon: Activity },
  ];

  const features = [
    { icon: Globe, title: 'Multi-Portal Management', desc: 'Control all healthcare portals from one dashboard' },
    { icon: Users, title: 'User Administration', desc: 'Manage users, roles, and permissions across platforms' },
    { icon: Building2, title: 'Provider Approvals', desc: 'Verify and approve hospitals, doctors, and insurers' },
    { icon: Shield, title: 'Security Controls', desc: 'Monitor security, access logs, and compliance' },
  ];

  const portals = [
    { icon: Heart, name: 'Patient Portal', color: 'text-rose-400' },
    { icon: Stethoscope, name: 'Doctor Portal', color: 'text-blue-400' },
    { icon: Building2, name: 'Hospital Portal', color: 'text-emerald-400' },
    { icon: FileText, name: 'Insurance Portal', color: 'text-purple-400' },
    { icon: Database, name: 'Hospital Admin', color: 'text-cyan-400' },
    { icon: Settings, name: 'System Config', color: 'text-teal-400' },
  ];

  return (
    <div className="flex min-h-screen">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-[55%] bg-gradient-to-br from-[#0a1a0f] via-[#0f2518] to-[#0a1a0f] p-12 flex-col justify-between relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(34, 197, 94, 0.3) 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }} />
        </div>

        {/* Floating Elements */}
        <div className="absolute top-20 right-20 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-40 left-10 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />

        <div className="relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-16">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Crown className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="text-2xl font-bold text-white">CareBrew</span>
              <span className="text-emerald-400 text-sm block -mt-1">Super Admin</span>
            </div>
          </div>

          {/* Main Heading */}
          <div className="space-y-6 mb-12">
            <h1 className="text-5xl font-bold text-white leading-tight">
              Complete Platform
              <span className="text-emerald-400 block">Control Center</span>
            </h1>
            <p className="text-gray-400 text-lg max-w-md">
              The unified administrative dashboard for managing all CareBrew healthcare portals, users, and system configurations.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 mb-12">
            {stats.map((stat, index) => (
              <div key={index} className="bg-[#122a1a]/50 backdrop-blur-sm rounded-xl p-4 border border-emerald-900/30">
                <stat.icon className="w-5 h-5 text-emerald-400 mb-2" />
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-gray-500 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Features */}
          <div className="grid grid-cols-2 gap-4">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start gap-3 p-3 rounded-lg hover:bg-emerald-900/10 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-white font-medium text-sm">{feature.title}</h3>
                  <p className="text-gray-500 text-xs">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Managed Portals Grid */}
        <div className="relative z-10">
          <p className="text-gray-500 text-sm mb-4">Managed Portals</p>
          <div className="grid grid-cols-6 gap-3">
            {portals.map((portal, index) => (
              <div key={index} className="bg-[#122a1a]/50 backdrop-blur-sm rounded-xl p-3 border border-emerald-900/30 flex flex-col items-center gap-2 hover:border-emerald-500/50 transition-colors cursor-pointer group">
                <portal.icon className={`w-5 h-5 ${portal.color} group-hover:scale-110 transition-transform`} />
                <span className="text-gray-400 text-[10px] text-center leading-tight">{portal.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-[45%] flex items-center justify-center p-8 bg-[#0a1a0f]">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">CareBrew Admin</span>
          </div>

          {/* Form Header */}
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Administrator Login</h2>
            <p className="text-gray-400">Access the super admin control panel</p>
          </div>

          {/* OTP Badge */}
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-400 text-sm font-medium">Secure OTP Login</span>
            </div>
          </div>

          {/* OTP Login Form */}
          <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#122a1a] border border-[#1e3d2a] rounded-xl py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                  placeholder="admin@carebrew.com"
                  required
                  disabled={otpSent}
                />
              </div>
            </div>

            {otpSent && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Enter OTP
                </label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full bg-[#122a1a] border border-[#1e3d2a] rounded-xl py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-center tracking-[0.5em] text-lg font-mono"
                    placeholder="• • • • • •"
                    maxLength={6}
                    required
                    autoFocus
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  OTP sent to {email}
                </p>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading || (otpSent && otp.length !== 6)}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white py-3 rounded-xl font-medium transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {otpSent ? 'Verifying...' : 'Sending OTP...'}
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  {otpSent ? 'Verify & Login' : 'Send OTP'}
                  <ArrowRight className="w-5 h-5" />
                </span>
              )}
            </Button>

            {otpSent && (
              <button
                type="button"
                onClick={() => { setOtpSent(false); setOtp(''); }}
                className="w-full text-gray-400 hover:text-white text-sm transition-colors"
              >
                Change email address
              </button>
            )}
          </form>

          {/* Resend OTP */}
          {otpSent && (
            <div className="mt-6 text-center">
              <p className="text-gray-400 text-sm">
                Didn't receive the code?{' '}
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={isLoading}
                  className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors disabled:opacity-50"
                >
                  Resend OTP
                </button>
              </p>
            </div>
          )}

          {/* Security Notice */}
          <div className="mt-8 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-emerald-400 text-sm font-medium">Secure Admin Access</p>
                <p className="text-gray-400 text-xs mt-1">
                  This portal uses OTP-based authentication for enhanced security. All login attempts are logged and monitored.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
