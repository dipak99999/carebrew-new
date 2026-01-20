import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserAddress, AddressType } from '../users/entities/user.entity';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

// Extended interface to include index for frontend
interface UserAddressWithIndex extends UserAddress {
  index: number;
}

@Injectable()
export class AddressesService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(userId: string, createAddressDto: CreateAddressDto): Promise<UserAddressWithIndex> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const addresses = user.addresses || [];

    // If this is set as default, unset other defaults
    if (createAddressDto.isDefault) {
      addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    // If this is the first address, make it default
    const isDefault = addresses.length === 0 ? true : createAddressDto.isDefault || false;

    const newAddress: UserAddress = {
      street: createAddressDto.street,
      apartment: createAddressDto.apartment,
      city: createAddressDto.city,
      state: createAddressDto.state,
      country: createAddressDto.country,
      zipCode: createAddressDto.zipCode,
      type: createAddressDto.type || AddressType.HOME,
      isDefault,
      label: createAddressDto.label,
      latitude: createAddressDto.latitude,
      longitude: createAddressDto.longitude,
    };

    addresses.push(newAddress);
    user.addresses = addresses;
    await this.userRepository.save(user);

    return { ...newAddress, index: addresses.length - 1 };
  }

  async findAll(userId: string): Promise<UserAddressWithIndex[]> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const addresses = user.addresses || [];

    // Add index to each address and sort: default first
    return addresses
      .map((addr, index) => ({ ...addr, index }))
      .sort((a, b) => {
        if (a.isDefault && !b.isDefault) return -1;
        if (!a.isDefault && b.isDefault) return 1;
        return 0;
      });
  }

  async findOne(userId: string, index: number): Promise<UserAddressWithIndex> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const addresses = user.addresses || [];

    if (index < 0 || index >= addresses.length) {
      throw new NotFoundException('Address not found');
    }

    return { ...addresses[index], index };
  }

  async findDefault(userId: string): Promise<UserAddressWithIndex | null> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const addresses = user.addresses || [];
    const defaultIndex = addresses.findIndex((addr) => addr.isDefault);

    if (defaultIndex === -1) {
      return addresses.length > 0 ? { ...addresses[0], index: 0 } : null;
    }

    return { ...addresses[defaultIndex], index: defaultIndex };
  }

  async update(userId: string, index: number, updateAddressDto: UpdateAddressDto): Promise<UserAddressWithIndex> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const addresses = user.addresses || [];

    if (index < 0 || index >= addresses.length) {
      throw new NotFoundException('Address not found');
    }

    // If setting as default, unset other defaults
    if (updateAddressDto.isDefault && !addresses[index].isDefault) {
      addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    // Update the address
    const updatedAddress: UserAddress = {
      ...addresses[index],
      ...updateAddressDto,
    };

    addresses[index] = updatedAddress;
    user.addresses = addresses;
    await this.userRepository.save(user);

    return { ...updatedAddress, index };
  }

  async remove(userId: string, index: number): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const addresses = user.addresses || [];

    if (index < 0 || index >= addresses.length) {
      throw new NotFoundException('Address not found');
    }

    const wasDefault = addresses[index].isDefault;
    addresses.splice(index, 1);

    // If deleted address was default, set another as default
    if (wasDefault && addresses.length > 0) {
      addresses[0].isDefault = true;
    }

    user.addresses = addresses;
    await this.userRepository.save(user);
  }

  async setDefault(userId: string, index: number): Promise<UserAddressWithIndex> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const addresses = user.addresses || [];

    if (index < 0 || index >= addresses.length) {
      throw new NotFoundException('Address not found');
    }

    // Unset all defaults and set the new one
    addresses.forEach((addr) => {
      addr.isDefault = false;
    });
    addresses[index].isDefault = true;

    user.addresses = addresses;
    await this.userRepository.save(user);

    return { ...addresses[index], index };
  }
}
