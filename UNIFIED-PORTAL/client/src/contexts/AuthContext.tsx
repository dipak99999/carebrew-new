import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi, UnifiedUser } from '@/lib/api-clients/auth';
import { toast } from 'sonner';

export type PortalType = 'doctor' | 'hospital-admin' | 'hospital-mgmt' | 'patient';

interface AuthContextType {
  user: UnifiedUser | null;
  doctor: UnifiedUser | null;       // backward compat for Doctor Portal pages
  isAuthenticated: boolean;
  isLoading: boolean;
  availablePortals: string[];
  login: (email: string, password: string) => Promise<void>;
  sendOtp: (email: string) => Promise<any>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TK = 'unified_access_token';
const RTK = 'unified_refresh_token';
const UK = 'unified_user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UnifiedUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const t = localStorage.getItem(TK);
    const u = localStorage.getItem(UK);
    if (t && u) { try { setUser(JSON.parse(u)); } catch { clearAuth(); } }
    setIsLoading(false);
  }, []);

  const clearAuth = () => {
    localStorage.removeItem(TK);
    localStorage.removeItem(RTK);
    localStorage.removeItem(UK);
    localStorage.removeItem('active_portal');
    setUser(null);
  };

  const login = async (email: string, password: string) => {
    const res = await authApi.unifiedLogin(email, password);
    localStorage.setItem(TK, res.accessToken);
    localStorage.setItem(RTK, res.refreshToken);
    localStorage.setItem(UK, JSON.stringify(res.user));
    setUser(res.user);
    toast.success('Login successful!');
  };

  const sendOtp = async (email: string) => {
    const res = await authApi.sendOtp(email);
    toast.success('OTP sent to your email');
    return res;
  };

  const verifyOtp = async (email: string, otp: string) => {
    const res = await authApi.verifyOtp(email, otp);
    localStorage.setItem(TK, res.accessToken);
    localStorage.setItem(RTK, res.refreshToken);
    localStorage.setItem(UK, JSON.stringify(res.user));
    setUser(res.user);
    toast.success('Login successful!');
  };

  const logout = async () => {
    try { const t = localStorage.getItem(TK); if (t) await authApi.logout(t); } catch {}
    clearAuth();
    toast.success('Logged out');
  };

  const refreshProfile = async () => {
    const u = localStorage.getItem(UK);
    if (u) try { setUser(JSON.parse(u)); } catch {}
  };

  return (
    <AuthContext.Provider value={{
      user,
      doctor: user,
      isAuthenticated: !!user && !!localStorage.getItem(TK),
      isLoading,
      availablePortals: user?.availablePortals || [],
      login, sendOtp, verifyOtp, logout, refreshProfile,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
