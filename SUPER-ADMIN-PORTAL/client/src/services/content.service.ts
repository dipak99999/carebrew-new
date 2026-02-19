import apiClient from '@/lib/api-client';

export interface Specialty {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Accreditation {
  id: string;
  name: string;
  code: string;
  description: string;
  logoUrl: string;
  issuingOrganization: string;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export const contentService = {
  // Specialties
  async getSpecialties(): Promise<Specialty[]> {
    const response = await apiClient.get('/content/specialties');
    return response.data;
  },

  async getActiveSpecialties(): Promise<Specialty[]> {
    const response = await apiClient.get('/content/specialties/active');
    return response.data;
  },

  async createSpecialty(data: Partial<Specialty>): Promise<Specialty> {
    const response = await apiClient.post('/content/specialties', data);
    return response.data;
  },

  async updateSpecialty(id: string, data: Partial<Specialty>): Promise<Specialty> {
    const response = await apiClient.put(`/content/specialties/${id}`, data);
    return response.data;
  },

  async deleteSpecialty(id: string): Promise<void> {
    await apiClient.delete(`/content/specialties/${id}`);
  },

  // Accreditations
  async getAccreditations(): Promise<Accreditation[]> {
    const response = await apiClient.get('/content/accreditations');
    return response.data;
  },

  async getActiveAccreditations(): Promise<Accreditation[]> {
    const response = await apiClient.get('/content/accreditations/active');
    return response.data;
  },

  async createAccreditation(data: Partial<Accreditation>): Promise<Accreditation> {
    const response = await apiClient.post('/content/accreditations', data);
    return response.data;
  },

  async updateAccreditation(id: string, data: Partial<Accreditation>): Promise<Accreditation> {
    const response = await apiClient.put(`/content/accreditations/${id}`, data);
    return response.data;
  },

  async deleteAccreditation(id: string): Promise<void> {
    await apiClient.delete(`/content/accreditations/${id}`);
  },
};
