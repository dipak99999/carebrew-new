import { Injectable, BadRequestException } from '@nestjs/common';
import { ProposalStatus } from './entities/treatment-proposal.entity';
import { TreatmentStatus } from './entities/treatment.entity';

/**
 * Workflow Service for Treatment Proposals and Treatments
 * Manages state transitions and workflow validations
 */
@Injectable()
export class WorkflowService {
  /**
   * Valid proposal status transitions
   */
  private readonly proposalTransitions: Record<ProposalStatus, ProposalStatus[]> = {
    [ProposalStatus.DRAFT]: [
      ProposalStatus.SUBMITTED,
      ProposalStatus.CANCELLED,
    ],
    [ProposalStatus.SUBMITTED]: [
      ProposalStatus.UNDER_REVIEW,
      ProposalStatus.REJECTED,
      ProposalStatus.CANCELLED,
    ],
    [ProposalStatus.UNDER_REVIEW]: [
      ProposalStatus.APPROVED,
      ProposalStatus.REJECTED,
      ProposalStatus.NEGOTIATION,
      ProposalStatus.CANCELLED,
    ],
    [ProposalStatus.APPROVED]: [
      ProposalStatus.PENDING_PATIENT_RESPONSE,
      ProposalStatus.CANCELLED,
    ],
    [ProposalStatus.REJECTED]: [],
    [ProposalStatus.PENDING_PATIENT_RESPONSE]: [
      ProposalStatus.ACCEPTED_BY_PATIENT,
      ProposalStatus.DECLINED_BY_PATIENT,
      ProposalStatus.NEGOTIATION,
      ProposalStatus.EXPIRED,
    ],
    [ProposalStatus.ACCEPTED_BY_PATIENT]: [
      ProposalStatus.CANCELLED,
    ],
    [ProposalStatus.DECLINED_BY_PATIENT]: [
      ProposalStatus.NEGOTIATION,
      ProposalStatus.CANCELLED,
    ],
    [ProposalStatus.NEGOTIATION]: [
      ProposalStatus.UNDER_REVIEW,
      ProposalStatus.CANCELLED,
    ],
    [ProposalStatus.EXPIRED]: [
      ProposalStatus.CANCELLED,
    ],
    [ProposalStatus.CANCELLED]: [],
  };

  /**
   * Valid treatment status transitions
   */
  private readonly treatmentTransitions: Record<TreatmentStatus, TreatmentStatus[]> = {
    [TreatmentStatus.SCHEDULED]: [
      TreatmentStatus.IN_PROGRESS,
      TreatmentStatus.CANCELLED,
    ],
    [TreatmentStatus.IN_PROGRESS]: [
      TreatmentStatus.ON_HOLD,
      TreatmentStatus.COMPLETED,
      TreatmentStatus.TRANSFERRED,
      TreatmentStatus.CANCELLED,
    ],
    [TreatmentStatus.ON_HOLD]: [
      TreatmentStatus.IN_PROGRESS,
      TreatmentStatus.CANCELLED,
    ],
    [TreatmentStatus.COMPLETED]: [],
    [TreatmentStatus.CANCELLED]: [],
    [TreatmentStatus.TRANSFERRED]: [],
  };

  /**
   * Validate if a proposal status transition is allowed
   */
  validateProposalTransition(
    currentStatus: ProposalStatus,
    newStatus: ProposalStatus,
  ): void {
    const allowedTransitions = this.proposalTransitions[currentStatus];

    if (!allowedTransitions || !allowedTransitions.includes(newStatus)) {
      throw new BadRequestException(
        `Invalid status transition from ${currentStatus} to ${newStatus}`,
      );
    }
  }

  /**
   * Validate if a treatment status transition is allowed
   */
  validateTreatmentTransition(
    currentStatus: TreatmentStatus,
    newStatus: TreatmentStatus,
  ): void {
    const allowedTransitions = this.treatmentTransitions[currentStatus];

    if (!allowedTransitions || !allowedTransitions.includes(newStatus)) {
      throw new BadRequestException(
        `Invalid status transition from ${currentStatus} to ${newStatus}`,
      );
    }
  }

  /**
   * Get next possible statuses for a proposal
   */
  getNextProposalStatuses(currentStatus: ProposalStatus): ProposalStatus[] {
    return this.proposalTransitions[currentStatus] || [];
  }

  /**
   * Get next possible statuses for a treatment
   */
  getNextTreatmentStatuses(currentStatus: TreatmentStatus): TreatmentStatus[] {
    return this.treatmentTransitions[currentStatus] || [];
  }

  /**
   * Check if proposal can be edited
   */
  canEditProposal(status: ProposalStatus): boolean {
    return status === ProposalStatus.DRAFT || status === ProposalStatus.NEGOTIATION;
  }

  /**
   * Check if proposal can be submitted
   */
  canSubmitProposal(status: ProposalStatus): boolean {
    return status === ProposalStatus.DRAFT;
  }

  /**
   * Check if proposal can be approved
   */
  canApproveProposal(status: ProposalStatus): boolean {
    return status === ProposalStatus.UNDER_REVIEW;
  }

  /**
   * Check if proposal can be rejected
   */
  canRejectProposal(status: ProposalStatus): boolean {
    return (
      status === ProposalStatus.SUBMITTED ||
      status === ProposalStatus.UNDER_REVIEW
    );
  }

  /**
   * Check if proposal can be sent to patient
   */
  canSendToPatient(status: ProposalStatus): boolean {
    return status === ProposalStatus.APPROVED;
  }

  /**
   * Check if treatment can be updated
   */
  canUpdateTreatment(status: TreatmentStatus): boolean {
    return (
      status === TreatmentStatus.SCHEDULED ||
      status === TreatmentStatus.IN_PROGRESS ||
      status === TreatmentStatus.ON_HOLD
    );
  }

  /**
   * Check if patient can be discharged
   */
  canDischargeTreatment(status: TreatmentStatus): boolean {
    return status === TreatmentStatus.IN_PROGRESS;
  }

  /**
   * Notify stakeholders about status changes
   * This is a placeholder for actual notification logic
   */
  async notifyStakeholders(
    entityType: 'proposal' | 'treatment',
    entityId: string,
    oldStatus: string,
    newStatus: string,
    recipients: string[],
  ): Promise<void> {
    // TODO: Implement actual notification logic
    // This could integrate with email service, SMS, push notifications, etc.
    console.log(
      `Notification: ${entityType} ${entityId} changed from ${oldStatus} to ${newStatus}`,
      `Recipients: ${recipients.join(', ')}`,
    );
  }
}
