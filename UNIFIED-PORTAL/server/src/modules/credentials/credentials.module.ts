import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Credential } from './entities/credential.entity';
import { Doctor } from '../doctors/entities/doctor-profile.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Credential, Doctor])],
  controllers: [],
  providers: [],
  exports: [],
})
export class CredentialsModule {}
