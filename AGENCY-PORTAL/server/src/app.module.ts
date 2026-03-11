import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { typeOrmConfig, patientPortalDbConfig } from './config/typeorm.config';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { EmailModule } from './common/services/email.module';
import { AuthModule } from './modules/auth/auth.module';
import { TeamMembersModule } from './modules/team-members/team-members.module';
import { PatientsModule } from './modules/patients/patients.module';
import { HospitalsModule } from './modules/hospitals/hospitals.module';
import { TreatmentRequestsModule } from './modules/treatment-requests/treatment-requests.module';
import { ProposalsModule } from './modules/proposals/proposals.module';
import { ScheduledTreatmentsModule } from './modules/scheduled-treatments/scheduled-treatments.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { TravelModule } from './modules/travel/travel.module';
import { InvoicesModule } from './modules/invoices/invoices.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { CommissionsModule } from './modules/commissions/commissions.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { SettingsModule } from './modules/settings/settings.module';

@Module({
  imports: [
    // Configuration module
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // TypeORM module - Primary Agency database
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) =>
        typeOrmConfig(configService),
      inject: [ConfigService],
    }),
    // TypeORM module - Patient Portal database for cross-portal sync
    TypeOrmModule.forRootAsync({
      name: 'patientPortal',
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) =>
        patientPortalDbConfig(configService),
      inject: [ConfigService],
    }),
    // Email service
    EmailModule,
    // Feature modules
    AuthModule,
    TeamMembersModule,
    PatientsModule,
    HospitalsModule,
    TreatmentRequestsModule,
    ProposalsModule,
    ScheduledTreatmentsModule,
    DocumentsModule,
    TravelModule,
    InvoicesModule,
    PaymentsModule,
    CommissionsModule,
    NotificationsModule,
    AuditLogsModule,
    AnalyticsModule,
    SettingsModule,
  ],
  controllers: [],
  providers: [
    // Global JWT Auth Guard
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    // Global Roles Guard
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    // Global exception filter
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    // Global response transformer
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule {}
