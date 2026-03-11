import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SettingsService } from './settings.service';
import { SettingsController } from './settings.controller';
import { AgencySyncService } from './agency-sync.service';
import { Agency } from './entities/agency.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Agency])],
  controllers: [SettingsController],
  providers: [SettingsService, AgencySyncService],
  exports: [SettingsService, AgencySyncService],
})
export class SettingsModule {}
