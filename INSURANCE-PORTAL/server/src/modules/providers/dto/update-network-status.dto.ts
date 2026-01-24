import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NetworkStatus } from '../entities/provider.entity';

export class UpdateNetworkStatusDto {
  @ApiProperty({
    enum: NetworkStatus,
    example: NetworkStatus.IN_NETWORK,
    description: 'New network status',
  })
  @IsEnum(NetworkStatus)
  @IsNotEmpty()
  networkStatus: NetworkStatus;

  @ApiPropertyOptional({ type: 'string', description: 'Reason for status change' })
  @IsString()
  @IsOptional()
  reason?: string;
}
