import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Claim } from '../../claims/entities/claim.entity';

export interface DuplicateDetectionResult {
  score: number;
  details: {
    matchCount: number;
    duplicateClaimIds: string[];
    similarityPercentage: number;
    exactDuplicates: number;
    similarDuplicates: number;
    patternMatches: number;
  };
}

@Injectable()
export class DuplicateDetectionRule {
  constructor(
    @InjectRepository(Claim)
    private claimRepository: Repository<Claim>,
  ) {}

  /**
   * Detect duplicate claims
   * Weight: 25
   * Checks for exact duplicates, similar claims, and pattern matches
   */
  async detect(claim: Claim): Promise<DuplicateDetectionResult> {
    let score = 0;
    const duplicateClaimIds: string[] = [];
    let exactDuplicates = 0;
    let similarDuplicates = 0;
    let patternMatches = 0;

    // Check for exact duplicates (same patient, procedure, date, amount)
    const exactMatches = await this.claimRepository
      .createQueryBuilder('claim')
      .where('claim.patientId = :patientId', { patientId: claim.patientId })
      .andWhere('claim.procedure = :procedure', {
        procedure: claim.procedure,
      })
      .andWhere('claim.treatmentDate = :treatmentDate', {
        treatmentDate: claim.treatmentDate,
      })
      .andWhere('claim.claimedAmount = :claimedAmount', {
        claimedAmount: claim.claimedAmount,
      })
      .andWhere('claim.id != :id', { id: claim.id })
      .andWhere('claim.deletedAt IS NULL')
      .getMany();

    if (exactMatches.length > 0) {
      exactDuplicates = exactMatches.length;
      score += 100; // Exact duplicate = maximum score
      duplicateClaimIds.push(...exactMatches.map((c) => c.id));
    }

    // Check for similar claims (fuzzy match with ±10% amount variance)
    if (exactDuplicates === 0) {
      const claimedAmount = Number(claim.claimedAmount);
      const lowerBound = claimedAmount * 0.9;
      const upperBound = claimedAmount * 1.1;

      const similarMatches = await this.claimRepository
        .createQueryBuilder('claim')
        .where('claim.patientId = :patientId', { patientId: claim.patientId })
        .andWhere('claim.procedure = :procedure', {
          procedure: claim.procedure,
        })
        .andWhere('claim.treatmentDate = :treatmentDate', {
          treatmentDate: claim.treatmentDate,
        })
        .andWhere('claim.claimedAmount >= :lowerBound', { lowerBound })
        .andWhere('claim.claimedAmount <= :upperBound', { upperBound })
        .andWhere('claim.id != :id', { id: claim.id })
        .andWhere('claim.deletedAt IS NULL')
        .getMany();

      if (similarMatches.length > 0) {
        similarDuplicates = similarMatches.length;
        score += 70 * similarMatches.length; // 70 points per similar match
        duplicateClaimIds.push(...similarMatches.map((c) => c.id));
      }
    }

    // Pattern detection: same date and amount (different patient/procedure)
    if (score === 0) {
      const patternMatchesResult = await this.claimRepository
        .createQueryBuilder('claim')
        .where('claim.treatmentDate = :treatmentDate', {
          treatmentDate: claim.treatmentDate,
        })
        .andWhere('claim.claimedAmount = :claimedAmount', {
          claimedAmount: claim.claimedAmount,
        })
        .andWhere('claim.providerId = :providerId', {
          providerId: claim.providerId,
        })
        .andWhere('claim.id != :id', { id: claim.id })
        .andWhere('claim.deletedAt IS NULL')
        .getMany();

      if (patternMatchesResult.length > 0) {
        patternMatches = patternMatchesResult.length;
        score += 40 * patternMatchesResult.length; // 40 points per pattern match
        duplicateClaimIds.push(...patternMatchesResult.map((c) => c.id));
      }
    }

    // Cap score at 100
    score = Math.min(score, 100);

    // Calculate similarity percentage
    const totalMatches = exactDuplicates + similarDuplicates + patternMatches;
    const similarityPercentage =
      exactDuplicates > 0
        ? 100
        : similarDuplicates > 0
          ? 90
          : patternMatches > 0
            ? 50
            : 0;

    return {
      score,
      details: {
        matchCount: totalMatches,
        duplicateClaimIds: [...new Set(duplicateClaimIds)], // Remove duplicates
        similarityPercentage,
        exactDuplicates,
        similarDuplicates,
        patternMatches,
      },
    };
  }
}
