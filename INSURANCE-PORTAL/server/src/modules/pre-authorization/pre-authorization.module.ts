import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PreAuthorizationService } from './pre-authorization.service';
import { PreAuthorizationController } from './pre-authorization.controller';
import { PreAuthorization } from './entities/pre-authorization.entity';
import { Provider } from '../providers/entities/provider.entity';
import { User } from '../users/entities/user.entity';
import { Claim } from '../claims/entities/claim.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([PreAuthorization, Provider, User, Claim]),
  ],
  controllers: [PreAuthorizationController],
  providers: [PreAuthorizationService],
  exports: [PreAuthorizationService],
})
export class PreAuthorizationModule {}
