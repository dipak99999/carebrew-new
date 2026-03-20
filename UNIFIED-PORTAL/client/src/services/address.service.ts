import { apiClient } from '@/lib/api-client';

export enum AddressType {
  HOME = 'home',
  WORK = 'work',
  BILLING = 'billing',
  SHIPPING = 'shipping',
  OTHER = 'other',
}

export interface Address {
  index: number;
  street: string;
  apartment?: string;
  city: string;
  state?: string;
  country: string;
  zipCode: string;
  type: AddressType;
  isDefault: boolean;
  label?: string;
  latitude?: number;
  longitude?: number;
}

export interface CreateAddressDto {
  street: string;
  apartment?: string;
  city: string;
  state?: string;
  country: string;
  zipCode: string;
  type?: AddressType;
  isDefault?: boolean;
  label?: string;
  latitude?: number;
  longitude?: number;
}

export interface UpdateAddressDto extends Partial<CreateAddressDto> {}

class AddressService {
  async getAll(): Promise<Address[]> {
    return apiClient.get<Address[]>('/addresses');
  }

  async getDefault(): Promise<Address | null> {
    return apiClient.get<Address | null>('/addresses/default');
  }

  async getByIndex(index: number): Promise<Address> {
    return apiClient.get<Address>(`/addresses/${index}`);
  }

  async create(data: CreateAddressDto): Promise<Address> {
    return apiClient.post<Address>('/addresses', data);
  }

  async update(index: number, data: UpdateAddressDto): Promise<Address> {
    return apiClient.patch<Address>(`/addresses/${index}`, data);
  }

  async delete(index: number): Promise<void> {
    return apiClient.delete(`/addresses/${index}`);
  }

  async setDefault(index: number): Promise<Address> {
    return apiClient.patch<Address>(`/addresses/${index}/set-default`);
  }
}

export const addressService = new AddressService();
