import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as mysql from 'mysql2/promise';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

// Address interface for response
interface UserAddress {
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

  // Convert master_user fields to address object
  private userToAddress(user: any): UserAddress | null {
    if (!user.address && !user.city) return null;

    return {
      id: 'primary',
      street: user.address || '',
      apartment: '',
      city: user.city || '',
      state: user.state || '',
      country: user.country || '',
      zipCode: user.pincode || '',
      type: 'home',
      isDefault: true,
      label: 'Primary Address',
    };
  }

  async create(userId: string, createAddressDto: CreateAddressDto): Promise<UserAddress> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      // Update the user's address fields
      await connection.execute(
        `UPDATE master_user SET
          address = ?,
          city = ?,
          state = ?,
          country = ?,
          pincode = ?
        WHERE id = ?`,
        [
          createAddressDto.street,
          createAddressDto.city,
          createAddressDto.state,
          createAddressDto.country,
          createAddressDto.zipCode,
          userId
        ]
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
        'SELECT * FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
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
        'SELECT * FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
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
        'SELECT * FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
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
        'SELECT * FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      const user = users[0];

      // Build update query
      const updates: string[] = [];
      const values: any[] = [];

      if (updateAddressDto.street !== undefined) {
        updates.push('address = ?');
        values.push(updateAddressDto.street);
      }
      if (updateAddressDto.city !== undefined) {
        updates.push('city = ?');
        values.push(updateAddressDto.city);
      }
      if (updateAddressDto.state !== undefined) {
        updates.push('state = ?');
        values.push(updateAddressDto.state);
      }
      if (updateAddressDto.country !== undefined) {
        updates.push('country = ?');
        values.push(updateAddressDto.country);
      }
      if (updateAddressDto.zipCode !== undefined) {
        updates.push('pincode = ?');
        values.push(updateAddressDto.zipCode);
      }

      if (updates.length > 0) {
        values.push(userId);
        await connection.execute(
          `UPDATE master_user SET ${updates.join(', ')} WHERE id = ?`,
          values
        );
      }

      // Get updated address
      const [updatedRows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
      );

      const updatedUsers = updatedRows as any[];
      const updatedUser = updatedUsers[0];

      return {
        id: 'primary',
        street: updatedUser.address || '',
        apartment: '',
        city: updatedUser.city || '',
        state: updatedUser.state || '',
        country: updatedUser.country || '',
        zipCode: updatedUser.pincode || '',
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
        'SELECT id FROM master_user WHERE id = ? AND type = ?',
        [userId, 'patient']
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('User not found');
      }

      // Clear address fields
      await connection.execute(
        `UPDATE master_user SET
          address = NULL,
          city = NULL,
          state = NULL,
          country = NULL,
          pincode = NULL
        WHERE id = ?`,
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
