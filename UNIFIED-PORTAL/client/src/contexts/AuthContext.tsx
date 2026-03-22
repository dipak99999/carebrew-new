import { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';
import { authApi, UnifiedUser } from '@/lib/api-clients/auth';
import { toast } from 'sonner';

export type PortalType = 'doctor' | 'hospital-admin' | 'hospital-mgmt' | 'patient';

interface AuthContextType {
  user: UnifiedUser | null;
  doctor: UnifiedUser | null;       // backward compat for Doctor Portal pages
  isAuthenticated: boolean;
  isLoading: boolean;
  accessToken: string | null;
  availablePortals: string[];
  login: (email: string, password: string) => Promise<void>;
  sendOtp: (email: string) => Promise<any>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Only tokens in sessionStorage (survives page refresh, clears on tab close)
const TK = 'unified_access_token';
const RTK = 'unified_refresh_token';
const UK = 'unified_user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UnifiedUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const refreshTokenRef = useRef<string | null>(null);

  // On mount: if token exists in sessionStorage, re-fetch user from API
  useEffect(() => {
    const init = async () => {
      const savedToken = sessionStorage.getItem(TK);
      const savedRefresh = sessionStorage.getItem(RTK);
      const savedUser = sessionStorage.getItem(UK);

      if (savedToken) {
        setAccessToken(savedToken);
        refreshTokenRef.current = savedRefresh;
        try {
          // Re-login using refresh token to get fresh user data
          if (savedRefresh) {
            const res = await authApi.refresh(savedRefresh);
            setAccessToken(res.accessToken);
            sessionStorage.setItem(TK, res.accessToken);
            if (res.refreshToken) {
              sessionStorage.setItem(RTK, res.refreshToken);
              refreshTokenRef.current = res.refreshToken;
            }
            setUser(res.user);
            sessionStorage.setItem(UK, JSON.stringify(res.user));
          }
        } catch (error: any) {
          console.error('Auth refresh error:', error);
          // Only clear auth on 401/403 errors, not network errors
          if (error?.response?.status === 401 || error?.response?.status === 403) {
            clearAuth();
          } else if (savedUser) {
            // For network errors, use stored user as fallback
            try {
              setUser(JSON.parse(savedUser));
            } catch {
              clearAuth();
            }
          }
        }
      }
      setIsLoading(false);
    };
    init();
  }, []);

  const clearAuth = () => {
    sessionStorage.removeItem(TK);
    sessionStorage.removeItem(RTK);
    sessionStorage.removeItem(UK);
    sessionStorage.removeItem('active_portal');
    setUser(null);
    setAccessToken(null);
    refreshTokenRef.current = null;
  };

  const saveTokens = (at: string, rt: string) => {
    sessionStorage.setItem(TK, at);
    sessionStorage.setItem(RTK, rt);
    setAccessToken(at);
    refreshTokenRef.current = rt;
  };

  const login = async (email: string, password: string) => {
    const res = await authApi.unifiedLogin(email, password);
    saveTokens(res.accessToken, res.refreshToken);
    setUser(res.user);
    sessionStorage.setItem(UK, JSON.stringify(res.user));
    toast.success('Login successful!');
  };

  const sendOtp = async (email: string) => {
    const res = await authApi.sendOtp(email);
    toast.success('OTP sent to your email');
    return res;
  };

  const verifyOtp = async (email: string, otp: string) => {
    const res = await authApi.verifyOtp(email, otp);
    saveTokens(res.accessToken, res.refreshToken);
    setUser(res.user);
    sessionStorage.setItem(UK, JSON.stringify(res.user));
    toast.success('Login successful!');
  };

  const logout = async () => {
    try {
      const t = sessionStorage.getItem(TK);
      if (t) await authApi.logout(t);
    } catch {}
    clearAuth();
    toast.success('Logged out');
  };

  const refreshProfile = async () => {
    const rt = sessionStorage.getItem(RTK);
    if (rt) {
      try {
        const res = await authApi.refresh(rt);
        saveTokens(res.accessToken, res.refreshToken || rt);
        setUser(res.user);
      } catch {}
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      doctor: user,
      isAuthenticated: !!user && !!accessToken,
      isLoading,
      accessToken,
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
