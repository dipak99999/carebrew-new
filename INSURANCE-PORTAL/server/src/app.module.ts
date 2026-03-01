import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { typeOrmConfig } from './config/typeorm.config';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { StorageModule } from './modules/storage/storage.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { ProvidersModule } from './modules/providers/providers.module';
import { ClaimsModule } from './modules/claims/claims.module';
import { FraudDetectionModule } from './modules/fraud-detection/fraud-detection.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { PreAuthorizationModule } from './modules/pre-authorization/pre-authorization.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { AuditModule } from './modules/audit/audit.module';
import { ComplianceModule } from './modules/compliance/compliance.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { MenusModule } from './modules/menus/menus.module';
import { EmailModule } from './common/services/email.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Database
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        typeOrmConfig(configService),
    }),

    // Schedule (for cron jobs)
    ScheduleModule.forRoot(),

    // Common modules
    EmailModule,

    // Feature modules
    AuthModule,
    UsersModule,
    StorageModule,
    DocumentsModule,
    ProvidersModule,
    ClaimsModule,
    FraudDetectionModule,
    PaymentsModule,
    PreAuthorizationModule,
    AnalyticsModule,
    AuditModule,
    ComplianceModule,
    NotificationsModule,
    MenusModule,
    // BlockchainModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
