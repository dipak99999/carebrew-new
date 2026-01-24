import apiClient from '@/lib/api-client';
import {
  TravelItem,
  TravelFilters,
  CreateTravelItemDto,
  UpdateTravelItemDto,
  PaginatedResponse,
} from '@/types/api';

export const getTravelItems = async (
  params?: TravelFilters
): Promise<PaginatedResponse<TravelItem>> => {
  return apiClient.get('/travel', { params });
};

export const getTravelItem = async (id: string): Promise<TravelItem> => {
  return apiClient.get(`/travel/${id}`);
};

export const createTravelItem = async (data: CreateTravelItemDto): Promise<TravelItem> => {
  return apiClient.post('/travel', data);
};

export const updateTravelItem = async ({
  id,
  data,
}: {
  id: string;
  data: UpdateTravelItemDto;
}): Promise<TravelItem> => {
  return apiClient.patch(`/travel/${id}`, data);
};

export const deleteTravelItem = async (id: string): Promise<void> => {
  return apiClient.delete(`/travel/${id}`);
};

export const getPatientItinerary = async (patientId: string): Promise<TravelItem[]> => {
  return apiClient.get(`/travel/patient/${patientId}/itinerary`);
};

export const confirmTravelItem = async (id: string): Promise<TravelItem> => {
  return apiClient.post(`/travel/${id}/confirm`);
};

export const cancelTravelItem = async (id: string): Promise<TravelItem> => {
  return apiClient.post(`/travel/${id}/cancel`);
};
