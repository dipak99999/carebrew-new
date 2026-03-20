import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { StorageService } from './storage.service';
import { StorageController } from './storage.controller';
import { multerConfig } from './config/multer.config';

@Module({
  imports: [
    MulterModule.registerAsync({
      useFactory: () => multerConfig,
    }),
  ],
  controllers: [StorageController],
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}
