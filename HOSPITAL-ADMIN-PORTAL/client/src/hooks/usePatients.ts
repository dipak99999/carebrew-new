import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, ApiResponse } from '@/lib/api-client';
import { toast } from 'sonner';

// Types matching backend entities
export interface Patient {
  id: string;
  patientNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  bloodGroup?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
  } | string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  currentStage: string;
  status: 'inquiry' | 'consultation_booked' | 'active' | 'discharged' | 'inactive';
  priority: 'low' | 'medium' | 'high' | 'critical';
  source: string;
  referredBy?: string;
  assignedDoctorId?: string;
  preferredLanguage?: string;
  occupation?: string;
  maritalStatus?: string;
  allergies?: string[];
  chronicConditions?: string[];
  currentMedications?: string[];
  height?: number;
  weight?: number;
  bmi?: number;
  notes?: string;
  patientNotes?: string;
  internalNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePatientDto {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  bloodGroup?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  source?: string;
  referredBy?: string;
  assignedDoctorId?: string;
  preferredLanguage?: string;
  occupation?: string;
  maritalStatus?: string;
  allergies?: string[];
  chronicConditions?: string[];
  currentMedications?: string[];
  height?: number;
  weight?: number;
  notes?: string;
}

export interface UpdatePatientDto extends Partial<CreatePatientDto> {
  status?: 'inquiry' | 'consultation_booked' | 'active' | 'discharged' | 'inactive';
  priority?: 'low' | 'medium' | 'high' | 'critical';
  currentStage?: string;
}

export interface PatientFilters {
  search?: string;
  status?: string;
  priority?: string;
  stage?: string;
  assignedDoctorId?: string;
  page?: number;
  limit?: number;
}

// Backend response structure for patients list
interface PatientsListResponse {
  patients: Patient[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Get all patients with filters
export const usePatients = (filters?: PatientFilters) => {
  return useQuery({
    queryKey: ['patients', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.search) params.append('search', filters.search);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.priority) params.append('priority', filters.priority);
      if (filters?.stage) params.append('currentStage', filters.stage);
      if (filters?.assignedDoctorId) params.append('assignedDoctorId', filters.assignedDoctorId);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await apiClient.get<ApiResponse<PatientsListResponse>>(`/patients?${params.toString()}`);
      // Backend returns { success, data: { patients, total, page, limit, totalPages }, timestamp }
      const backendData = response.data.data;
      // Transform to expected format for components
      return {
        data: backendData?.patients || [],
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

// Get single patient by ID
export const usePatient = (id: string) => {
  return useQuery({
    queryKey: ['patient', id],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<Patient>>(`/patients/${id}`);
      return response.data.data;
    },
    enabled: !!id,
  });
};

// Get patient journey stages
export const usePatientJourney = (patientId: string) => {
  return useQuery({
    queryKey: ['patient-journey', patientId],
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<any[]>>(`/patients/${patientId}/journey`);
      return response.data.data;
    },
    enabled: !!patientId,
  });
};

// Create patient mutation
export const useCreatePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreatePatientDto) => {
      const response = await apiClient.post<ApiResponse<Patient>>('/patients', data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      toast.success('Patient created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create patient');
    },
  });
};

// Update patient mutation
export const useUpdatePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdatePatientDto }) => {
      const response = await apiClient.patch<ApiResponse<Patient>>(`/patients/${id}`, data);
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['patient', variables.id] });
      toast.success('Patient updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update patient');
    },
  });
};

// Delete patient mutation
export const useDeletePatient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/patients/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      toast.success('Patient deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete patient');
    },
  });
};

// Assign doctor to patient
export const useAssignDoctor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ patientId, doctorId }: { patientId: string; doctorId: string }) => {
      const response = await apiClient.patch<ApiResponse<Patient>>(
        `/patients/${patientId}/assign-doctor`,
        { doctorId }
      );
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['patient', variables.patientId] });
      toast.success('Doctor assigned successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to assign doctor');
    },
  });
};
