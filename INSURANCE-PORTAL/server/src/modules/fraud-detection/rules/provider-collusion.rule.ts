import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Claim } from '../../claims/entities/claim.entity';
import { Provider } from '../../providers/entities/provider.entity';

export interface ProviderCollusionResult {
  score: number;
  details: {
    claimsLast24h: number;
    recurringPatients: number;
    rejectionRate: number;
    providerFlagged: boolean;
    totalProviderClaims: number;
    riskFactors: string[];
  };
}

@Injectable()
export class ProviderCollusionRule {
  constructor(
    @InjectRepository(Claim)
    private claimRepository: Repository<Claim>,
    @InjectRepository(Provider)
    private providerRepository: Repository<Provider>,
  ) {}

  /**
   * Detect provider collusion patterns
   * Weight: 20
   * Checks for suspicious provider behavior
   */
  async detect(claim: Claim): Promise<ProviderCollusionResult> {
    let score = 0;
    const riskFactors: string[] = [];

    // Get provider details
    const provider = await this.providerRepository.findOne({
      where: { id: claim.providerId },
    });

    if (!provider) {
      return {
        score: 0,
        details: {
          claimsLast24h: 0,
          recurringPatients: 0,
          rejectionRate: 0,
          providerFlagged: false,
          totalProviderClaims: 0,
          riskFactors: ['Provider not found'],
        },
      };
    }

    // 1. Check provider's claims in last 24 hours
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    const claimsLast24h = await this.claimRepository
      .createQueryBuilder('claim')
      .where('claim.providerId = :providerId', {
        providerId: claim.providerId,
      })
      .andWhere('claim.submittedAt >= :twentyFourHoursAgo', {
        twentyFourHoursAgo,
      })
      .andWhere('claim.deletedAt IS NULL')
      .getCount();

    if (claimsLast24h > 5) {
      score += 50;
      riskFactors.push(
        `High volume: ${claimsLast24h} claims in last 24 hours`,
      );
    }

    // 2. Check for recurring patients (same patients, multiple claims)
    const recurringPatientsResult = await this.claimRepository
      .createQueryBuilder('claim')
      .select('claim.patientId', 'patientId')
      .addSelect('COUNT(*)', 'claimCount')
      .where('claim.providerId = :providerId', {
        providerId: claim.providerId,
      })
      .andWhere('claim.deletedAt IS NULL')
      .groupBy('claim.patientId')
      .having('COUNT(*) > 3')
      .getRawMany();

    const recurringPatients = recurringPatientsResult.length;

    if (recurringPatients > 3) {
      score += 30;
      riskFactors.push(
        `${recurringPatients} patients with multiple claims (>3 each)`,
      );
    }

    // 3. Calculate provider's rejection rate
    const totalClaims = provider.totalClaims || 0;
    const rejectedClaims = provider.rejectedClaims || 0;
    const rejectionRate =
      totalClaims > 0 ? (rejectedClaims / totalClaims) * 100 : 0;

    if (rejectionRate > 30) {
      score += 40;
      riskFactors.push(
        `High rejection rate: ${Math.round(rejectionRate)}%`,
      );
    }

    // 4. Check if provider is flagged
    if (provider.isFlagged) {
      score += 60;
      riskFactors.push(
        `Provider flagged: ${provider.flagReason || 'No reason specified'}`,
      );
    }

    // Cap score at 100
    score = Math.min(score, 100);

    return {
      score,
      details: {
        claimsLast24h,
        recurringPatients,
        rejectionRate: Math.round(rejectionRate * 100) / 100,
        providerFlagged: provider.isFlagged,
        totalProviderClaims: totalClaims,
        riskFactors,
      },
    };
  }
}
