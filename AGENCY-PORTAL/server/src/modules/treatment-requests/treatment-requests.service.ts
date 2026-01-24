import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  TreatmentRequest,
  TreatmentRequestStatus,
} from './entities/treatment-request.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Hospital } from '../hospitals/entities/hospital.entity';
import { TeamMember } from '../team-members/entities/team-member.entity';
import { CreateTreatmentRequestDto } from './dto/create-treatment-request.dto';
import { UpdateTreatmentRequestDto } from './dto/update-treatment-request.dto';

@Injectable()
export class TreatmentRequestsService {
  constructor(
    @InjectRepository(TreatmentRequest)
    private readonly treatmentRequestRepository: Repository<TreatmentRequest>,
    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,
    @InjectRepository(Hospital)
    private readonly hospitalRepository: Repository<Hospital>,
    @InjectRepository(TeamMember)
    private readonly teamMemberRepository: Repository<TeamMember>,
  ) {}

  /**
   * Create a new treatment request
   */
  async create(
    agencyId: string,
    createDto: CreateTreatmentRequestDto,
  ): Promise<TreatmentRequest> {
    // Validate patient belongs to agency
    const patient = await this.patientRepository.findOne({
      where: { id: createDto.patientId, agencyId },
    });

    if (!patient) {
      throw new NotFoundException(
        `Patient with ID ${createDto.patientId} not found`,
      );
    }

    // Validate hospital belongs to agency
    const hospital = await this.hospitalRepository.findOne({
      where: { id: createDto.hospitalId },
    });

    if (!hospital) {
      throw new NotFoundException(
        `Hospital with ID ${createDto.hospitalId} not found`,
      );
    }

    // Validate coordinator if provided
    if (createDto.coordinatorId) {
      const coordinator = await this.teamMemberRepository.findOne({
        where: { id: createDto.coordinatorId, agencyId },
      });

      if (!coordinator) {
        throw new NotFoundException(
          `Coordinator with ID ${createDto.coordinatorId} not found`,
        );
      }
    }

    // Create treatment request
    const treatmentRequest = this.treatmentRequestRepository.create({
      ...createDto,
      agencyId,
      status: TreatmentRequestStatus.DRAFT,
      proposalCount: 0,
    });

    return await this.treatmentRequestRepository.save(treatmentRequest);
  }

