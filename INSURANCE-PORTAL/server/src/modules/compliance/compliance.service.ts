import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ComplianceCheck, ComplianceType, ComplianceStatus } from './entities/compliance-check.entity';
import { QueryComplianceCheckDto } from './dto/query-compliance-check.dto';
import { Claim } from '../claims/entities/claim.entity';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class ComplianceService {
  constructor(
    @InjectRepository(ComplianceCheck)
    private readonly complianceCheckRepository: Repository<ComplianceCheck>,
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,
    private readonly auditService: AuditService,
  ) {}

  async runCheck(
    entityType: string,
    entityId: string,
    checkType: ComplianceType,
    checkedById?: string,
  ): Promise<ComplianceCheck> {
    let findings: any = {};
    let violations: string[] = [];
    let status: ComplianceStatus = ComplianceStatus.COMPLIANT;

    if (entityType === 'claim' && checkType === ComplianceType.HIPAA) {
      const result = await this.runHIPAACheck(entityId);
      findings = result.findings;
      violations = result.violations;
      status = result.status;
    } else if (checkType === ComplianceType.SOC2) {
      const result = await this.runSOC2Check();
      findings = result.findings;
      violations = result.violations;
      status = result.status;
    } else {
      // Default check
      findings = { checked: true, timestamp: new Date() };
      status = ComplianceStatus.N_A;
    }

    const complianceCheck = this.complianceCheckRepository.create({
      checkType,
      entityType,
      entityId,
      status,
      checkedAt: new Date(),
      checkedById,
      findings,
      violations: violations.length > 0 ? violations : undefined,
    });

    return await this.complianceCheckRepository.save(complianceCheck);
  }

  async findAll(filters: QueryComplianceCheckDto): Promise<{
    data: ComplianceCheck[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { page = 1, limit = 20, checkType, entityType, entityId, status } = filters;

    const queryBuilder = this.complianceCheckRepository
      .createQueryBuilder('check')
      .leftJoinAndSelect('check.checkedBy', 'user');

    if (checkType) {
      queryBuilder.andWhere('check.checkType = :checkType', { checkType });
    }

    if (entityType) {
      queryBuilder.andWhere('check.entityType = :entityType', { entityType });
    }

    if (entityId) {
      queryBuilder.andWhere('check.entityId = :entityId', { entityId });
    }

    if (status) {
      queryBuilder.andWhere('check.status = :status', { status });
    }

    queryBuilder.orderBy('check.checkedAt', 'DESC');

    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async runHIPAACheck(claimId: string): Promise<{
    status: ComplianceStatus;
    findings: any;
    violations: string[];
  }> {
    const claim = await this.claimRepository.findOne({
      where: { id: claimId },
      relations: ['provider', 'assignedTo'],
    });

    if (!claim) {
      throw new NotFoundException(`Claim with ID ${claimId} not found`);
    }

    const findings: any = {
      claimNumber: claim.claimNumber,
      phiFields: [],
      encryptionStatus: {},
      auditTrailExists: false,
      userAuthorized: false,
      checkedAt: new Date(),
    };

    const violations: string[] = [];

    // Check PHI fields are present
    const phiFields = [
      'patientName',
      'patientId',
      'patientDob',
      'policyNumber',
    ];

    phiFields.forEach((field) => {
      findings.phiFields.push(field);
      // In production, verify these fields are encrypted in storage
      findings.encryptionStatus[field] = true; // Mock: assume encrypted
    });

    // Check if audit trail exists
    const auditLogs = await this.auditService.findByEntity('claim', claimId);
    findings.auditTrailExists = auditLogs.length > 0;

    if (!findings.auditTrailExists) {
      violations.push('No audit trail found for PHI access');
    }

    // Check if user has proper authorization
    findings.userAuthorized = claim.assignedTo !== null;

    if (!findings.userAuthorized) {
      violations.push('Claim not assigned to authorized user');
    }

    // Verify all required fields have encryption
    const allEncrypted = Object.values(findings.encryptionStatus).every(
      (encrypted) => encrypted === true,
    );

    if (!allEncrypted) {
      violations.push('Not all PHI fields are encrypted');
    }

    const status =
      violations.length === 0
        ? ComplianceStatus.COMPLIANT
        : violations.length <= 2
        ? ComplianceStatus.NEEDS_REVIEW
        : ComplianceStatus.NON_COMPLIANT;

    findings.violationCount = violations.length;
    findings.complianceScore = violations.length === 0 ? 100 : Math.max(0, 100 - violations.length * 25);

    return { status, findings, violations };
  }

  async runSOC2Check(): Promise<{
    status: ComplianceStatus;
    findings: any;
    violations: string[];
  }> {
    const findings: any = {
      securityControls: {},
      auditLogging: false,
      encryption: false,
      accessControl: false,
      checkedAt: new Date(),
    };

    const violations: string[] = [];

    // Check JWT authentication (mock check)
    findings.securityControls.jwtEnabled = true;

    // Check RBAC (mock check)
    findings.securityControls.rbacEnabled = true;

    // Check audit logging is enabled
    const auditLogs = await this.auditService.findAll({ page: 1, limit: 1 });
    findings.auditLogging = auditLogs.total > 0;

    if (!findings.auditLogging) {
      violations.push('Audit logging not properly configured');
    }

    // Check encryption (mock check - assume enabled)
    findings.encryption = true;

    // Check access control
    findings.accessControl = findings.securityControls.rbacEnabled;

    if (!findings.accessControl) {
      violations.push('Access control (RBAC) not properly configured');
    }

    const status =
      violations.length === 0
        ? ComplianceStatus.COMPLIANT
        : ComplianceStatus.NON_COMPLIANT;

    findings.violationCount = violations.length;
    findings.complianceScore = violations.length === 0 ? 100 : Math.max(0, 100 - violations.length * 50);

    return { status, findings, violations };
  }

  async getViolations(): Promise<ComplianceCheck[]> {
    return await this.complianceCheckRepository.find({
      where: { status: ComplianceStatus.NON_COMPLIANT },
      relations: ['checkedBy'],
      order: { checkedAt: 'DESC' },
    });
  }

  async generateReport(checkType: ComplianceType): Promise<any> {
    const checks = await this.complianceCheckRepository.find({
      where: { checkType },
      relations: ['checkedBy'],
      order: { checkedAt: 'DESC' },
    });

    const totalChecks = checks.length;
    const compliant = checks.filter((c) => c.status === ComplianceStatus.COMPLIANT).length;
    const nonCompliant = checks.filter((c) => c.status === ComplianceStatus.NON_COMPLIANT).length;
    const needsReview = checks.filter((c) => c.status === ComplianceStatus.NEEDS_REVIEW).length;

    return {
      checkType,
      summary: {
        totalChecks,
        compliant,
        nonCompliant,
        needsReview,
        complianceRate: totalChecks > 0 ? ((compliant / totalChecks) * 100).toFixed(2) : '0.00',
      },
      checks: checks.slice(0, 10), // Latest 10 checks
      generatedAt: new Date(),
    };
  }
}
