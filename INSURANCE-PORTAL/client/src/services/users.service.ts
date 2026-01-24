import apiClient from '@/lib/api-client';
import { ApiResponse, PaginatedResponse, User } from '@/types';

export interface UserFilters {
  role?: string;
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export const usersService = {
  // Get all users
  async getUsers(filters?: UserFilters): Promise<PaginatedResponse<User>> {
    const params = new URLSearchParams();

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }

    return apiClient.get(`/users?${params.toString()}`);
  },

  // Get user by ID
  async getUserById(id: string): Promise<ApiResponse<User>> {
    return apiClient.get(`/users/${id}`);
  },

  // Update user
  async updateUser(id: string, data: Partial<User>): Promise<ApiResponse<User>> {
    return apiClient.patch(`/users/${id}`, data);
  },

  // Delete user
  async deleteUser(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/users/${id}`);
  },

  // Activate/Deactivate user
  async toggleUserStatus(id: string, isActive: boolean): Promise<ApiResponse<User>> {
    return apiClient.patch(`/users/${id}/status`, { isActive });
  },
};
