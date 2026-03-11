import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { typeOrmConfig, patientPortalDbConfig } from './config/typeorm.config';

// Common
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { EmailModule } from './common/services/email.module';

// Feature Modules
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { PatientsModule } from './modules/patients/patients.module';
import { DoctorsModule } from './modules/doctors/doctors.module';
import { TreatmentsModule } from './modules/treatments/treatments.module';
import { BillingModule } from './modules/billing/billing.module';
import { RecordsModule } from './modules/records/records.module';
import { ComplianceModule } from './modules/compliance/compliance.module';
import { AuditModule } from './modules/audit/audit.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { SettingsModule } from './modules/settings/settings.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { MenusModule } from './modules/menus/menus.module';

@Module({
  imports: [
    // Configuration module - load .env file
    ConfigModule.forRoot({
      isGlobal: true, // Make config available globally
      envFilePath: '.env',
    }),

    // TypeORM module - database connection
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: typeOrmConfig,
      inject: [ConfigService],
    }),

    // Patient Portal database connection (for syncing providers)
    TypeOrmModule.forRootAsync({
      name: 'patientPortal',
      imports: [ConfigModule],
      useFactory: patientPortalDbConfig,
      inject: [ConfigService],
    }),

    // Common Modules
    EmailModule,

    // Core Modules
    AuthModule,
    UsersModule,
    RolesModule,

    // Clinical Modules
    PatientsModule,
    DoctorsModule,
    TreatmentsModule,
    RecordsModule,

    // Financial Modules
    BillingModule,

    // Administrative Modules
    ComplianceModule,
    AuditModule,
    AnalyticsModule,
    SettingsModule,
    NotificationsModule,
    MenusModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,

    // Global Exception Filter
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },

    // Global Response Transformer
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },

    // Global JWT Auth Guard (can be overridden with @Public())
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
