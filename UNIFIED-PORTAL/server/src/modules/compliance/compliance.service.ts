import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, MoreThanOrEqual, Between } from 'typeorm';
import {
  Credential,
  CredentialVerificationStatus,
  CredentialStatus,
  CredentialEntityType,
} from './entities/credential.entity';
import { Hospital } from '../settings/entities/hospital.entity';
import { Doctor } from '../doctors/entities/doctor.entity';
import { CreateCredentialDto } from './dto/create-credential.dto';
import { UpdateCredentialDto } from './dto/update-credential.dto';
import { VerifyCredentialDto } from './dto/verify-credential.dto';
import * as crypto from 'crypto';

@Injectable()
export class ComplianceService {
  constructor(
    @InjectRepository(Credential)
    private readonly credentialRepository: Repository<Credential>,
    @InjectRepository(Hospital)
    private readonly hospitalRepository: Repository<Hospital>,
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
  ) {}

  /**
   * Create a new credential
   */
  async create(createDto: CreateCredentialDto): Promise<Credential> {
    // Verify entity exists
    await this.verifyEntityExists(createDto.entityType, createDto.entityId);

    // Validate expiry date logic
    if (!createDto.isLifetime && !createDto.expiryDate) {
      throw new BadRequestException(
        'Expiry date is required for non-lifetime credentials',
      );
    }

    const credential = this.credentialRepository.create({
      ...createDto,
      issueDate: new Date(createDto.issueDate),
      expiryDate: createDto.expiryDate ? new Date(createDto.expiryDate) : null,
      isLifetime: createDto.isLifetime || false,
      verificationStatus: CredentialVerificationStatus.PENDING,
      status: CredentialStatus.ACTIVE,
    } as any);

    return await this.credentialRepository.save(credential) as any;
  }

