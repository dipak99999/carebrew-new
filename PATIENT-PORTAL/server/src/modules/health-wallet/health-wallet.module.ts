import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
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
    MulterModule.register({
      limits: {
        fileSize: 25 * 1024 * 1024, // 25MB
      },
      fileFilter: (req, file, cb) => {
        // Allow specific file types
        const allowedTypes = [
          'application/pdf',
          'image/jpeg',
          'image/png',
          'image/jpg',
          'application/dicom',
        ];

        if (allowedTypes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new Error('Invalid file type. Only PDF, JPG, PNG, and DICOM files are allowed.'), false);
        }
      },
    }),
    StorageModule,
    BlockchainModule,
  ],
  controllers: [HealthWalletController],
  providers: [HealthWalletService],
  exports: [HealthWalletService],
})
export class HealthWalletModule {}
