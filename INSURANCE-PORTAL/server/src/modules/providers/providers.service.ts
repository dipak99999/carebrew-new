import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Provider, VerificationStatus } from './entities/provider.entity';
import {
  ProviderCredential,
  CredentialStatus,
} from './entities/provider-credential.entity';
import { User } from '../users/entities/user.entity';
import { CreateProviderDto } from './dto/create-provider.dto';
import { UpdateProviderDto } from './dto/update-provider.dto';
import { FilterProvidersDto } from './dto/filter-providers.dto';
import { CreateCredentialDto } from './dto/create-credential.dto';
import { UpdateCredentialDto } from './dto/update-credential.dto';
import { VerifyProviderDto } from './dto/verify-provider.dto';
import { UpdateNetworkStatusDto } from './dto/update-network-status.dto';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../audit/entities/audit-log.entity';

@Injectable()
export class ProvidersService {
  constructor(
    @InjectRepository(Provider)
    private readonly providerRepository: Repository<Provider>,
    @InjectRepository(ProviderCredential)
    private readonly credentialRepository: Repository<ProviderCredential>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly auditService: AuditService,
  ) {}

  // ===== CRUD Operations =====

  async create(createProviderDto: CreateProviderDto): Promise<Provider> {
    // Check if provider ID already exists
    const existingProvider = await this.providerRepository.findOne({
      where: { providerId: createProviderDto.providerId },
    });

    if (existingProvider) {
      throw new ConflictException(
        `Provider with ID ${createProviderDto.providerId} already exists`,
      );
    }

    // Check if email already exists
    const existingEmail = await this.providerRepository.findOne({
      where: { email: createProviderDto.email },
    });

    if (existingEmail) {
      throw new ConflictException(
        `Provider with email ${createProviderDto.email} already exists`,
      );
    }

    // Create provider
    const provider = this.providerRepository.create(createProviderDto);

    return await this.providerRepository.save(provider);
  }

