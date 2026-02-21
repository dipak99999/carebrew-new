import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { typeOrmConfig } from './config/typeorm.config';

// Modules
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { HealthWalletModule } from './modules/health-wallet/health-wallet.module';
import { FindCareModule } from './modules/find-care/find-care.module';
import { TreatmentsModule } from './modules/treatments/treatments.module';
import { MessagesModule } from './modules/messages/messages.module';
import { BillingModule } from './modules/billing/billing.module';
import { FollowUpModule } from './modules/follow-up/follow-up.module';
import { ProfileModule } from './modules/profile/profile.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { BlockchainModule } from './modules/blockchain/blockchain.module';
import { StorageModule } from './modules/storage/storage.module';
import { EmailModule } from './common/services/email.module';
import { AddressesModule } from './modules/addresses/addresses.module';
import { RemindersModule } from './modules/reminders/reminders.module';
import { MenusModule } from './modules/menus/menus.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Database
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: typeOrmConfig,
      inject: [ConfigService],
    }),

    // Scheduling (for cron jobs)
    ScheduleModule.forRoot(),

    // Email service
    EmailModule,

    // Feature modules
    AuthModule,
    UsersModule,
    HealthWalletModule,
    FindCareModule,
    TreatmentsModule,
    MessagesModule,
    BillingModule,
    FollowUpModule,
    ProfileModule,
    NotificationsModule,
    BlockchainModule,
    StorageModule,
    AddressesModule,
    RemindersModule,
    MenusModule,
  ],
})
export class AppModule {}
