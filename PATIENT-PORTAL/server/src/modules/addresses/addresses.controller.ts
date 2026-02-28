import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AddressesService, UserAddress } from './addresses.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@ApiTags('Addresses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('addresses')
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new address' })
  async create(
    @CurrentUser('id') userId: string,
    @Body() createAddressDto: CreateAddressDto,
  ): Promise<UserAddress> {
    return this.addressesService.create(userId, createAddressDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all addresses for the current user' })
  async findAll(@CurrentUser('id') userId: string): Promise<UserAddress[]> {
    return this.addressesService.findAll(userId);
  }

  @Get('default')
  @ApiOperation({ summary: 'Get the default address' })
  async findDefault(@CurrentUser('id') userId: string): Promise<UserAddress | null> {
    return this.addressesService.findDefault(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific address by ID' })
  async findOne(
    @CurrentUser('id') userId: string,
    @Param('id') addressId: string,
  ): Promise<UserAddress> {
    return this.addressesService.findOne(userId, addressId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an address by ID' })
  async update(
    @CurrentUser('id') userId: string,
    @Param('id') addressId: string,
    @Body() updateAddressDto: UpdateAddressDto,
  ): Promise<UserAddress> {
    return this.addressesService.update(userId, addressId, updateAddressDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an address by ID' })
  async remove(
    @CurrentUser('id') userId: string,
    @Param('id') addressId: string,
  ): Promise<{ message: string }> {
    await this.addressesService.remove(userId, addressId);
    return { message: 'Address deleted successfully' };
  }

  @Patch(':id/set-default')
  @ApiOperation({ summary: 'Set an address as default by ID' })
  async setDefault(
    @CurrentUser('id') userId: string,
    @Param('id') addressId: string,
  ): Promise<UserAddress> {
    return this.addressesService.setDefault(userId, addressId);
  }
}