  async findAll(
    filters: FilterProvidersDto,
  ): Promise<{
    data: Provider[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { page = 1, limit = 20, search, ...rest } = filters;

    const skip = (page - 1) * limit;

    const where: any = {};

    // Apply filters
    if (rest.type) {
      where.providerType = rest.type;
    }

    if (rest.networkStatus) {
      where.networkStatus = rest.networkStatus;
    }

    if (rest.verificationStatus) {
      where.verificationStatus = rest.verificationStatus;
    }

    if (rest.country) {
      where.country = rest.country;
    }

    if (search) {
      where.name = Like(`%${search}%`);
    }

    const [data, total] = await this.providerRepository.findAndCount({
      where,
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<Provider> {
    const provider = await this.providerRepository.findOne({
      where: { id },
    });

    if (!provider) {
      throw new NotFoundException(`Provider with ID ${id} not found`);
    }

    return provider;
  }

  async update(
    id: string,
    updateProviderDto: UpdateProviderDto,
  ): Promise<Provider> {
    const provider = await this.findOne(id);

    // Check for email conflicts if email is being updated
    if (
      updateProviderDto.email &&
      updateProviderDto.email !== provider.email
    ) {
      const existingEmail = await this.providerRepository.findOne({
        where: { email: updateProviderDto.email },
      });

      if (existingEmail) {
        throw new ConflictException(
          `Provider with email ${updateProviderDto.email} already exists`,
        );
      }
    }

    // Check for providerId conflicts if providerId is being updated
    if (
      updateProviderDto.providerId &&
      updateProviderDto.providerId !== provider.providerId
    ) {
      const existingProviderId = await this.providerRepository.findOne({
        where: { providerId: updateProviderDto.providerId },
      });

      if (existingProviderId) {
        throw new ConflictException(
          `Provider with ID ${updateProviderDto.providerId} already exists`,
        );
      }
    }

    Object.assign(provider, updateProviderDto);

    return await this.providerRepository.save(provider);
  }

  async remove(id: string): Promise<void> {
    const provider = await this.findOne(id);
    await this.providerRepository.softRemove(provider);
  }

  // ===== Verification Methods =====

  async verifyProvider(
    id: string,
    verifyProviderDto: VerifyProviderDto,
    verifiedById: string,
  ): Promise<Provider> {
    const provider = await this.findOne(id);
    const oldStatus = provider.verificationStatus;

    // Verify that the user exists
    const verifier = await this.userRepository.findOne({
      where: { id: verifiedById },
    });

    if (!verifier) {
      throw new NotFoundException(`User with ID ${verifiedById} not found`);
    }

    provider.verificationStatus = verifyProviderDto.verificationStatus;

    // Set verifiedAt timestamp only if status is VERIFIED
    if (verifyProviderDto.verificationStatus === VerificationStatus.VERIFIED) {
      provider.verifiedAt = new Date();
    } else {
      provider.verifiedAt = undefined;
    }

    const savedProvider = await this.providerRepository.save(provider);

    // Create audit log
    await this.auditService.createAuditLog(
      'provider',
      savedProvider.id,
      AuditAction.VERIFIED,
      verifiedById,
      {
        before: { verificationStatus: oldStatus },
        after: { verificationStatus: savedProvider.verificationStatus },
      },
    );

    return savedProvider;
  }

  async updateNetworkStatus(
    id: string,
    updateNetworkStatusDto: UpdateNetworkStatusDto,
  ): Promise<Provider> {
    const provider = await this.findOne(id);

    provider.networkStatus = updateNetworkStatusDto.networkStatus;

    // You may want to log the reason in an audit trail
    // For now, we'll just update the network status

    return await this.providerRepository.save(provider);
  }

  // ===== Credentials Management =====

  async addCredential(
    providerId: string,
    createCredentialDto: CreateCredentialDto,
    verifiedById?: string,
  ): Promise<ProviderCredential> {
    // Verify provider exists
    const provider = await this.findOne(providerId);

    // Check if credential with same number already exists for this provider
    const existingCredential = await this.credentialRepository.findOne({
      where: {
        providerId: provider.id,
        credentialNumber: createCredentialDto.credentialNumber,
      },
    });

    if (existingCredential) {
      throw new ConflictException(
        `Credential with number ${createCredentialDto.credentialNumber} already exists for this provider`,
      );
    }

    // Validate dates
    const issueDate = new Date(createCredentialDto.issueDate);
    const expiryDate = new Date(createCredentialDto.expiryDate);

    if (expiryDate <= issueDate) {
      throw new BadRequestException('Expiry date must be after issue date');
    }

    // Create credential
    const credential = this.credentialRepository.create({
      ...createCredentialDto,
      providerId: provider.id,
      verifiedById: verifiedById,
      verifiedAt: verifiedById ? new Date() : undefined,
    });

    return await this.credentialRepository.save(credential);
  }

  async getCredentials(providerId: string): Promise<ProviderCredential[]> {
    // Verify provider exists
    await this.findOne(providerId);

    return await this.credentialRepository.find({
      where: { providerId },
      relations: ['verifiedBy'],
      order: { createdAt: 'DESC' },
    });
  }

  async updateCredential(
    providerId: string,
    credentialId: string,
    updateCredentialDto: UpdateCredentialDto,
  ): Promise<ProviderCredential> {
    // Verify provider exists
    await this.findOne(providerId);

    // Find credential
    const credential = await this.credentialRepository.findOne({
      where: { id: credentialId, providerId },
    });

    if (!credential) {
      throw new NotFoundException(
        `Credential with ID ${credentialId} not found for this provider`,
      );
    }

    // Validate dates if being updated
    if (updateCredentialDto.issueDate || updateCredentialDto.expiryDate) {
      const issueDate = updateCredentialDto.issueDate
        ? new Date(updateCredentialDto.issueDate)
        : credential.issueDate;
      const expiryDate = updateCredentialDto.expiryDate
        ? new Date(updateCredentialDto.expiryDate)
        : credential.expiryDate;

      if (expiryDate <= issueDate) {
        throw new BadRequestException('Expiry date must be after issue date');
      }
    }

    Object.assign(credential, updateCredentialDto);

    return await this.credentialRepository.save(credential);
  }

  async deleteCredential(
    providerId: string,
    credentialId: string,
  ): Promise<void> {
    // Verify provider exists
    await this.findOne(providerId);

    // Find credential
    const credential = await this.credentialRepository.findOne({
      where: { id: credentialId, providerId },
    });

    if (!credential) {
      throw new NotFoundException(
        `Credential with ID ${credentialId} not found for this provider`,
      );
    }

    await this.credentialRepository.softRemove(credential);
  }

  // ===== Statistics Methods =====

  async getProviderStatistics(id: string): Promise<{
    provider: Provider;
    statistics: {
      totalClaims: number;
      approvedClaims: number;
      rejectedClaims: number;
      totalClaimValue: number;
      approvalRate: number;
      activeCredentials: number;
      expiredCredentials: number;
    };
  }> {
    const provider = await this.findOne(id);

    // Get credential statistics
    const credentials = await this.credentialRepository.find({
      where: { providerId: id },
    });

    const activeCredentials = credentials.filter(
      (c) => c.status === CredentialStatus.ACTIVE && new Date(c.expiryDate) > new Date(),
    ).length;

    const expiredCredentials = credentials.filter(
      (c) => c.status === CredentialStatus.EXPIRED || new Date(c.expiryDate) <= new Date(),
    ).length;

    return {
      provider,
      statistics: {
        totalClaims: provider.totalClaims,
        approvedClaims: provider.approvedClaims,
        rejectedClaims: provider.rejectedClaims,
        totalClaimValue: Number(provider.totalClaimValue),
        approvalRate: Number(provider.approvalRate),
        activeCredentials,
        expiredCredentials,
      },
    };
  }

  // This method will be called by ClaimsService when claim status changes
  async recalculateStatistics(providerId: string): Promise<void> {
    const provider = await this.findOne(providerId);

    // Note: This will be called by ClaimsService with updated values
    // The actual claim counting should be done by querying the claims
    // For now, we just save the provider to trigger any hooks
    // The ClaimsService will update the statistics fields directly

    if (provider.totalClaims > 0) {
      provider.approvalRate =
        (provider.approvedClaims / provider.totalClaims) * 100;
    } else {
      provider.approvalRate = 0;
    }

    await this.providerRepository.save(provider);
  }

  // Helper method to update provider statistics (to be called by ClaimsService)
  async updateStatistics(
    providerId: string,
    updates: {
      totalClaims?: number;
      approvedClaims?: number;
      rejectedClaims?: number;
      totalClaimValue?: number;
    },
  ): Promise<void> {
    const provider = await this.findOne(providerId);

    if (updates.totalClaims !== undefined) {
      provider.totalClaims = updates.totalClaims;
    }

    if (updates.approvedClaims !== undefined) {
      provider.approvedClaims = updates.approvedClaims;
    }

    if (updates.rejectedClaims !== undefined) {
      provider.rejectedClaims = updates.rejectedClaims;
    }

    if (updates.totalClaimValue !== undefined) {
      provider.totalClaimValue = updates.totalClaimValue;
    }

    // Recalculate approval rate
    if (provider.totalClaims > 0) {
      provider.approvalRate =
        (provider.approvedClaims / provider.totalClaims) * 100;
    } else {
      provider.approvalRate = 0;
    }

    await this.providerRepository.save(provider);
  }
}
