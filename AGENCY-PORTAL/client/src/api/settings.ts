import apiClient from '@/lib/api-client';
import { AgencyProfile, TeamMember, NotificationSettings } from '@/types/api';

// Agency Profile
export const getAgencyProfile = async (): Promise<AgencyProfile> => {
  return apiClient.get('/settings/agency-profile');
};

export const updateAgencyProfile = async (
  data: Partial<AgencyProfile>
): Promise<AgencyProfile> => {
  return apiClient.patch('/settings/agency-profile', data);
};

export const uploadAgencyLogo = async (file: File): Promise<{ url: string }> => {
  const formData = new FormData();
  formData.append('logo', file);

  return apiClient.post('/settings/agency-profile/logo', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// Team Management
export const getTeamMembers = async (): Promise<TeamMember[]> => {
  return apiClient.get('/settings/team');
};

export const getTeamMember = async (id: string): Promise<TeamMember> => {
  return apiClient.get(`/settings/team/${id}`);
};

export const createTeamMember = async (data: {
  name: string;
  email: string;
  role: string;
  phone?: string;
}): Promise<TeamMember> => {
  return apiClient.post('/settings/team', data);
};

export const updateTeamMember = async ({
  id,
  data,
}: {
  id: string;
  data: Partial<TeamMember>;
}): Promise<TeamMember> => {
  return apiClient.patch(`/settings/team/${id}`, data);
};

export const deleteTeamMember = async (id: string): Promise<void> => {
  return apiClient.delete(`/settings/team/${id}`);
};

export const toggleTeamMemberStatus = async (id: string): Promise<TeamMember> => {
  return apiClient.patch(`/settings/team/${id}/toggle-status`);
};

// Notification Settings
export const getNotificationSettings = async (): Promise<NotificationSettings> => {
  return apiClient.get('/settings/notifications');
};

export const updateNotificationSettings = async (
  data: Partial<NotificationSettings>
): Promise<NotificationSettings> => {
  return apiClient.patch('/settings/notifications', data);
};

// Partnerships
export const getPartnerships = async (): Promise<any[]> => {
  return apiClient.get('/settings/partnerships');
};

export const createPartnership = async (data: any): Promise<any> => {
  return apiClient.post('/settings/partnerships', data);
};

export const updatePartnership = async ({
  id,
  data,
}: {
  id: string;
  data: any;
}): Promise<any> => {
  return apiClient.patch(`/settings/partnerships/${id}`, data);
};

export const deletePartnership = async (id: string): Promise<void> => {
  return apiClient.delete(`/settings/partnerships/${id}`);
};
