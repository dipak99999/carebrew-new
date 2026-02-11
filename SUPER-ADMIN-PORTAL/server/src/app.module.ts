import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

// Configuration
import { typeOrmConfig } from './config/typeorm.config';

// Common
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { EmailModule } from './common/services/email.module';

// Modules (will be added as we create them)
import { AuthModule } from './modules/auth/auth.module';
import { AuditModule } from './modules/audit/audit.module';
// TODO: Re-enable these modules when patient portal DB is configured
// import { PatientsModule } from './modules/patients/patients.module';
// import { ProvidersModule } from './modules/providers/providers.module';
// import { TreatmentsModule } from './modules/treatments/treatments.module';
// import { AnalyticsModule } from './modules/analytics/analytics.module';
import { ContentModule } from './modules/content/content.module';
import { SettingsModule } from './modules/settings/settings.module';
import { MenusModule } from './modules/menus/menus.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Database - Super Admin DB
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: typeOrmConfig,
      inject: [ConfigService],
    }),

    // TODO: Re-enable when patient portal DB is configured
    // Database - Patient Portal DB (read-only)
    // TypeOrmModule.forRootAsync({
    //   name: 'patientPortal',
    //   imports: [ConfigModule],
    //   useFactory: patientPortalDbConfig,
    //   inject: [ConfigService],
    // }),

    // Rate Limiting
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ([
        {
          ttl: parseInt(configService.get('RATE_LIMIT_TTL')) || 60,
          limit: parseInt(configService.get('RATE_LIMIT_MAX')) || 1000,
        },
      ]),
      inject: [ConfigService],
    }),

    // Common modules
    EmailModule,

    // Feature modules
    AuthModule,
    AuditModule,
    // TODO: Re-enable these modules when patient portal DB is configured
    // PatientsModule,
    // ProvidersModule,
    // TreatmentsModule,
    // AnalyticsModule,
    ContentModule,
    SettingsModule,
    MenusModule,
  ],
  providers: [
    // Global guards
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },

    // Global filters
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },

    // Global interceptors
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule {}
