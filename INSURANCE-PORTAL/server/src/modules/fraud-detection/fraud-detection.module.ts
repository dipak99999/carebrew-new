import { Module, forwardRef, OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FraudDetectionController } from './fraud-detection.controller';
import { FraudDetectionService } from './fraud-detection.service';
import { FraudAlert } from './entities/fraud-alert.entity';
import { Claim } from '../claims/entities/claim.entity';
import { Provider } from '../providers/entities/provider.entity';
import { User } from '../users/entities/user.entity';
import { ClaimsModule } from '../claims/claims.module';
import { NotificationsModule } from '../notifications/notifications.module';

// Import all fraud detection rules
import { DuplicateDetectionRule } from './rules/duplicate-detection.rule';
import { BillingAnomalyRule } from './rules/billing-anomaly.rule';
import { ProviderCollusionRule } from './rules/provider-collusion.rule';
import { TimelineInconsistencyRule } from './rules/timeline-inconsistency.rule';
import { ThresholdBreachRule } from './rules/threshold-breach.rule';

@Module({
  imports: [
    TypeOrmModule.forFeature([FraudAlert, Claim, Provider, User]),
    forwardRef(() => ClaimsModule),
    forwardRef(() => NotificationsModule),
  ],
  controllers: [FraudDetectionController],
  providers: [
    FraudDetectionService,
    DuplicateDetectionRule,
    BillingAnomalyRule,
    ProviderCollusionRule,
    TimelineInconsistencyRule,
    ThresholdBreachRule,
  ],
  exports: [FraudDetectionService],
})
export class FraudDetectionModule implements OnModuleInit {
  constructor(
    private moduleRef: ModuleRef,
    private fraudDetectionService: FraudDetectionService,
  ) {}

  async onModuleInit() {
    // Set up the fraud detection service in claims service after module initialization
    try {
      const claimsService = this.moduleRef.get('ClaimsService', { strict: false });
      if (claimsService && typeof claimsService.setFraudDetectionService === 'function') {
        claimsService.setFraudDetectionService(this.fraudDetectionService);
      }
    } catch (error) {
      // ClaimsService might not be available yet, which is okay
    }
  }
}
