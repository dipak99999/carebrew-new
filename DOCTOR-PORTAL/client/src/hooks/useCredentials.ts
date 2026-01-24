import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { credentialsService } from '@/lib/api/credentials.service';
import type { UpdateCredentialDto, UpdateProfileDto } from '@/lib/api/credentials.service';
import { toast } from 'sonner';

// Credential hooks
export const useCredentials = () => {
  return useQuery({
    queryKey: ['credentials'],
    queryFn: () => credentialsService.findAllCredentials(),
  });
};

export const useCredential = (id: string) => {
  return useQuery({
    queryKey: ['credentials', id],
    queryFn: () => credentialsService.findOneCredential(id),
    enabled: !!id,
  });
};

export const useCreateCredential = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => credentialsService.createCredential(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['credentials'] });
      toast.success('Credential added successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to add credential');
    },
  });
};

export const useUpdateCredential = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCredentialDto }) =>
      credentialsService.updateCredential(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['credentials'] });
      queryClient.invalidateQueries({ queryKey: ['credentials', variables.id] });
      toast.success('Credential updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update credential');
    },
  });
};

export const useDeleteCredential = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => credentialsService.deleteCredential(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['credentials'] });
      toast.success('Credential deleted');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete credential');
    },
  });
};

export const useUploadCredentialDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      credentialsService.uploadCredentialDocument(id, file),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['credentials'] });
      queryClient.invalidateQueries({ queryKey: ['credentials', variables.id] });
      toast.success('Document uploaded successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to upload document');
    },
  });
};

export const useAnchorCredential = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => credentialsService.anchorCredentialToBlockchain(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['credentials'] });
      queryClient.invalidateQueries({ queryKey: ['credentials', id] });
      toast.success('Credential anchored to blockchain');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to anchor to blockchain');
    },
  });
};

// Doctor profile hooks
export const useDoctorProfile = () => {
  return useQuery({
    queryKey: ['doctor', 'profile'],
    queryFn: () => credentialsService.getProfile(),
  });
};

export const useUpdateDoctorProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateProfileDto) => credentialsService.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor', 'profile'] });
      toast.success('Profile updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update profile');
    },
  });
};

export const useUploadAvatar = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => credentialsService.uploadAvatar(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor', 'profile'] });
      toast.success('Avatar updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to upload avatar');
    },
  });
};

export const useDoctorStats = () => {
  return useQuery({
    queryKey: ['doctor', 'stats'],
    queryFn: () => credentialsService.getStats(),
  });
};

export const useChangePassword = () => {
  return useMutation({
    mutationFn: ({ currentPassword, newPassword }: { currentPassword: string; newPassword: string }) =>
      credentialsService.changePassword(currentPassword, newPassword),
    onSuccess: () => {
      toast.success('Password changed successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to change password');
    },
  });
};