  /**
   * List all treatment requests with filtering
   */
  async findAll(
    agencyId: string,
    filters?: {
      page?: number;
      limit?: number;
      search?: string;
      status?: TreatmentRequestStatus;
      patientId?: string;
      hospitalId?: string;
      coordinatorId?: string;
    },
  ): Promise<{
    data: TreatmentRequest[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      page = 1,
      limit = 20,
      search,
      status,
      patientId,
      hospitalId,
      coordinatorId,
    } = filters || {};

    const query = this.treatmentRequestRepository
      .createQueryBuilder('treatmentRequest')
      .leftJoinAndSelect('treatmentRequest.patient', 'patient')
      .leftJoinAndSelect('treatmentRequest.hospital', 'hospital')
      .leftJoinAndSelect('treatmentRequest.coordinator', 'coordinator')
      .where('treatmentRequest.agencyId = :agencyId', { agencyId });

    // Search filter
    if (search) {
      query.andWhere(
        '(treatmentRequest.treatmentType LIKE :search OR treatmentRequest.medicalCondition LIKE :search OR patient.firstName LIKE :search OR patient.lastName LIKE :search OR hospital.name LIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Status filter
    if (status) {
      query.andWhere('treatmentRequest.status = :status', { status });
    }

    // Patient filter
    if (patientId) {
      query.andWhere('treatmentRequest.patientId = :patientId', { patientId });
    }

    // Hospital filter
    if (hospitalId) {
      query.andWhere('treatmentRequest.hospitalId = :hospitalId', {
        hospitalId,
      });
    }

    // Coordinator filter
    if (coordinatorId) {
      query.andWhere('treatmentRequest.coordinatorId = :coordinatorId', {
        coordinatorId,
      });
    }

    // Pagination
    const skip = (page - 1) * limit;
    query.skip(skip).take(limit);

    // Order by most recent
    query.orderBy('treatmentRequest.createdAt', 'DESC');

    const [data, total] = await query.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
    };
  }

  /**
   * Get a single treatment request by ID
   */
  async findOne(agencyId: string, id: string): Promise<TreatmentRequest> {
    const treatmentRequest = await this.treatmentRequestRepository.findOne({
      where: { id, agencyId },
      relations: ['patient', 'hospital', 'coordinator'],
    });

    if (!treatmentRequest) {
      throw new NotFoundException(`Treatment request with ID ${id} not found`);
    }

    return treatmentRequest;
  }

  /**
   * Update a treatment request
   */
  async update(
    agencyId: string,
    id: string,
    updateDto: UpdateTreatmentRequestDto,
  ): Promise<TreatmentRequest> {
    const treatmentRequest = await this.findOne(agencyId, id);

    // Validate patient if changing
    if (updateDto.patientId && updateDto.patientId !== treatmentRequest.patientId) {
      const patient = await this.patientRepository.findOne({
        where: { id: updateDto.patientId, agencyId },
      });

      if (!patient) {
        throw new NotFoundException(
          `Patient with ID ${updateDto.patientId} not found`,
        );
      }
    }

    // Validate hospital if changing
    if (updateDto.hospitalId && updateDto.hospitalId !== treatmentRequest.hospitalId) {
      const hospital = await this.hospitalRepository.findOne({
        where: { id: updateDto.hospitalId },
      });

      if (!hospital) {
        throw new NotFoundException(
          `Hospital with ID ${updateDto.hospitalId} not found`,
        );
      }
    }

    // Validate coordinator if changing
    if (updateDto.coordinatorId) {
      const coordinator = await this.teamMemberRepository.findOne({
        where: { id: updateDto.coordinatorId, agencyId },
      });

      if (!coordinator) {
        throw new NotFoundException(
          `Coordinator with ID ${updateDto.coordinatorId} not found`,
        );
      }
    }

    // Update treatment request
    Object.assign(treatmentRequest, updateDto);
    return await this.treatmentRequestRepository.save(treatmentRequest);
  }

  /**
   * Delete a treatment request
   */
  async remove(agencyId: string, id: string): Promise<void> {
    const treatmentRequest = await this.findOne(agencyId, id);
    await this.treatmentRequestRepository.softRemove(treatmentRequest);
  }

  /**
   * Send treatment request to hospital
   */
  async send(agencyId: string, id: string): Promise<TreatmentRequest> {
    const treatmentRequest = await this.findOne(agencyId, id);

    if (treatmentRequest.status !== TreatmentRequestStatus.DRAFT) {
      throw new BadRequestException(
        'Only draft treatment requests can be sent',
      );
    }

    treatmentRequest.status = TreatmentRequestStatus.SENT;
    treatmentRequest.sentAt = new Date();

    return await this.treatmentRequestRepository.save(treatmentRequest);
  }

  /**
   * Cancel a treatment request
   */
  async cancel(agencyId: string, id: string): Promise<TreatmentRequest> {
    const treatmentRequest = await this.findOne(agencyId, id);

    if (
      treatmentRequest.status === TreatmentRequestStatus.CANCELLED ||
      treatmentRequest.status === TreatmentRequestStatus.RESPONDED
    ) {
      throw new BadRequestException(
        'Cannot cancel a treatment request that is already cancelled or has been responded to',
      );
    }

    treatmentRequest.status = TreatmentRequestStatus.CANCELLED;

    return await this.treatmentRequestRepository.save(treatmentRequest);
  }

  /**
   * Mark treatment request as viewed
   */
  async markAsViewed(agencyId: string, id: string): Promise<TreatmentRequest> {
    const treatmentRequest = await this.findOne(agencyId, id);

    if (treatmentRequest.status === TreatmentRequestStatus.SENT) {
      treatmentRequest.status = TreatmentRequestStatus.VIEWED;
      treatmentRequest.viewedAt = new Date();
      return await this.treatmentRequestRepository.save(treatmentRequest);
    }

    return treatmentRequest;
  }

  /**
   * Mark treatment request as responded
   */
  async markAsResponded(
    agencyId: string,
    id: string,
  ): Promise<TreatmentRequest> {
    const treatmentRequest = await this.findOne(agencyId, id);

    if (
      treatmentRequest.status === TreatmentRequestStatus.SENT ||
      treatmentRequest.status === TreatmentRequestStatus.VIEWED
    ) {
      treatmentRequest.status = TreatmentRequestStatus.RESPONDED;
      treatmentRequest.respondedAt = new Date();
      treatmentRequest.proposalCount += 1;
      return await this.treatmentRequestRepository.save(treatmentRequest);
    }

    return treatmentRequest;
  }

  /**
   * Get treatment requests statistics
   */
  async getStats(agencyId: string): Promise<any> {
    const total = await this.treatmentRequestRepository.count({
      where: { agencyId },
    });

    const byStatus = await this.treatmentRequestRepository
      .createQueryBuilder('tr')
      .select('tr.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .where('tr.agencyId = :agencyId', { agencyId })
      .groupBy('tr.status')
      .getRawMany();

    const statusStats = {};
    byStatus.forEach((item) => {
      statusStats[item.status] = parseInt(item.count);
    });

    return {
      total,
      byStatus: statusStats,
    };
  }
}
