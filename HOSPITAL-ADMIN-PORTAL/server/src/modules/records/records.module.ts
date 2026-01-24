import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { RecordsController } from './records.controller';
import { MedicalHistoryService } from './medical-history.service';
import { DocumentsService } from './documents.service';
import { MedicalHistory } from './entities/medical-history.entity';
import { Document } from './entities/document.entity';
import { Patient } from '../patients/entities/patient.entity';
import { memoryStorage } from 'multer';

@Module({
  imports: [
    TypeOrmModule.forFeature([MedicalHistory, Document, Patient]),
    MulterModule.register({
      storage: memoryStorage(),
      limits: {
        fileSize: 50 * 1024 * 1024, // 50MB max file size
      },
      fileFilter: (req, file, cb) => {
        // Accept common document and image formats
        const allowedMimeTypes = [
          'application/pdf',
          'image/jpeg',
          'image/png',
          'image/gif',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'text/plain',
        ];

        if (allowedMimeTypes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(
            new Error(
              'Invalid file type. Only PDF, images, Word, Excel, and text files are allowed.',
            ),
            false,
          );
        }
      },
    }),
  ],
  controllers: [RecordsController],
  providers: [MedicalHistoryService, DocumentsService],
  exports: [MedicalHistoryService, DocumentsService],
})
export class RecordsModule {}
