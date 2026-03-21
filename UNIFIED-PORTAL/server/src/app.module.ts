import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { typeOrmConfig } from './config/typeorm.config';

// Common
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { EmailModule } from './common/services/email.module';

// ===================== HOSPITAL ADMIN MODULES =====================
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { PatientsModule } from './modules/patients/patients.module';
import { DoctorsModule } from './modules/doctors/doctors.module';
import { TreatmentsModule } from './modules/treatments/treatments.module';
import { BillingModule } from './modules/billing/billing.module';
import { RecordsModule } from './modules/records/records.module';
// import { ComplianceModule } from './modules/compliance/compliance.module'; // TODO: merge with credentials
import { AuditModule } from './modules/audit/audit.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { SettingsModule } from './modules/settings/settings.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { MenusModule } from './modules/menus/menus.module';

// ===================== DOCTOR PORTAL MODULES =====================
import { AppointmentsModule } from './modules/appointments/appointments.module';
import { AvailabilityModule } from './modules/availability/availability.module';
import { CasesModule } from './modules/cases/cases.module';
import { ClinicalNotesModule } from './modules/clinical-notes/clinical-notes.module';
import { CredentialsModule } from './modules/credentials/credentials.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { MessagesModule } from './modules/messages/messages.module';
import { StorageModule } from './modules/storage/storage.module';
import { TimelineModule } from './modules/timeline/timeline.module';

// ===================== PATIENT PORTAL MODULES =====================
import { AddressesModule } from './modules/addresses/addresses.module';
import { FindCareModule } from './modules/find-care/find-care.module';
import { FollowUpModule } from './modules/follow-up/follow-up.module';
import { HealthWalletModule } from './modules/health-wallet/health-wallet.module';
import { ProfileModule } from './modules/profile/profile.module';
import { RemindersModule } from './modules/reminders/reminders.module';

@Module({
  imports: [
    // Global Configuration
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),

    // Single Unified Database (carebrew_unified)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: typeOrmConfig,
      inject: [ConfigService],
    }),

    // Common
    EmailModule,

    // ===== Hospital Admin Core =====
    AuthModule,
    UsersModule,
    RolesModule,

    // ===== Clinical =====
    PatientsModule,
    DoctorsModule,
    TreatmentsModule,
    RecordsModule,

    // ===== Financial =====
    BillingModule,

    // ===== Administrative =====
    // ComplianceModule, // TODO: merge with credentials module — disabled to avoid duplicate entity conflict
    AuditModule,
    AnalyticsModule,
    SettingsModule,
    NotificationsModule,
    MenusModule,

    // ===== Doctor Portal Specific =====
    AppointmentsModule,
    AvailabilityModule,
    CasesModule,
    ClinicalNotesModule,
    CredentialsModule,
    DashboardModule,
    MessagesModule,
    StorageModule,
    TimelineModule,

    // ===== Patient Portal Specific =====
    AddressesModule,
    FindCareModule,
    FollowUpModule,
    HealthWalletModule,
    ProfileModule,
    RemindersModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_INTERCEPTOR, useClass: TransformInterceptor },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}
