import { apiClient } from '@/lib/api-client';

export interface Provider {
  id: string;
  type: 'doctor' | 'hospital' | 'agency';
  affiliationType: 'independent' | 'hospital_affiliated';
  name: string;
  description?: string;
  specialty: string;
  specialties?: string[];
  address: string;
  city: string;
  state?: string;
  country: string;
  postalCode?: string;
  email?: string;
  phone?: string;
  website?: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  accreditations?: string[];
  certifications?: any[];
  successRate?: number;
  procedureCount?: number;
  patientCount?: number;
  yearsOfExperience?: number;
  priceRangeMin?: number;
  priceRangeMax?: number;
  currency?: string;
  languagesSpoken?: string[];
  avatar?: string;
  photos?: string[];
  acceptingNewPatients?: boolean;
  hospitalId?: string;
  hospitalName?: string;
  education?: string;
  status?: string;
}

export interface SearchFilters {
  query?: string;
  type?: 'doctor' | 'hospital' | 'agency';
  affiliationType?: 'independent' | 'hospital_affiliated';
  country?: string;
  city?: string;
  address?: string;
  specialty?: string;
  procedure?: string;
  verified?: boolean;
  minRating?: number;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface SearchResponse {
  data: Provider[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface FilterOptions {
  countries: string[];
  cities: string[];
  specialties: string[];
  affiliationTypes: string[];
}

class FindCareService {
  async searchProviders(filters?: SearchFilters): Promise<SearchResponse> {
    return apiClient.get('/find-care/providers', { params: filters });
  }

  async getProvider(id: string): Promise<Provider> {
    return apiClient.get(`/find-care/providers/${id}`);
  }

  async compareProviders(ids: string[]): Promise<Provider[]> {
    return apiClient.get('/find-care/providers/compare', {
      params: { ids: ids.join(',') },
    });
  }

  async searchByProcedure(
    procedure: string,
    country?: string,
  ): Promise<Provider[]> {
    return apiClient.get('/find-care/providers/search-by-procedure', {
      params: { procedure, country },
    });
  }

  async getFilterOptions(): Promise<FilterOptions> {
    return apiClient.get('/find-care/filters');
  }

  async getPopularSearches(): Promise<string[]> {
    return apiClient.get('/find-care/popular-searches');
  }

  async getRecommendations(type?: 'doctor' | 'hospital'): Promise<{ data: Provider[]; total: number }> {
    return apiClient.get('/find-care/recommendations', { params: type ? { type } : {} });
  }

  async requestTreatment(data: {
    providerId: string;
    procedure: string;
    medicalSummary: string;
    preferredDate?: string;
    attachedRecordIds?: string[];
    paymentMethod?: string;
  }): Promise<any> {
    return apiClient.post('/treatments/request', data);
  }
}

export const findCareService = new FindCareService();
