import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AddressesService } from './addresses.service';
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
  ) {
    return this.addressesService.create(userId, createAddressDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all addresses for the current user' })
  async findAll(@CurrentUser('id') userId: string) {
    return this.addressesService.findAll(userId);
  }

  @Get('default')
  @ApiOperation({ summary: 'Get the default address' })
  async findDefault(@CurrentUser('id') userId: string) {
    return this.addressesService.findDefault(userId);
  }

  @Get(':index')
  @ApiOperation({ summary: 'Get a specific address by index' })
  async findOne(
    @CurrentUser('id') userId: string,
    @Param('index', ParseIntPipe) index: number,
  ) {
    return this.addressesService.findOne(userId, index);
  }

  @Patch(':index')
  @ApiOperation({ summary: 'Update an address by index' })
  async update(
    @CurrentUser('id') userId: string,
    @Param('index', ParseIntPipe) index: number,
    @Body() updateAddressDto: UpdateAddressDto,
  ) {
    return this.addressesService.update(userId, index, updateAddressDto);
  }

  @Delete(':index')
  @ApiOperation({ summary: 'Delete an address by index' })
  async remove(
    @CurrentUser('id') userId: string,
    @Param('index', ParseIntPipe) index: number,
  ) {
    await this.addressesService.remove(userId, index);
    return { message: 'Address deleted successfully' };
  }

  @Patch(':index/set-default')
  @ApiOperation({ summary: 'Set an address as default by index' })
  async setDefault(
    @CurrentUser('id') userId: string,
    @Param('index', ParseIntPipe) index: number,
  ) {
    return this.addressesService.setDefault(userId, index);
  }
}
