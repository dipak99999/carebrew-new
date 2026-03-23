import apiClient from './client';

export interface CreateCredentialDto {
  type: 'license' | 'certification' | 'degree' | 'membership';
  title: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialNumber?: string;
  document?: File;
}

export interface UpdateCredentialDto {
  title?: string;
  issuer?: string;
  issueDate?: string;
  expiryDate?: string;
  credentialNumber?: string;
}

export interface Credential {
  id: string;
  type: 'license' | 'certification' | 'degree' | 'membership';
  title: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialNumber?: string;
  documentUrl?: string;
  verified: boolean;
  blockchainHash?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DoctorProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  title: string;
  specialization: string;
  hospital?: string;
  experience?: number;
  bio?: string;
  avatarUrl?: string;
  languages?: string[];
  specializations?: string[];
  isVerified: boolean;
  createdAt: string;
}

export interface UpdateProfileDto {
  firstName?: string;
  lastName?: string;
  phone?: string;
  title?: string;
  specialization?: string;
  hospital?: string;
  experience?: number;
  bio?: string;
  languages?: string[];
  specializations?: string[];
}

export interface DoctorStats {
  totalPatients: number;
  successRate: number;
  avgRating: number;
  reviewCount: number;
}

class CredentialsService {
  // Credential methods
  async createCredential(data: FormData): Promise<Credential> {
    const response = await apiClient.post<Credential>('/compliance/credentials', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  async findAllCredentials(): Promise<Credential[]> {
    const response = await apiClient.get<Credential[]>('/compliance/credentials');
    return response.data;
  }

  async findOneCredential(id: string): Promise<Credential> {
    const response = await apiClient.get<Credential>(`/compliance/credentials/${id}`);
    return response.data;
  }

  async updateCredential(id: string, data: UpdateCredentialDto): Promise<Credential> {
    const response = await apiClient.put<Credential>(`/compliance/credentials/${id}`, data);
    return response.data;
  }

  async deleteCredential(id: string): Promise<void> {
    await apiClient.delete(`/compliance/credentials/${id}`);
  }

  async uploadCredentialDocument(id: string, file: File): Promise<Credential> {
    const formData = new FormData();
    formData.append('document', file);
    const response = await apiClient.post<Credential>(`/compliance/credentials/${id}/document`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  async verifyCredential(id: string): Promise<Credential> {
    const response = await apiClient.post<Credential>(`/compliance/credentials/${id}/verify`);
    return response.data;
  }

  async anchorCredentialToBlockchain(id: string): Promise<Credential> {
    const response = await apiClient.post<Credential>(`/compliance/credentials/${id}/anchor`);
    return response.data;
  }

  // Doctor profile methods
  async getProfile(): Promise<DoctorProfile> {
    const response = await apiClient.get<DoctorProfile>('/doctors/me');
    return response.data;
  }

  async updateProfile(data: UpdateProfileDto): Promise<DoctorProfile> {
    const response = await apiClient.patch<DoctorProfile>('/doctors/me', data);
    return response.data;
  }

  async uploadAvatar(file: File): Promise<DoctorProfile> {
    const formData = new FormData();
    formData.append('avatar', file);
    const response = await apiClient.post<DoctorProfile>('/doctors/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  async getStats(): Promise<DoctorStats> {
    const response = await apiClient.get<DoctorStats>('/doctors/me/stats');
    return response.data;
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiClient.patch('/doctors/me/password', { currentPassword, newPassword });
  }
}

export const credentialsService = new CredentialsService();
