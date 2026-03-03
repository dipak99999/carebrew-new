import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, ApiResponse } from '@/lib/api-client';
import { toast } from 'sonner';

export interface Doctor {
  id: string;
  userId: string;
  doctorNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specialization: string;
  licenseNumber: string;
  qualifications: string[];
  experienceYears: number;
  consultationFee?: number;
  department: string;
  designation: string;
  isVerified: boolean;
  verificationDate?: string;
  verificationNotes?: string;
  status: 'active' | 'inactive' | 'on_leave';
  avatar?: string;
  bio?: string;
  languages?: string[];
  awardsAndRecognitions?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateDoctorDto {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  specialization: string;
  licenseNumber: string;
  qualifications: string[];
  experienceYears: number;
  consultationFee?: number;
  department: string;
  designation: string;
  bio?: string;
  languages?: string[];
  awardsAndRecognitions?: string[];
}

export interface UpdateDoctorDto extends Partial<Omit<CreateDoctorDto, 'password' | 'email'>> {
  status?: 'active' | 'inactive' | 'on_leave';
}

export interface DoctorFilters {
  search?: string;
  specialization?: string;
  department?: string;
  status?: string;
  isVerified?: boolean;
  page?: number;
  limit?: number;
}

// Backend response structure for doctors list
interface DoctorsListResponse {
  doctors: Doctor[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Get all doctors
export const useDoctors = (filters?: DoctorFilters) => {
  return useQuery({
    queryKey: ['doctors', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.search) params.append('search', filters.search);
      if (filters?.specialization) params.append('specialization', filters.specialization);
      if (filters?.department) params.append('department', filters.department);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.isVerified !== undefined) params.append('isVerified', filters.isVerified.toString());
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await apiClient.get<ApiResponse<DoctorsListResponse>>(`/doctors?${params.toString()}`);
      // Backend returns { success, data: { doctors, total, page, limit, totalPages }, timestamp }
      const backendData = response.data.data;
      // Transform to expected format for components
      return {
        data: backendData?.doctors || [],
        meta: {
          total: backendData?.total || 0,
          page: backendData?.page || 1,
          limit: backendData?.limit || 10,
          totalPages: backendData?.totalPages || 1,
        },
      };
    },
  });
};

// Get single doctor
export const useDoctor = (id: string) => {
  return useQuery({
    queryKey: ['doctor', id],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<Doctor>>(`/doctors/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });
};

// Get doctor statistics
export const useDoctorStats = (doctorId: string) => {
  return useQuery({
    queryKey: ['doctor-stats', doctorId],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<any>>(`/doctors/${doctorId}/stats`);
      return response.data.data;
    },
    enabled: !!doctorId,
  });
};

// Create doctor
export const useCreateDoctor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateDoctorDto) => {
      const response = await apiClient.post<ApiResponse<Doctor>>('/doctors', data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      toast.success('Doctor added successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to add doctor');
    },
  });
};

// Update doctor
export const useUpdateDoctor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateDoctorDto }) => {
      const response = await apiClient.patch<ApiResponse<Doctor>>(`/doctors/${id}`, data);
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      queryClient.invalidateQueries({ queryKey: ['doctor', variables.id] });
      toast.success('Doctor updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update doctor');
    },
  });
};

// Verify doctor
export const useVerifyDoctor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes?: string }) => {
      const response = await apiClient.post<ApiResponse<Doctor>>(`/doctors/${id}/verify`, { verificationNotes: notes });
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      queryClient.invalidateQueries({ queryKey: ['doctor', variables.id] });
      toast.success('Doctor verified successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to verify doctor');
    },
  });
};

// Delete doctor
export const useDeleteDoctor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/doctors/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      toast.success('Doctor removed successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to remove doctor');
    },
  });
};

// Invite doctor DTO
export interface InviteDoctorDto {
  firstName: string;
  lastName: string;
  email: string;
  specialization?: string;
}

// Invite doctor
export const useInviteDoctor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: InviteDoctorDto) => {
      const response = await apiClient.post<ApiResponse<any>>('/doctors/invite', data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      queryClient.invalidateQueries({ queryKey: ['doctor-invitations'] });
      toast.success('Doctor invitation sent successfully');
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to send invitation';
      toast.error(Array.isArray(message) ? message.join(', ') : message);
    },
  });
};
