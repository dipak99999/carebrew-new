import apiClient, { tokenStorage } from './client';

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;

  // Invitation token
  inviteToken?: string;

  // Hospital-specific
  hospitalName?: string;

  // Address fields (shared across portals)
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;

  // Credentials
  medicalLicenseNumber?: string;
  specialization?: string;
  licenseNumber?: string;
  licenseExpiryDate?: string;
  medicalCouncilRegistration?: string;
  npiNumber?: string;
  deaNumber?: string;

  // Specialization
  primarySpecialization?: string;
  subSpecialization?: string;
  yearsOfExperience?: number;

  // Education
  highestDegree?: string;
  university?: string;
  graduationYear?: string;
  additionalCertifications?: string;

  // Practice
  currentHospital?: string;
  consultationFee?: string;
  availableForTeleconsultation?: boolean;
  languagesSpoken?: string;
  consultationHours?: string;
  professionalBio?: string;
}

export interface CheckEmailResponse {
  exists: boolean;
  message?: string;
  hasPatientAccess?: boolean;
  hasDoctorAccess?: boolean;
  hasHospitalAccess?: boolean;
  user?: {
    firstName: string;
    lastName: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    pincode?: string;
  };
}

export interface AddDoctorAccessDto {
  email: string;
  otp: string;
  medicalLicenseNumber: string;
  licenseExpiryDate?: string;
  medicalCouncilRegistration?: string;
  npiNumber?: string;
  deaNumber?: string;
  primarySpecialization?: string;
  subSpecialization?: string;
  yearsOfExperience?: number;
  highestDegree?: string;
  university?: string;
  graduationYear?: string;
  additionalCertifications?: string;
  currentHospital?: string;
  consultationFee?: string;
  availableForTeleconsultation?: boolean;
  languagesSpoken?: string;
  consultationHours?: string;
  professionalBio?: string;
}

export interface LoginOtpDto {
  email: string;
  otp: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role?: string;
    [key: string]: any;
  };
  doctor?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  };
  message?: string;
}

// Server wraps all responses in this structure
interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

export interface Setup2FAResponse {
  secret: string;
  qrCode: string;
}

class AuthService {
  /**
   * Check if email exists and get portal access info
   */
  async checkEmail(email: string): Promise<CheckEmailResponse> {
    const response = await apiClient.post<ApiResponse<CheckEmailResponse>>('/auth/check-email', { email });
    return (response.data as any).data || response.data;
  }

  /**
   * Send OTP for adding doctor access to existing user
   */
  async sendAddAccessOtp(email: string): Promise<{ message: string; otp?: string }> {
    const response = await apiClient.post<ApiResponse<{ message: string; otp?: string }>>('/auth/send-add-access-otp', { email });
    return (response.data as any).data || response.data;
  }

  /**
   * Add doctor access to existing user after OTP verification
   */
  async addDoctorAccess(data: AddDoctorAccessDto): Promise<AuthResponse> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/add-doctor-access', data);
    const authData = (response.data as any).data || response.data;
    this.saveTokens(authData);
    return authData;
  }

  /**
   * Validate an invitation token
   */
  async validateInviteToken(token: string): Promise<{ firstName: string; lastName: string; email: string; hospitalName?: string; type: string }> {
    const response = await apiClient.get(`/auth/invite/validate/${token}`);
    return (response.data as any).data || response.data;
  }

  /**
   * Register a new doctor
   */
  async register(data: RegisterDto): Promise<AuthResponse> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/register', data);
    const authData = (response.data as any).data || response.data;
    this.saveTokens(authData);
    return authData;
  }

  /**
   * Login with email and password
   */
  async login(data: LoginDto): Promise<AuthResponse> {
    console.log('=== authService.login() ===');
    console.log('Sending login request to /auth/login with:', { email: data.email, password: '***' });

    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', data);
    console.log('Raw response from server:', response);
    console.log('response.data:', response.data);

    // Server wraps response in { success, data, timestamp } structure
    const authData = (response.data as any).data || response.data;
    console.log('Unwrapped authData:', authData);
    console.log('authData.accessToken exists:', !!authData.accessToken);
    console.log('authData.refreshToken exists:', !!authData.refreshToken);
    console.log('authData.user:', authData.user);

    this.saveTokens(authData);
    console.log('Tokens saved to storage');

    return authData;
  }

  /**
   * Request OTP for login
   */
  async requestOtp(email: string): Promise<{ message: string }> {
    const response = await apiClient.post('/auth/otp/request', { email });
    return response.data;
  }

  /**
   * Send OTP (alias for requestOtp with enhanced response)
   */
  async sendOtp(email: string): Promise<{ message: string; otp?: string }> {
    const response = await apiClient.post<ApiResponse<{ message: string; otp?: string }>>('/auth/send-otp', { email });
    // Server wraps response in { success, data, timestamp } structure
    return (response.data as any).data || response.data;
  }

  /**
   * Login with OTP
   */
  async loginWithOtp(data: LoginOtpDto): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login/otp', data);
    this.saveTokens(response.data);
    return response.data;
  }

  /**
   * Verify OTP and login
   */
  async verifyOtp(email: string, otp: string): Promise<AuthResponse> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/verify-otp', { email, otp });
    // Server wraps response in { success, data, timestamp } structure
    const authData = (response.data as any).data || response.data;
    this.saveTokens(authData);
    return authData;
  }

  /**
   * Setup 2FA
   */
  async setup2FA(): Promise<Setup2FAResponse> {
    const response = await apiClient.post<Setup2FAResponse>('/auth/2fa/setup');
    return response.data;
  }

  /**
   * Verify 2FA token
   */
  async verify2FA(token: string): Promise<{ verified: boolean }> {
    const response = await apiClient.post('/auth/2fa/verify', { token });
    return response.data;
  }

  /**
   * Refresh access token
   */
  async refresh(): Promise<AuthResponse> {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/refresh', {
      refreshToken,
    });
    // Server wraps response in { success, data, timestamp } structure
    const authData = (response.data as any).data || response.data;
    this.saveTokens(authData);
    return authData;
  }

  /**
   * Logout
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      this.clearTokens();
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(email: string): Promise<{ message: string }> {
    const response = await apiClient.post('/auth/password/reset', { email });
    return response.data;
  }

  /**
   * Send forgot password OTP
   */
  async forgotPassword(email: string): Promise<{ message: string; otp?: string }> {
    const response = await apiClient.post<ApiResponse<{ message: string; otp?: string }>>('/auth/forgot-password', { email });
    return (response.data as any).data || response.data;
  }

  /**
   * Reset password with OTP
   */
  async resetPassword(email: string, otp: string, newPassword: string): Promise<{ message: string }> {
    const response = await apiClient.post<ApiResponse<{ message: string }>>('/auth/reset-password', { email, otp, newPassword });
    return (response.data as any).data || response.data;
  }

  /**
   * Get current user profile
   */
  async getProfile(): Promise<any> {
    const response = await apiClient.get('/auth/me');
    // Server wraps response in { success, data, timestamp } structure
    return (response.data as any).data || response.data;
  }

  /**
   * Save authentication tokens
   */
  private saveTokens(authData: AuthResponse): void {
    tokenStorage.setToken(authData.accessToken);
    tokenStorage.setRefreshToken(authData.refreshToken);
  }

  /**
   * Clear authentication tokens
   */
  private clearTokens(): void {
    tokenStorage.clearTokens();
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!tokenStorage.getToken();
  }
}

export const authService = new AuthService();
