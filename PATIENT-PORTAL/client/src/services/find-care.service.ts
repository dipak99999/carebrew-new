import { apiClient } from '@/lib/api-client';

export interface Provider {
  id: string;
  type: 'doctor' | 'hospital';
  name: string;
  specialty: string;
  location: string;
  country: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  accreditations: string[];
  successRate: number;
  procedureCount: number;
  priceRange: {
    min: number;
    max: number;
  };
  avatar?: string;
}

export interface SearchFilters {
  query?: string;
  type?: 'doctor' | 'hospital';
  country?: string;
  specialty?: string;
  verified?: boolean;
  minRating?: number;
}

class FindCareService {
  async searchProviders(filters?: SearchFilters): Promise<Provider[]> {
    return apiClient.get('/find-care/providers', { params: filters });
  }

  async getProvider(id: string): Promise<Provider> {
    return apiClient.get(`/find-care/providers/${id}`);
  }
}

export const findCareService = new FindCareService();
