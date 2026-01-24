import { Injectable } from '@nestjs/common';
import { Claim } from '../../claims/entities/claim.entity';
import { APP_CONSTANTS } from '../../../config/constants';

export interface ThresholdBreachResult {
  score: number;
  details: {
    thresholdType: string;
    threshold: number;
    claimedAmount: number;
    exceededBy: number;
    coverageLimit?: number;
    usedCoverage: number;
    coverageRemaining: number;
    exceedsCoverage: boolean;
    breaches: string[];
  };
}

@Injectable()
export class ThresholdBreachRule {
  /**
   * Detect threshold breaches
   * Weight: 10
   * Checks for high-value claims and coverage breaches
   */
  async detect(claim: Claim): Promise<ThresholdBreachResult> {
    let score = 0;
    const breaches: string[] = [];
    let thresholdType = 'normal';
    let threshold = 0;

    const claimedAmount = Number(claim.claimedAmount);
    const usedCoverage = Number(claim.usedCoverage || 0);
    const coverageLimit = claim.coverageLimit
      ? Number(claim.coverageLimit)
      : null;
    const coverageRemaining = coverageLimit
      ? coverageLimit - usedCoverage
      : null;

    // 1. Critical value >$200k
    if (claimedAmount > APP_CONSTANTS.FRAUD.CRITICAL_VALUE_THRESHOLD) {
      score += 100;
      thresholdType = 'critical';
      threshold = APP_CONSTANTS.FRAUD.CRITICAL_VALUE_THRESHOLD;
      breaches.push(
        `Critical value: $${claimedAmount.toLocaleString()} exceeds $${APP_CONSTANTS.FRAUD.CRITICAL_VALUE_THRESHOLD.toLocaleString()}`,
      );
    }
    // 2. Very high value >$100k
    else if (
      claimedAmount > APP_CONSTANTS.FRAUD.VERY_HIGH_VALUE_THRESHOLD
    ) {
      score += 70;
      thresholdType = 'very_high';
      threshold = APP_CONSTANTS.FRAUD.VERY_HIGH_VALUE_THRESHOLD;
      breaches.push(
        `Very high value: $${claimedAmount.toLocaleString()} exceeds $${APP_CONSTANTS.FRAUD.VERY_HIGH_VALUE_THRESHOLD.toLocaleString()}`,
      );
    }
    // 3. High value >$50k
    else if (claimedAmount > APP_CONSTANTS.FRAUD.HIGH_VALUE_THRESHOLD) {
      score += 40;
      thresholdType = 'high';
      threshold = APP_CONSTANTS.FRAUD.HIGH_VALUE_THRESHOLD;
      breaches.push(
        `High value: $${claimedAmount.toLocaleString()} exceeds $${APP_CONSTANTS.FRAUD.HIGH_VALUE_THRESHOLD.toLocaleString()}`,
      );
    }

    // 4. Exceeds remaining coverage
    let exceedsCoverage = false;
    if (coverageRemaining !== null && claimedAmount > coverageRemaining) {
      score += 50;
      exceedsCoverage = true;
      breaches.push(
        `Exceeds remaining coverage: $${claimedAmount.toLocaleString()} > $${coverageRemaining.toLocaleString()} remaining`,
      );
    }

    // 5. Claims 100% of coverage limit in single claim
    if (
      coverageLimit &&
      claimedAmount >= coverageLimit * 0.9 &&
      usedCoverage === 0
    ) {
      score += 30;
      breaches.push(
        `Claims ${Math.round((claimedAmount / coverageLimit) * 100)}% of total coverage limit in single claim`,
      );
    }

    // Cap score at 100
    score = Math.min(score, 100);

    const exceededBy =
      threshold > 0 ? claimedAmount - threshold : 0;

    return {
      score,
      details: {
        thresholdType,
        threshold,
        claimedAmount,
        exceededBy: Math.round(exceededBy * 100) / 100,
        coverageLimit: coverageLimit || undefined,
        usedCoverage,
        coverageRemaining: coverageRemaining || 0,
        exceedsCoverage,
        breaches,
      },
    };
  }
}
