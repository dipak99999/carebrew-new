import { Injectable } from '@nestjs/common';
import { Claim } from '../../claims/entities/claim.entity';

export interface TimelineInconsistencyResult {
  score: number;
  details: {
    inconsistencies: Array<{
      type: string;
      description: string;
      severity: string;
    }>;
    treatmentDate: Date;
    dischargeDate?: Date;
    submittedAt: Date;
    lengthOfStay?: number;
    daysUntilSubmission: number;
  };
}

@Injectable()
export class TimelineInconsistencyRule {
  /**
   * Detect timeline inconsistencies
   * Weight: 15
   * Checks for suspicious dates and timelines
   */
  async detect(claim: Claim): Promise<TimelineInconsistencyResult> {
    let score = 0;
    const inconsistencies: Array<{
      type: string;
      description: string;
      severity: string;
    }> = [];

    const now = new Date();
    const treatmentDate = new Date(claim.treatmentDate);
    const submittedAt = new Date(claim.submittedAt);
    const dischargeDate = claim.dischargeDate
      ? new Date(claim.dischargeDate)
      : null;

    // 1. Treatment date in future
    if (treatmentDate > now) {
      score += 100;
      inconsistencies.push({
        type: 'future_treatment',
        description: `Treatment date is in the future: ${treatmentDate.toISOString().split('T')[0]}`,
        severity: 'critical',
      });
    }

    // 2. Discharge before treatment
    if (dischargeDate && dischargeDate < treatmentDate) {
      score += 80;
      inconsistencies.push({
        type: 'discharge_before_treatment',
        description: `Discharge date (${dischargeDate.toISOString().split('T')[0]}) is before treatment date (${treatmentDate.toISOString().split('T')[0]})`,
        severity: 'critical',
      });
    }

    // 3. Claim submitted >90 days after treatment
    const daysUntilSubmission = Math.floor(
      (submittedAt.getTime() - treatmentDate.getTime()) /
        (1000 * 60 * 60 * 24),
    );

    if (daysUntilSubmission > 90) {
      score += 40;
      inconsistencies.push({
        type: 'late_submission',
        description: `Claim submitted ${daysUntilSubmission} days after treatment (>90 days)`,
        severity: 'medium',
      });
    }

    // 4. Unrealistic length of stay >365 days
    let actualLengthOfStay = claim.lengthOfStay;

    // Calculate length of stay if not provided but discharge date exists
    if (!actualLengthOfStay && dischargeDate) {
      actualLengthOfStay = Math.ceil(
        (dischargeDate.getTime() - treatmentDate.getTime()) /
          (1000 * 60 * 60 * 24),
      );
    }

    if (actualLengthOfStay && actualLengthOfStay > 365) {
      score += 60;
      inconsistencies.push({
        type: 'unrealistic_length_of_stay',
        description: `Length of stay (${actualLengthOfStay} days) exceeds 365 days`,
        severity: 'high',
      });
    }

    // 5. Negative length of stay
    if (actualLengthOfStay && actualLengthOfStay < 0) {
      score += 100;
      inconsistencies.push({
        type: 'negative_length_of_stay',
        description: `Negative length of stay: ${actualLengthOfStay} days`,
        severity: 'critical',
      });
    }

    // 6. Submitted before treatment
    if (submittedAt < treatmentDate) {
      score += 70;
      inconsistencies.push({
        type: 'submitted_before_treatment',
        description: `Claim submitted before treatment date`,
        severity: 'high',
      });
    }

    // Cap score at 100
    score = Math.min(score, 100);

    return {
      score,
      details: {
        inconsistencies,
        treatmentDate,
        dischargeDate: dischargeDate || undefined,
        submittedAt,
        lengthOfStay: actualLengthOfStay,
        daysUntilSubmission,
      },
    };
  }
}
