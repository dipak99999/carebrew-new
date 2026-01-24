import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Specialty } from './entities/specialty.entity';
import { Accreditation } from './entities/accreditation.entity';
import { CreateSpecialtyDto } from './dto/create-specialty.dto';
import { UpdateSpecialtyDto } from './dto/update-specialty.dto';
import { CreateAccreditationDto } from './dto/create-accreditation.dto';
import { UpdateAccreditationDto } from './dto/update-accreditation.dto';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../../common/types/admin-role.enum';

@Injectable()
export class ContentService {
  constructor(
    @InjectRepository(Specialty)
    private readonly specialtyRepository: Repository<Specialty>,
    @InjectRepository(Accreditation)
    private readonly accreditationRepository: Repository<Accreditation>,
    private readonly auditService: AuditService,
  ) {}

  // Helper function to generate slug
  private generateSlug(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  // ============ SPECIALTIES ============

  // Create specialty
  async createSpecialty(createDto: CreateSpecialtyDto, adminUserId: string) {
    // Check if specialty with same name exists
    const existing = await this.specialtyRepository.findOne({
      where: { name: createDto.name },
    });

    if (existing) {
      throw new ConflictException('Specialty with this name already exists');
    }

    const slug = this.generateSlug(createDto.name);

    const specialty = this.specialtyRepository.create({
      ...createDto,
      slug,
    });

    const saved = await this.specialtyRepository.save(specialty);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.CREATE,
      resource: 'specialty',
      resourceId: saved.id,
      details: { name: saved.name },
    });

    return saved;
  }

  // Get all specialties
  async findAllSpecialties(adminUserId: string) {
    const specialties = await this.specialtyRepository.find({
      order: { displayOrder: 'ASC', name: 'ASC' },
    });

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'specialties',
    });

    return specialties;
  }

  // Get active specialties
  async findActiveSpecialties(adminUserId: string) {
    const specialties = await this.specialtyRepository.find({
      where: { isActive: true },
      order: { displayOrder: 'ASC', name: 'ASC' },
    });

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'active_specialties',
    });

    return specialties;
  }

  // Get specialty by ID
  async findOneSpecialty(id: string, adminUserId: string) {
    const specialty = await this.specialtyRepository.findOne({ where: { id } });

    if (!specialty) {
      throw new NotFoundException('Specialty not found');
    }

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'specialty',
      resourceId: id,
    });

    return specialty;
  }

  // Update specialty
  async updateSpecialty(
    id: string,
    updateDto: UpdateSpecialtyDto,
    adminUserId: string,
  ) {
    const specialty = await this.findOneSpecialty(id, adminUserId);

    // If name is being updated, check for duplicates and update slug
    if (updateDto.name && updateDto.name !== specialty.name) {
      const existing = await this.specialtyRepository.findOne({
        where: { name: updateDto.name },
      });

      if (existing && existing.id !== id) {
        throw new ConflictException('Specialty with this name already exists');
      }

      const newSlug = this.generateSlug(updateDto.name);
      Object.assign(specialty, updateDto, { slug: newSlug });
    } else {
      Object.assign(specialty, updateDto);
    }

    const updated = await this.specialtyRepository.save(specialty);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.UPDATE,
      resource: 'specialty',
      resourceId: id,
      details: { updated: updateDto },
    });

    return updated;
  }

  // Delete (soft delete) specialty
  async deleteSpecialty(id: string, adminUserId: string) {
    const specialty = await this.findOneSpecialty(id, adminUserId);

    await this.specialtyRepository.softRemove(specialty);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.DELETE,
      resource: 'specialty',
      resourceId: id,
      details: { name: specialty.name },
    });

    return { message: 'Specialty deleted successfully' };
  }

  // ============ ACCREDITATIONS ============

  // Create accreditation
  async createAccreditation(createDto: CreateAccreditationDto, adminUserId: string) {
    // Check if accreditation with same code exists
    const existing = await this.accreditationRepository.findOne({
      where: { code: createDto.code },
    });

    if (existing) {
      throw new ConflictException('Accreditation with this code already exists');
    }

    const accreditation = this.accreditationRepository.create(createDto);
    const saved = await this.accreditationRepository.save(accreditation);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.CREATE,
      resource: 'accreditation',
      resourceId: saved.id,
      details: { name: saved.name, code: saved.code },
    });

    return saved;
  }

  // Get all accreditations
  async findAllAccreditations(adminUserId: string) {
    const accreditations = await this.accreditationRepository.find({
      order: { displayOrder: 'ASC', name: 'ASC' },
    });

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'accreditations',
    });

    return accreditations;
  }

  // Get active accreditations
  async findActiveAccreditations(adminUserId: string) {
    const accreditations = await this.accreditationRepository.find({
      where: { isActive: true },
      order: { displayOrder: 'ASC', name: 'ASC' },
    });

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'active_accreditations',
    });

    return accreditations;
  }

  // Get accreditation by ID
  async findOneAccreditation(id: string, adminUserId: string) {
    const accreditation = await this.accreditationRepository.findOne({ where: { id } });

    if (!accreditation) {
      throw new NotFoundException('Accreditation not found');
    }

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'accreditation',
      resourceId: id,
    });

    return accreditation;
  }

  // Update accreditation
  async updateAccreditation(
    id: string,
    updateDto: UpdateAccreditationDto,
    adminUserId: string,
  ) {
    const accreditation = await this.findOneAccreditation(id, adminUserId);

    // If code is being updated, check for duplicates
    if (updateDto.code && updateDto.code !== accreditation.code) {
      const existing = await this.accreditationRepository.findOne({
        where: { code: updateDto.code },
      });

      if (existing && existing.id !== id) {
        throw new ConflictException('Accreditation with this code already exists');
      }
    }

    Object.assign(accreditation, updateDto);
    const updated = await this.accreditationRepository.save(accreditation);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.UPDATE,
      resource: 'accreditation',
      resourceId: id,
      details: { updated: updateDto },
    });

    return updated;
  }

  // Delete (soft delete) accreditation
  async deleteAccreditation(id: string, adminUserId: string) {
    const accreditation = await this.findOneAccreditation(id, adminUserId);

    await this.accreditationRepository.softRemove(accreditation);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.DELETE,
      resource: 'accreditation',
      resourceId: id,
      details: { name: accreditation.name, code: accreditation.code },
    });

    return { message: 'Accreditation deleted successfully' };
  }
}