  /**
   * Get all credentials with pagination
   */
  async findAll(page: number = 1, limit: number = 10): Promise<{
    data: Credential[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const [data, total] = await this.credentialRepository.findAndCount({
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
      relations: ['verifiedBy'],
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get a credential by ID
   */
  async findOne(id: string): Promise<Credential> {
    const credential = await this.credentialRepository.findOne({
      where: { id },
      relations: ['verifiedBy'],
    });

    if (!credential) {
      throw new NotFoundException(`Credential with ID '${id}' not found`);
    }

    return credential;
  }

  /**
   * Update a credential
   */
  async update(
    id: string,
    updateDto: UpdateCredentialDto,
  ): Promise<Credential> {
    const credential = await this.findOne(id);

    // If entity is being changed, verify it exists
    if (
      updateDto.entityType &&
      updateDto.entityId &&
      (updateDto.entityType !== credential.entityType ||
        updateDto.entityId !== credential.entityId)
    ) {
      await this.verifyEntityExists(updateDto.entityType, updateDto.entityId);
    }

    Object.assign(credential, {
      ...updateDto,
      issueDate: updateDto.issueDate
        ? new Date(updateDto.issueDate)
        : credential.issueDate,
      expiryDate: updateDto.expiryDate
        ? new Date(updateDto.expiryDate)
        : credential.expiryDate,
    });

    return await this.credentialRepository.save(credential);
  }

  /**
   * Delete a credential (soft delete)
   */
  async remove(id: string): Promise<void> {
    const credential = await this.findOne(id);
    await this.credentialRepository.softRemove(credential);
  }

  /**
   * Verify a credential
   */
  async verifyCredential(
    id: string,
    verifyDto: VerifyCredentialDto,
    verifiedById: string,
  ): Promise<Credential> {
    const credential = await this.findOne(id);

    // Generate blockchain hash if not provided
    const blockchainHash =
      verifyDto.blockchainHash ||
      this.generateBlockchainHash(
        credential.credentialNumber || credential.id,
      );

    credential.verificationStatus = verifyDto.verificationStatus;
    credential.verificationNotes = verifyDto.verificationNotes ?? null;
    credential.blockchainHash = blockchainHash;
    credential.isBlockchainVerified = true;
    credential.verifiedById = verifiedById;
    credential.verifiedAt = new Date();

    return await this.credentialRepository.save(credential);
  }

  /**
   * Get credentials expiring within X days
   */
  async getExpiringCredentials(
    days: number = 30,
    page: number = 1,
    limit: number = 20,
  ): Promise<{
    data: Credential[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + days);

    const [data, total] = await this.credentialRepository.findAndCount({
      where: {
        isLifetime: false,
        expiryDate: Between(today, futureDate),
        status: CredentialStatus.ACTIVE,
      },
      skip,
      take: limit,
      order: { expiryDate: 'ASC' },
      relations: ['verifiedBy'],
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get credentials for a specific entity
   */
  async getEntityCredentials(
    entityType: CredentialEntityType,
    entityId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<{
    data: Credential[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const [data, total] = await this.credentialRepository.findAndCount({
      where: { entityType, entityId },
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
      relations: ['verifiedBy'],
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Calculate compliance score for an entity
   */
  async calculateComplianceScore(
    entityType: CredentialEntityType,
    entityId: string,
  ): Promise<{
    score: number;
    totalCredentials: number;
    verifiedCredentials: number;
    pendingCredentials: number;
    rejectedCredentials: number;
    expiredCredentials: number;
    expiringCredentials: number;
  }> {
    const credentials = await this.credentialRepository.find({
      where: { entityType, entityId },
    });

    const totalCredentials = credentials.length;
    const verifiedCredentials = credentials.filter(
      (c) => c.verificationStatus === CredentialVerificationStatus.VERIFIED,
    ).length;
    const pendingCredentials = credentials.filter(
      (c) => c.verificationStatus === CredentialVerificationStatus.PENDING,
    ).length;
    const rejectedCredentials = credentials.filter(
      (c) => c.verificationStatus === CredentialVerificationStatus.REJECTED,
    ).length;

    // Count expired credentials
    const today = new Date();
    const expiredCredentials = credentials.filter(
      (c) =>
        !c.isLifetime &&
        c.expiryDate &&
        new Date(c.expiryDate) < today,
    ).length;

    // Count expiring within 30 days
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);
    const expiringCredentials = credentials.filter(
      (c) =>
        !c.isLifetime &&
        c.expiryDate &&
        new Date(c.expiryDate) >= today &&
        new Date(c.expiryDate) <= thirtyDaysFromNow,
    ).length;

    // Calculate score: (verified / total) * 100
    const score =
      totalCredentials > 0
        ? Math.round((verifiedCredentials / totalCredentials) * 100)
        : 0;

    return {
      score,
      totalCredentials,
      verifiedCredentials,
      pendingCredentials,
      rejectedCredentials,
      expiredCredentials,
      expiringCredentials,
    };
  }

  /**
   * Check expirations and update status (background job)
   */
  async checkExpirations(): Promise<{
    expiredCount: number;
    alertsToSend: number;
  }> {
    const today = new Date();

    // Find and update expired credentials
    const expiredCredentials = await this.credentialRepository.find({
      where: {
        isLifetime: false,
        expiryDate: LessThanOrEqual(today),
        status: CredentialStatus.ACTIVE,
      },
    });

    for (const credential of expiredCredentials) {
      credential.status = CredentialStatus.EXPIRED;
      credential.verificationStatus = CredentialVerificationStatus.EXPIRED;
      await this.credentialRepository.save(credential);
    }

    // Find credentials needing expiry alerts
    const credentialsNeedingAlert = await this.credentialRepository
      .createQueryBuilder('credential')
      .where('credential.isLifetime = :isLifetime', { isLifetime: false })
      .andWhere('credential.expiryAlertSent = :alertSent', { alertSent: false })
      .andWhere('credential.status = :status', {
        status: CredentialStatus.ACTIVE,
      })
      .andWhere(
        'DATEDIFF(credential.expiryDate, :today) <= credential.daysBeforeExpiryAlert',
        { today },
      )
      .getMany();

    // Mark alerts as sent (in production, you would actually send emails/notifications here)
    for (const credential of credentialsNeedingAlert) {
      credential.expiryAlertSent = true;
      await this.credentialRepository.save(credential);
    }

    return {
      expiredCount: expiredCredentials.length,
      alertsToSend: credentialsNeedingAlert.length,
    };
  }

  /**
   * Get overall compliance statistics
   */
  async getOverallStatistics(): Promise<{
    totalCredentials: number;
    byEntityType: Record<CredentialEntityType, number>;
    byVerificationStatus: Record<CredentialVerificationStatus, number>;
    byStatus: Record<CredentialStatus, number>;
    expiringIn30Days: number;
    expired: number;
  }> {
    const credentials = await this.credentialRepository.find();

    const byEntityType = {} as Record<CredentialEntityType, number>;
    Object.values(CredentialEntityType).forEach((type) => {
      byEntityType[type] = credentials.filter((c) => c.entityType === type).length;
    });

    const byVerificationStatus = {} as Record<CredentialVerificationStatus, number>;
    Object.values(CredentialVerificationStatus).forEach((status) => {
      byVerificationStatus[status] = credentials.filter(
        (c) => c.verificationStatus === status,
      ).length;
    });

    const byStatus = {} as Record<CredentialStatus, number>;
    Object.values(CredentialStatus).forEach((status) => {
      byStatus[status] = credentials.filter((c) => c.status === status).length;
    });

    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);

    const expiringIn30Days = credentials.filter(
      (c) =>
        !c.isLifetime &&
        c.expiryDate &&
        new Date(c.expiryDate) >= today &&
        new Date(c.expiryDate) <= thirtyDaysFromNow,
    ).length;

    const expired = credentials.filter(
      (c) =>
        !c.isLifetime &&
        c.expiryDate &&
        new Date(c.expiryDate) < today,
    ).length;

    return {
      totalCredentials: credentials.length,
      byEntityType,
      byVerificationStatus,
      byStatus,
      expiringIn30Days,
      expired,
    };
  }

  /**
   * Generate blockchain hash for credential verification
   */
  private generateBlockchainHash(credentialIdentifier: string): string {
    const hash = crypto.createHash('sha256');
    hash.update(credentialIdentifier);
    hash.update(Date.now().toString());
    return hash.digest('hex');
  }

  /**
   * Verify entity exists
   */
  private async verifyEntityExists(
    entityType: CredentialEntityType,
    entityId: string,
  ): Promise<void> {
    if (entityType === CredentialEntityType.HOSPITAL) {
      const hospital = await this.hospitalRepository.findOne({
        where: { id: entityId },
      });
      if (!hospital) {
        throw new NotFoundException(`Hospital with ID '${entityId}' not found`);
      }
    } else if (entityType === CredentialEntityType.DOCTOR) {
      const doctor = await this.doctorRepository.findOne({
        where: { id: entityId },
      });
      if (!doctor) {
        throw new NotFoundException(`Doctor with ID '${entityId}' not found`);
      }
    }
  }
}
