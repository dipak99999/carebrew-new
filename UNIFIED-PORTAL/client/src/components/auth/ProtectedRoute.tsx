import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, PortalType } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute({ children, requiredAccess }: { children: React.ReactNode; requiredAccess?: PortalType }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;

  if (requiredAccess && user) {
    const ok = (requiredAccess === 'doctor' && user.hasDoctorAccess) ||
      ((requiredAccess === 'hospital-admin' || requiredAccess === 'hospital-mgmt') && user.hasHospitalAccess) ||
      (requiredAccess === 'patient' && user.hasPatientAccess);
    if (!ok) return <Navigate to="/select-portal" replace />;
  }

  return <>{children}</>;
}
