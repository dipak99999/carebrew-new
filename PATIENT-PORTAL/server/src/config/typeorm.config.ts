import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSource, DataSourceOptions } from 'typeorm';

// Import all entities
import { User } from '../modules/users/entities/user.entity';
import { MedicalRecord } from '../modules/health-wallet/entities/medical-record.entity';
import { RecordShare } from '../modules/health-wallet/entities/record-share.entity';
import { ConsentLog } from '../modules/health-wallet/entities/consent-log.entity';
import { Provider } from '../modules/find-care/entities/provider.entity';
import { TreatmentPlan } from '../modules/treatments/entities/treatment-plan.entity';
import { Conversation } from '../modules/messages/entities/conversation.entity';
import { Message } from '../modules/messages/entities/message.entity';
import { VideoConsultation } from '../modules/messages/entities/video-consultation.entity';
import { Invoice } from '../modules/billing/entities/invoice.entity';
import { InsuranceClaim } from '../modules/billing/entities/insurance-claim.entity';
import { Appointment } from '../modules/follow-up/entities/appointment.entity';
import { Medication } from '../modules/follow-up/entities/medication.entity';
import { MedicationLog } from '../modules/follow-up/entities/medication-log.entity';
import { Notification } from '../modules/notifications/entities/notification.entity';
import { Reminder } from '../modules/reminders/entities/reminder.entity';

export const typeOrmConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'mysql',
  host: configService.get('DB_HOST'),
  port: configService.get('DB_PORT'),
  username: configService.get('DB_USERNAME'),
  password: configService.get('DB_PASSWORD'),
  database: configService.get('DB_DATABASE'),
  entities: [
    User,
    MedicalRecord,
    RecordShare,
    ConsentLog,
    Provider,
    TreatmentPlan,
    Conversation,
    Message,
    VideoConsultation,
    Invoice,
    InsuranceClaim,
    Appointment,
    Medication,
    MedicationLog,
    Notification,
    Reminder,
  ],
  synchronize: configService.get('DB_SYNCHRONIZE') === 'true',
  logging: configService.get('DB_LOGGING') === 'true',
  timezone: 'Z',
  charset: 'utf8mb4',
  extra: {
    connectionLimit: 10,
  },
});

// For CLI migrations
export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE || 'carebrew_patient',
  entities: [
    User,
    MedicalRecord,
    RecordShare,
    ConsentLog,
    Provider,
    TreatmentPlan,
    Conversation,
    Message,
    VideoConsultation,
    Invoice,
    InsuranceClaim,
    Appointment,
    Medication,
    MedicationLog,
    Notification,
    Reminder,
  ],
  synchronize: true,
  logging: true,
} as DataSourceOptions);
