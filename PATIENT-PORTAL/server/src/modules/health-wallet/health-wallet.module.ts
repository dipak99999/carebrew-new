import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthWalletController } from './health-wallet.controller';
import { HealthWalletService } from './health-wallet.service';
import { MedicalRecord } from './entities/medical-record.entity';
import { RecordShare } from './entities/record-share.entity';
import { ConsentLog } from './entities/consent-log.entity';
import { StorageModule } from '../storage/storage.module';
import { BlockchainModule } from '../blockchain/blockchain.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([MedicalRecord, RecordShare, ConsentLog]),
    StorageModule,
    BlockchainModule,
  ],
  controllers: [HealthWalletController],
  providers: [HealthWalletService],
  exports: [HealthWalletService],
})
export class HealthWalletModule {}
