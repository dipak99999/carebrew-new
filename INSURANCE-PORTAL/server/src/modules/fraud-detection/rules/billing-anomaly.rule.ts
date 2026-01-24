import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Claim, ClaimType } from '../../claims/entities/claim.entity';

export interface BillingAnomalyResult {
  score: number;
  details: {
    marketAverage: number;
    variance: number;
    percentageAboveAverage: number;
    claimedAmount: number;
    riskCategory: string;
  };
}

@Injectable()
export class BillingAnomalyRule {
  // Market averages for different procedure types (mock data)
  private readonly MARKET_AVERAGES: Record<ClaimType, number> = {
    [ClaimType.MEDICAL]: 5000,
    [ClaimType.SURGICAL]: 15000,
    [ClaimType.PHARMACY]: 500,
    [ClaimType.DIAGNOSTIC]: 2000,
    [ClaimType.DENTAL]: 1000,
    [ClaimType.EMERGENCY]: 8000,
    [ClaimType.OTHER]: 3000,
  };

  constructor(
    @InjectRepository(Claim)
    private claimRepository: Repository<Claim>,
  ) {}

  /**
   * Detect billing anomalies
   * Weight: 30
   * Compare claimed amount vs market average
   */
  async detect(claim: Claim): Promise<BillingAnomalyResult> {
    let score = 0;
    let riskCategory = 'normal';

    // Get market average for this claim type
    let marketAverage = this.MARKET_AVERAGES[claim.claimType] || 3000;

    // Try to calculate actual average from similar claims in database
    try {
      const avgResult = await this.claimRepository
        .createQueryBuilder('claim')
        .select('AVG(claim.claimedAmount)', 'average')
        .where('claim.claimType = :claimType', {
          claimType: claim.claimType,
        })
        .andWhere('claim.status IN (:...statuses)', {
          statuses: ['approved', 'paid'],
        })
        .andWhere('claim.deletedAt IS NULL')
        .getRawOne();

      if (avgResult?.average && Number(avgResult.average) > 0) {
        marketAverage = Number(avgResult.average);
      }
    } catch (error) {
      // Use default market average if query fails
    }

    const claimedAmount = Number(claim.claimedAmount);
    const variance = claimedAmount - marketAverage;
    const percentageAboveAverage =
      marketAverage > 0 ? (variance / marketAverage) * 100 : 0;

    // Calculate score based on variance
    if (percentageAboveAverage > 50) {
      score = 100;
      riskCategory = 'critical';
    } else if (percentageAboveAverage > 30) {
      score = 70;
      riskCategory = 'high';
    } else if (percentageAboveAverage > 15) {
      score = 40;
      riskCategory = 'medium';
    } else if (percentageAboveAverage < -30) {
      // Suspiciously low claims can also indicate fraud
      score = 30;
      riskCategory = 'low_amount_suspicious';
    } else {
      score = 0;
      riskCategory = 'normal';
    }

    return {
      score,
      details: {
        marketAverage: Math.round(marketAverage * 100) / 100,
        variance: Math.round(variance * 100) / 100,
        percentageAboveAverage: Math.round(percentageAboveAverage * 100) / 100,
        claimedAmount,
        riskCategory,
      },
    };
  }
}
