import { apiClient } from '@/lib/api-client'

export interface UserProfile {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth: string
  gender: string
  nationality: string
  passportNumber?: string
  address: {
    street: string
    city: string
    state: string
    country: string
    zipCode: string
  }
  emergencyContact: {
    name: string
    relationship: string
    phone: string
  }
  walletAddress?: string
  profileCompletion: number
  verified: boolean
  memberSince: string
  avatar?: string
}

export interface MedicalProfile {
  bloodType?: string
  height?: number
  weight?: number
  allergies: string[]
  chronicConditions: string[]
  currentMedications: string[]
  surgicalHistory: string[]
  familyHistory: string[]
  smokingStatus: 'never' | 'former' | 'current'
  alcoholConsumption: 'none' | 'occasional' | 'moderate' | 'heavy'
  exerciseFrequency: 'none' | 'rarely' | 'sometimes' | 'often' | 'daily'
}

export interface UpdateProfileDto {
  firstName?: string
  lastName?: string
  phone?: string
  dateOfBirth?: string
  address?: {
    street?: string
    city?: string
    state?: string
    country?: string
    zipCode?: string
  }
  emergencyContact?: {
    name?: string
    relationship?: string
    phone?: string
  }
}

export interface UpdateMedicalProfileDto {
  bloodType?: string
  height?: number
  weight?: number
  allergies?: string[]
  chronicConditions?: string[]
  currentMedications?: string[]
  surgicalHistory?: string[]
  familyHistory?: string[]
  smokingStatus?: 'never' | 'former' | 'current'
  alcoholConsumption?: 'none' | 'occasional' | 'moderate' | 'heavy'
  exerciseFrequency?: 'none' | 'rarely' | 'sometimes' | 'often' | 'daily'
}

class ProfileService {
  /**
   * Get user profile
   */
  async getProfile(): Promise<UserProfile> {
    return apiClient.get('/profile')
  }

  /**
   * Update user profile
   */
  async updateProfile(data: UpdateProfileDto): Promise<UserProfile> {
    return apiClient.patch('/profile', data)
  }

  /**
   * Upload profile avatar
   */
  async uploadAvatar(file: File): Promise<{ avatar: string }> {
    const formData = new FormData()
    formData.append('avatar', file)

    return apiClient.post('/profile/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  }

  /**
   * Delete profile avatar
   */
  async deleteAvatar(): Promise<void> {
    return apiClient.delete('/profile/avatar')
  }

  /**
   * Get medical profile
   */
  async getMedicalProfile(): Promise<MedicalProfile> {
    return apiClient.get('/profile/medical')
  }

  /**
   * Update medical profile
   */
  async updateMedicalProfile(data: UpdateMedicalProfileDto): Promise<MedicalProfile> {
    return apiClient.patch('/profile/medical', data)
  }

  /**
   * Change password
   */
  async changePassword(data: {
    currentPassword: string
    newPassword: string
  }): Promise<void> {
    return apiClient.post('/profile/change-password', data)
  }

  /**
   * Request email verification
   */
  async requestEmailVerification(): Promise<void> {
    return apiClient.post('/profile/verify-email/request')
  }

  /**
   * Verify email with code
   */
  async verifyEmail(code: string): Promise<void> {
    return apiClient.post('/profile/verify-email', { code })
  }

  /**
   * Request phone verification
   */
  async requestPhoneVerification(): Promise<void> {
    return apiClient.post('/profile/verify-phone/request')
  }

  /**
   * Verify phone with code
   */
  async verifyPhone(code: string): Promise<void> {
    return apiClient.post('/profile/verify-phone', { code })
  }

  /**
   * Delete account
   */
  async deleteAccount(password: string): Promise<void> {
    return apiClient.post('/profile/delete-account', { password })
  }

  /**
   * Get profile completion percentage
   */
  async getProfileCompletion(): Promise<{ completion: number; missingFields: string[] }> {
    return apiClient.get('/profile/completion')
  }
}

export const profileService = new ProfileService()
