import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_FILTER, APP_INTERCEPTOR, APP_GUARD } from '@nestjs/core';
import { typeOrmConfig } from './config/typeorm.config';

// Common
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';

// Modules
import { EmailModule } from './common/services/email.module';
import { StorageModule } from './modules/storage/storage.module';
import { AuthModule } from './modules/auth/auth.module';
import { DoctorsModule } from './modules/doctors/doctors.module';
import { CasesModule } from './modules/cases/cases.module';
import { RecordsModule } from './modules/records/records.module';
import { TimelineModule } from './modules/timeline/timeline.module';
import { TreatmentPlansModule } from './modules/treatment-plans/treatment-plans.module';
import { ClinicalNotesModule } from './modules/clinical-notes/clinical-notes.module';
import { MessagesModule } from './modules/messages/messages.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AppointmentsModule } from './modules/appointments/appointments.module';
import { AvailabilityModule } from './modules/availability/availability.module';
import { CredentialsModule } from './modules/credentials/credentials.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { BlockchainModule } from './modules/blockchain/blockchain.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => typeOrmConfig,
    }),
    // Common Services
    EmailModule,
    // Feature Modules
    StorageModule,
    AuthModule,
    DoctorsModule,
    CasesModule,
    RecordsModule,
    TimelineModule,
    TreatmentPlansModule,
    ClinicalNotesModule,
    MessagesModule,
    NotificationsModule,
    AppointmentsModule,
    AvailabilityModule,
    CredentialsModule,
    DashboardModule,
    BlockchainModule,
    // All core modules implemented
  ],
  controllers: [],
  providers: [
    // Global Exception Filter
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    // Global Transform Interceptor
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
    // Global JWT Auth Guard
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
