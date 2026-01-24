import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { AnalyticsSnapshot } from './entities/analytics-snapshot.entity';
import { Claim } from '../claims/entities/claim.entity';
import { FraudAlert } from '../fraud-detection/entities/fraud-alert.entity';
import { Payment } from '../payments/entities/payment.entity';
import { Provider } from '../providers/entities/provider.entity';
import { ClaimsModule } from '../claims/claims.module';
import { FraudDetectionModule } from '../fraud-detection/fraud-detection.module';
import { PaymentsModule } from '../payments/payments.module';
import { ProvidersModule } from '../providers/providers.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AnalyticsSnapshot,
      Claim,
      FraudAlert,
      Payment,
      Provider,
    ]),
    ClaimsModule,
    FraudDetectionModule,
    PaymentsModule,
    ProvidersModule,
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
