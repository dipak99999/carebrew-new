import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiClient, ApiResponse } from '@/lib/api-client';
import { toast } from 'sonner';
import {
  Mail,
  Lock,
  Loader2,
  Building2,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  KeyRound,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

type Step = 'email' | 'otp' | 'newPassword' | 'success';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<Step>('email');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    otp: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email) {
      toast.error('Please enter your email');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.post<ApiResponse<{ message: string; otp?: string }>>('/auth/forgot-password', { email: formData.email });
      const data = response.data.data;
      toast.success(data.message || 'OTP sent to your email!');

      // In development, show the OTP
      if (data.otp) {
        console.log('Development OTP:', data.otp);
        toast.info(`Dev OTP: ${data.otp}`, { duration: 10000 });
      }

      setStep('otp');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to send OTP';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.otp || formData.otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }
    setStep('newPassword');
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    // Validate password strength
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
    if (!passwordRegex.test(formData.newPassword)) {
      toast.error('Password must contain uppercase, lowercase, number, and special character');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.post<ApiResponse<{ message: string }>>('/auth/reset-password', {
        email: formData.email,
        otp: formData.otp,
        newPassword: formData.newPassword,
      });
      toast.success(response.data.data.message || 'Password reset successfully!');
      setStep('success');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to reset password';
      toast.error(message);
      // If OTP is invalid, go back to OTP step
      if (message.toLowerCase().includes('otp')) {
        setStep('otp');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderEmailStep = () => (
    <form onSubmit={handleSendOtp} className="space-y-5">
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
        <p className="text-sm text-gray-500">
          We'll send a verification code to this email address
        </p>
      </div>

      <Button
        type="submit"
        className="w-full h-12 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25 transition-all"
        disabled={loading}
      >
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <>
            Send Reset Code
            <ArrowRight className="h-5 w-5 ml-2" />
          </>
        )}
      </Button>
    </form>
  );

  const renderOtpStep = () => (
    <form onSubmit={handleVerifyOtp} className="space-y-5">
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Verification Code</label>
        <div className="relative">
          <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
          <Input
            type="text"
            placeholder="Enter 6-digit code"
            className="h-12 pl-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary/20 text-center text-lg tracking-[0.5em]"
            value={formData.otp}
            onChange={(e) => setFormData({ ...formData, otp: e.target.value.replace(/\D/g, '').slice(0, 6) })}
            maxLength={6}
            required
          />
        </div>
        <p className="text-sm text-gray-500">
          Enter the 6-digit code sent to {formData.email}
        </p>
      </div>

      <Button
        type="submit"
        className="w-full h-12 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25 transition-all"
        disabled={loading || formData.otp.length !== 6}
      >
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <>
            Verify Code
            <ArrowRight className="h-5 w-5 ml-2" />
          </>
        )}
      </Button>

      <button
        type="button"
        onClick={handleSendOtp}
        className="w-full text-sm text-primary hover:text-primary/80 transition-colors"
        disabled={loading}
      >
        Didn't receive the code? Resend
      </button>
    </form>
  );

  const renderNewPasswordStep = () => (
    <form onSubmit={handleResetPassword} className="space-y-5">
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">New Password</label>
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
          <Input
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter new password"
            className="h-12 pl-12 pr-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary/20"
            value={formData.newPassword}
            onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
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

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">Confirm Password</label>
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
          <Input
            type={showConfirmPassword ? 'text' : 'password'}
            placeholder="Confirm new password"
            className="h-12 pl-12 pr-12 bg-[#192A23] border-[#2a3f35] text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary/20"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            required
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
          >
            {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Password requirements */}
      <div className="p-4 bg-[#192A23] rounded-lg border border-[#2a3f35]">
        <p className="text-sm text-gray-400 mb-2">Password must contain:</p>
        <ul className="space-y-1 text-sm">
          <li className={`flex items-center gap-2 ${formData.newPassword.length >= 8 ? 'text-green-400' : 'text-gray-500'}`}>
            <CheckCircle2 className="h-4 w-4" /> At least 8 characters
          </li>
          <li className={`flex items-center gap-2 ${/[A-Z]/.test(formData.newPassword) ? 'text-green-400' : 'text-gray-500'}`}>
            <CheckCircle2 className="h-4 w-4" /> One uppercase letter
          </li>
          <li className={`flex items-center gap-2 ${/[a-z]/.test(formData.newPassword) ? 'text-green-400' : 'text-gray-500'}`}>
            <CheckCircle2 className="h-4 w-4" /> One lowercase letter
          </li>
          <li className={`flex items-center gap-2 ${/\d/.test(formData.newPassword) ? 'text-green-400' : 'text-gray-500'}`}>
            <CheckCircle2 className="h-4 w-4" /> One number
          </li>
          <li className={`flex items-center gap-2 ${/[@$!%*?&]/.test(formData.newPassword) ? 'text-green-400' : 'text-gray-500'}`}>
            <CheckCircle2 className="h-4 w-4" /> One special character (@$!%*?&)
          </li>
        </ul>
      </div>

      <Button
        type="submit"
        className="w-full h-12 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25 transition-all"
        disabled={loading}
      >
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <>
            Reset Password
            <ArrowRight className="h-5 w-5 ml-2" />
          </>
        )}
      </Button>
    </form>
  );

  const renderSuccessStep = () => (
    <div className="text-center space-y-6">
      <div className="flex justify-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-500/20 border border-green-500/30">
          <CheckCircle2 className="h-10 w-10 text-green-500" />
        </div>
      </div>
      <div>
        <h3 className="text-xl font-semibold text-white mb-2">Password Reset Successful!</h3>
        <p className="text-gray-400">
          Your password has been reset successfully. You can now sign in with your new password.
        </p>
      </div>
      <Button
        onClick={() => navigate('/login')}
        className="w-full h-12 bg-gradient-to-r from-primary via-secondary to-accent hover:opacity-90 text-white font-semibold shadow-lg shadow-primary/25 transition-all"
      >
        Sign In
        <ArrowRight className="h-5 w-5 ml-2" />
      </Button>
    </div>
  );

  const getStepTitle = () => {
    switch (step) {
      case 'email':
        return 'Forgot your password?';
      case 'otp':
        return 'Enter verification code';
      case 'newPassword':
        return 'Create new password';
      case 'success':
        return 'All done!';
    }
  };

  const getStepDescription = () => {
    switch (step) {
      case 'email':
        return "No worries! Enter your email and we'll send you a reset code.";
      case 'otp':
        return 'We sent a verification code to your email address.';
      case 'newPassword':
        return 'Choose a strong password for your account.';
      case 'success':
        return 'Your password has been reset successfully.';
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
              <Building2 className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">CareBrew+</h1>
              <p className="text-sm text-primary/80 font-medium">Hospital Admin Portal</p>
            </div>
          </div>

          {/* Info */}
          <h2 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-6">
            Reset Your
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">
              Password
            </span>
          </h2>

          <p className="text-lg text-gray-400 mb-10 max-w-md">
            Don't worry, it happens to the best of us. We'll help you get back into your account safely.
          </p>

          {/* Steps indicator */}
          <div className="space-y-4">
            {[
              { step: 'email', label: 'Enter your email address' },
              { step: 'otp', label: 'Verify with OTP code' },
              { step: 'newPassword', label: 'Create new password' },
            ].map((item, index) => {
              const isActive = step === item.step;
              const isCompleted =
                (item.step === 'email' && ['otp', 'newPassword', 'success'].includes(step)) ||
                (item.step === 'otp' && ['newPassword', 'success'].includes(step)) ||
                (item.step === 'newPassword' && step === 'success');

              return (
                <div key={index} className="flex items-center gap-3">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-all ${
                    isCompleted ? 'bg-green-500 text-white' :
                    isActive ? 'bg-primary text-white' :
                    'bg-[#2a3f35] text-gray-400'
                  }`}>
                    {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
                  </div>
                  <span className={`transition-colors ${isActive || isCompleted ? 'text-white' : 'text-gray-500'}`}>
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-[#0F1D18] p-6 lg:p-12">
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

          {/* Back button */}
          {step !== 'success' && (
            <button
              onClick={() => {
                if (step === 'email') {
                  navigate('/login');
                } else if (step === 'otp') {
                  setStep('email');
                } else if (step === 'newPassword') {
                  setStep('otp');
                }
              }}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          )}

          {/* Form Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm text-primary font-medium">Password Reset</span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">{getStepTitle()}</h2>
            <p className="text-gray-400">{getStepDescription()}</p>
          </div>

          {/* Form Content */}
          {step === 'email' && renderEmailStep()}
          {step === 'otp' && renderOtpStep()}
          {step === 'newPassword' && renderNewPasswordStep()}
          {step === 'success' && renderSuccessStep()}

          {/* Back to Login */}
          {step !== 'success' && (
            <p className="text-center text-sm text-gray-500 mt-8">
              Remember your password?{' '}
              <Link to="/login" className="text-primary hover:underline">
                Sign in
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
