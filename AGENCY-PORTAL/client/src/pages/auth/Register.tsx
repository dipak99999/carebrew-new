import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useRegister } from '@/hooks/useAuth';
import { Loader2, UserPlus, Building2, Mail, Lock, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export default function Register() {
  const navigate = useNavigate();
  const register = useRegister();
  const [formData, setFormData] = useState({
    agencyName: '',
    agencyEmail: '',
    ownerFirstName: '',
    ownerLastName: '',
    ownerEmail: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.agencyName.trim()) {
      newErrors.agencyName = 'Agency name is required';
    }

    if (!formData.agencyEmail.trim()) {
      newErrors.agencyEmail = 'Agency email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.agencyEmail)) {
      newErrors.agencyEmail = 'Invalid email format';
    }

    if (!formData.ownerFirstName.trim()) {
      newErrors.ownerFirstName = 'First name is required';
    }

    if (!formData.ownerLastName.trim()) {
      newErrors.ownerLastName = 'Last name is required';
    }

    if (!formData.ownerEmail.trim()) {
      newErrors.ownerEmail = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.ownerEmail)) {
      newErrors.ownerEmail = 'Invalid email format';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      await register.mutateAsync({
        agencyName: formData.agencyName,
        agencyEmail: formData.agencyEmail,
        ownerFirstName: formData.ownerFirstName,
        ownerLastName: formData.ownerLastName,
        ownerEmail: formData.ownerEmail,
        password: formData.password,
      });
      navigate('/');
    } catch (error) {
      // Error is handled by the useRegister hook
      console.error('Registration error:', error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center">
              <UserPlus className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Create Agency Account</CardTitle>
          <CardDescription>
            Register your medical tourism agency to get started
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Agency Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-muted-foreground" />
                <h3 className="text-lg font-semibold">Agency Information</h3>
              </div>
              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 md:col-span-2">
                  <label htmlFor="agencyName" className="text-sm font-medium">
                    Agency Name <span className="text-destructive">*</span>
                  </label>
                  <Input
                    id="agencyName"
                    placeholder="Medical Tourism Agency Ltd."
                    value={formData.agencyName}
                    onChange={(e) => handleChange('agencyName', e.target.value)}
                    className={errors.agencyName ? 'border-destructive' : ''}
                    disabled={register.isPending}
                  />
                  {errors.agencyName && (
                    <p className="text-sm text-destructive">{errors.agencyName}</p>
                  )}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label htmlFor="agencyEmail" className="text-sm font-medium">
                    Agency Email <span className="text-destructive">*</span>
                  </label>
                  <Input
                    id="agencyEmail"
                    type="email"
                    placeholder="contact@agency.com"
                    value={formData.agencyEmail}
                    onChange={(e) => handleChange('agencyEmail', e.target.value)}
                    className={errors.agencyEmail ? 'border-destructive' : ''}
                    disabled={register.isPending}
                  />
                  {errors.agencyEmail && (
                    <p className="text-sm text-destructive">{errors.agencyEmail}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Owner Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-muted-foreground" />
                <h3 className="text-lg font-semibold">Owner Information</h3>
              </div>
              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="ownerFirstName" className="text-sm font-medium">
                    First Name <span className="text-destructive">*</span>
                  </label>
                  <Input
                    id="ownerFirstName"
                    placeholder="John"
                    value={formData.ownerFirstName}
                    onChange={(e) => handleChange('ownerFirstName', e.target.value)}
                    className={errors.ownerFirstName ? 'border-destructive' : ''}
                    disabled={register.isPending}
                  />
                  {errors.ownerFirstName && (
                    <p className="text-sm text-destructive">{errors.ownerFirstName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="ownerLastName" className="text-sm font-medium">
                    Last Name <span className="text-destructive">*</span>
                  </label>
                  <Input
                    id="ownerLastName"
                    placeholder="Doe"
                    value={formData.ownerLastName}
                    onChange={(e) => handleChange('ownerLastName', e.target.value)}
                    className={errors.ownerLastName ? 'border-destructive' : ''}
                    disabled={register.isPending}
                  />
                  {errors.ownerLastName && (
                    <p className="text-sm text-destructive">{errors.ownerLastName}</p>
                  )}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label htmlFor="ownerEmail" className="text-sm font-medium">
                    Email Address <span className="text-destructive">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="ownerEmail"
                      type="email"
                      placeholder="john.doe@example.com"
                      value={formData.ownerEmail}
                      onChange={(e) => handleChange('ownerEmail', e.target.value)}
                      className={`pl-9 ${errors.ownerEmail ? 'border-destructive' : ''}`}
                      disabled={register.isPending}
                    />
                  </div>
                  {errors.ownerEmail && (
                    <p className="text-sm text-destructive">{errors.ownerEmail}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-medium">
                    Password <span className="text-destructive">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="Minimum 8 characters"
                      value={formData.password}
                      onChange={(e) => handleChange('password', e.target.value)}
                      className={`pl-9 ${errors.password ? 'border-destructive' : ''}`}
                      disabled={register.isPending}
                    />
                  </div>
                  {errors.password && (
                    <p className="text-sm text-destructive">{errors.password}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="confirmPassword" className="text-sm font-medium">
                    Confirm Password <span className="text-destructive">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="Re-enter password"
                      value={formData.confirmPassword}
                      onChange={(e) => handleChange('confirmPassword', e.target.value)}
                      className={`pl-9 ${errors.confirmPassword ? 'border-destructive' : ''}`}
                      disabled={register.isPending}
                    />
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-sm text-destructive">{errors.confirmPassword}</p>
                  )}
                </div>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={register.isPending}
            >
              {register.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Create Account
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <span className="text-muted-foreground">Already have an account? </span>
            <Link to="/login" className="text-primary hover:underline font-medium">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
