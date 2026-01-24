import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as travelApi from '@/api/travel';
import { TravelFilters, CreateTravelItemDto, UpdateTravelItemDto } from '@/types/api';

// Query keys
export const travelKeys = {
  all: ['travel'] as const,
  lists: () => [...travelKeys.all, 'list'] as const,
  list: (filters?: TravelFilters) => [...travelKeys.lists(), filters] as const,
  details: () => [...travelKeys.all, 'detail'] as const,
  detail: (id: string) => [...travelKeys.details(), id] as const,
  itinerary: (patientId: string) => [...travelKeys.all, 'itinerary', patientId] as const,
};

// Queries
export function useTravelItems(filters?: TravelFilters) {
  return useQuery({
    queryKey: travelKeys.list(filters),
    queryFn: () => travelApi.getTravelItems(filters),
  });
}

export function useTravelItem(id: string | undefined) {
  return useQuery({
    queryKey: travelKeys.detail(id!),
    queryFn: () => travelApi.getTravelItem(id!),
    enabled: !!id,
  });
}

export function usePatientItinerary(patientId: string | undefined) {
  return useQuery({
    queryKey: travelKeys.itinerary(patientId!),
    queryFn: () => travelApi.getPatientItinerary(patientId!),
    enabled: !!patientId,
  });
}

// Mutations
export function useCreateTravelItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTravelItemDto) => travelApi.createTravelItem(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: travelKeys.lists() });
      queryClient.invalidateQueries({ queryKey: travelKeys.itinerary(data.patientId) });
      toast.success('Travel item created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create travel item');
    },
  });
}

export function useUpdateTravelItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTravelItemDto }) =>
      travelApi.updateTravelItem({ id, data }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: travelKeys.lists() });
      queryClient.invalidateQueries({ queryKey: travelKeys.detail(data.id) });
      if (data.patientId) {
        queryClient.invalidateQueries({ queryKey: travelKeys.itinerary(data.patientId) });
      }
      toast.success('Travel item updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update travel item');
    },
  });
}

export function useDeleteTravelItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => travelApi.deleteTravelItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: travelKeys.lists() });
      toast.success('Travel item deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete travel item');
    },
  });
}

export function useConfirmTravelItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => travelApi.confirmTravelItem(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: travelKeys.lists() });
      queryClient.invalidateQueries({ queryKey: travelKeys.detail(data.id) });
      if (data.patientId) {
        queryClient.invalidateQueries({ queryKey: travelKeys.itinerary(data.patientId) });
      }
      toast.success('Travel item confirmed successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to confirm travel item');
    },
  });
}

export function useCancelTravelItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => travelApi.cancelTravelItem(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: travelKeys.lists() });
      queryClient.invalidateQueries({ queryKey: travelKeys.detail(data.id) });
      if (data.patientId) {
        queryClient.invalidateQueries({ queryKey: travelKeys.itinerary(data.patientId) });
      }
      toast.success('Travel item cancelled successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to cancel travel item');
    },
  });
}
