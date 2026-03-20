import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as mysql from 'mysql2/promise';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

// Address interface for response
export interface UserAddress {
  id: string;
  street: string;
  apartment?: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  type: string;
  isDefault: boolean;
  label?: string;
  latitude?: number;
  longitude?: number;
}

@Injectable()
export class AddressesService {
  constructor(
    private readonly configService: ConfigService,
  ) {}

  // Helper method to get Super Admin database connection
  private async getSuperAdminConnection(): Promise<mysql.Connection> {
    return mysql.createConnection({
      host: this.configService.get('DB_HOST') || 'localhost',
      port: parseInt(this.configService.get('DB_PORT') || '3306'),
      user: this.configService.get('DB_USERNAME') || 'root',
      password: this.configService.get('DB_PASSWORD'),
      database: 'carebrew_super_admin',
    });
  }

  // Parse addressDetails JSON
  private parseAddressDetails(user: any): any {
    if (!user.addressDetails) return {};
    return typeof user.addressDetails === 'string'
      ? JSON.parse(user.addressDetails)
      : user.addressDetails;
  }

  // Convert master_user addressDetails JSON to address object
  private userToAddress(user: any): UserAddress | null {
    const addressDetails = this.parseAddressDetails(user);
    if (!addressDetails.address && !addressDetails.city) return null;

    return {
      id: 'primary',
      street: addressDetails.address || '',
      apartment: '',
      city: addressDetails.city || '',
      state: addressDetails.state || '',
      country: addressDetails.country || '',
      zipCode: addressDetails.pincode || '',
      type: 'home',
      isDefault: true,
      label: 'Primary Address',
    };
  }

  async create(userId: string, createAddressDto: CreateAddressDto): Promise<UserAddress> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      // Build addressDetails JSON
      const addressDetails = {
        address: createAddressDto.street,
        city: createAddressDto.city,
        state: createAddressDto.state,
        country: createAddressDto.country,
        pincode: createAddressDto.zipCode,
      };

      // Update the user's addressDetails JSON
      await connection.execute(
        'UPDATE master_user SET addressDetails = ?, updatedAt = NOW() WHERE id = ?',
        [JSON.stringify(addressDetails), userId]
      );

      return {
        id: 'primary',
        street: createAddressDto.street,
        apartment: createAddressDto.apartment || '',
        city: createAddressDto.city,
        state: createAddressDto.state,
        country: createAddressDto.country,
        zipCode: createAddressDto.zipCode,
        type: createAddressDto.type || 'home',
        isDefault: true,
        label: createAddressDto.label || 'Primary Address',
        latitude: createAddressDto.latitude,
        longitude: createAddressDto.longitude,
      };
    } finally {
      await connection.end();
    }
  }

  async findAll(userId: string): Promise<UserAddress[]> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];
      const address = this.userToAddress(user);

      return address ? [address] : [];
    } finally {
      await connection.end();
    }
  }

  async findOne(userId: string, addressId: string): Promise<UserAddress> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];
      const address = this.userToAddress(user);

      if (!address) {
        throw new NotFoundException('Address not found');
      }

      return address;
    } finally {
      await connection.end();
    }
  }

  async findDefault(userId: string): Promise<UserAddress | null> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];
      return this.userToAddress(user);
    } finally {
      await connection.end();
    }
  }

  async update(userId: string, addressId: string, updateAddressDto: UpdateAddressDto): Promise<UserAddress> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];

      // Parse existing addressDetails
      const existingAddressDetails = this.parseAddressDetails(user);

      // Merge with updates
      const newAddressDetails = {
        address: updateAddressDto.street ?? existingAddressDetails.address,
        city: updateAddressDto.city ?? existingAddressDetails.city,
        state: updateAddressDto.state ?? existingAddressDetails.state,
        country: updateAddressDto.country ?? existingAddressDetails.country,
        pincode: updateAddressDto.zipCode ?? existingAddressDetails.pincode,
      };

      // Update addressDetails JSON
      await connection.execute(
        'UPDATE master_user SET addressDetails = ?, updatedAt = NOW() WHERE id = ?',
        [JSON.stringify(newAddressDetails), userId]
      );

      return {
        id: 'primary',
        street: newAddressDetails.address || '',
        apartment: '',
        city: newAddressDetails.city || '',
        state: newAddressDetails.state || '',
        country: newAddressDetails.country || '',
        zipCode: newAddressDetails.pincode || '',
        type: updateAddressDto.type || 'home',
        isDefault: true,
        label: updateAddressDto.label || 'Primary Address',
      };
    } finally {
      await connection.end();
    }
  }

  async remove(userId: string, addressId: string): Promise<void> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT id FROM master_user WHERE id = ? AND hasPatientAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      // Clear addressDetails JSON
      await connection.execute(
        'UPDATE master_user SET addressDetails = NULL, updatedAt = NOW() WHERE id = ?',
        [userId]
      );
    } finally {
      await connection.end();
    }
  }

  async setDefault(userId: string, addressId: string): Promise<UserAddress> {
    // Since we only have one address in master_user, just return it
    return this.findOne(userId, addressId);
  }
}
