import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as settingsApi from '@/api/settings';
import { AgencyProfile, TeamMember, NotificationSettings } from '@/types/api';

// Query keys
export const settingsKeys = {
  all: ['settings'] as const,
  agencyProfile: () => [...settingsKeys.all, 'agency-profile'] as const,
  team: () => [...settingsKeys.all, 'team'] as const,
  teamMember: (id: string) => [...settingsKeys.team(), id] as const,
  notifications: () => [...settingsKeys.all, 'notifications'] as const,
  partnerships: () => [...settingsKeys.all, 'partnerships'] as const,
};

// Agency Profile Queries
export function useAgencyProfile() {
  return useQuery({
    queryKey: settingsKeys.agencyProfile(),
    queryFn: () => settingsApi.getAgencyProfile(),
  });
}

// Team Queries
export function useTeamMembers() {
  return useQuery({
    queryKey: settingsKeys.team(),
    queryFn: () => settingsApi.getTeamMembers(),
  });
}

export function useTeamMember(id: string | undefined) {
  return useQuery({
    queryKey: settingsKeys.teamMember(id!),
    queryFn: () => settingsApi.getTeamMember(id!),
    enabled: !!id,
  });
}

// Notification Settings Queries
export function useNotificationSettings() {
  return useQuery({
    queryKey: settingsKeys.notifications(),
    queryFn: () => settingsApi.getNotificationSettings(),
  });
}

// Partnerships Queries
export function usePartnerships() {
  return useQuery({
    queryKey: settingsKeys.partnerships(),
    queryFn: () => settingsApi.getPartnerships(),
  });
}

// Agency Profile Mutations
export function useUpdateAgencyProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<AgencyProfile>) => settingsApi.updateAgencyProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.agencyProfile() });
      toast.success('Agency profile updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update agency profile');
    },
  });
}

export function useUploadAgencyLogo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => settingsApi.uploadAgencyLogo(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.agencyProfile() });
      toast.success('Logo uploaded successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to upload logo');
    },
  });
}

// Team Mutations
export function useCreateTeamMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { name: string; email: string; role: string; phone?: string }) =>
      settingsApi.createTeamMember(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.team() });
      toast.success('Team member added successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to add team member');
    },
  });
}

export function useUpdateTeamMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TeamMember> }) =>
      settingsApi.updateTeamMember({ id, data }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.team() });
      queryClient.invalidateQueries({ queryKey: settingsKeys.teamMember(data.id) });
      toast.success('Team member updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update team member');
    },
  });
}

export function useDeleteTeamMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => settingsApi.deleteTeamMember(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.team() });
      toast.success('Team member removed successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to remove team member');
    },
  });
}

export function useToggleTeamMemberStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => settingsApi.toggleTeamMemberStatus(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.team() });
      queryClient.invalidateQueries({ queryKey: settingsKeys.teamMember(data.id) });
      toast.success('Team member status updated');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update status');
    },
  });
}

// Notification Settings Mutations
export function useUpdateNotificationSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<NotificationSettings>) =>
      settingsApi.updateNotificationSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.notifications() });
      toast.success('Notification settings updated');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update notification settings');
    },
  });
}

// Partnership Mutations
export function useCreatePartnership() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: any) => settingsApi.createPartnership(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.partnerships() });
      toast.success('Partnership created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create partnership');
    },
  });
}

export function useUpdatePartnership() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      settingsApi.updatePartnership({ id, data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.partnerships() });
      toast.success('Partnership updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update partnership');
    },
  });
}

export function useDeletePartnership() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => settingsApi.deletePartnership(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.partnerships() });
      toast.success('Partnership deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete partnership');
    },
  });
}
