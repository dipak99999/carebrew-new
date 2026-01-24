import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Hospital, HospitalStatus } from './entities/hospital.entity';
import { HospitalSpecialty } from './entities/hospital-specialty.entity';
import { QueryHospitalsDto } from './dto/query-hospitals.dto';
import { CompareHospitalsDto } from './dto/compare-hospitals.dto';

@Injectable()
export class HospitalsService {
  constructor(
    @InjectRepository(Hospital)
    private readonly hospitalRepository: Repository<Hospital>,
    @InjectRepository(HospitalSpecialty)
    private readonly specialtyRepository: Repository<HospitalSpecialty>,
  ) {}

  /**
   * List all hospitals with filtering and pagination
   */
  async findAll(
    queryDto: QueryHospitalsDto,
  ): Promise<{ data: Hospital[]; total: number; page: number; limit: number }> {
    const {
      page = 1,
      limit = 20,
      search,
      country,
      city,
      specialty,
      status,
      accreditations,
      minRating,
      hasInternationalPatientDepartment,
    } = queryDto;

    const query = this.hospitalRepository
      .createQueryBuilder('hospital')
      .leftJoinAndSelect('hospital.proceduresList', 'procedures');

    // Search filter (name, city, country)
    if (search) {
      query.andWhere(
        '(hospital.name LIKE :search OR hospital.addressCity LIKE :search OR hospital.addressCountry LIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Country filter
    if (country) {
      query.andWhere('hospital.addressCountry = :country', { country });
    }

    // City filter
    if (city) {
      query.andWhere('hospital.addressCity = :city', { city });
    }

    // Specialty filter (requires procedures with matching category)
    if (specialty) {
      query.andWhere('procedures.category = :specialty', { specialty });
    }

    // Status filter
    if (status) {
      query.andWhere('hospital.status = :status', { status });
    } else {
      // Default to active hospitals only
      query.andWhere('hospital.status = :status', {
        status: HospitalStatus.ACTIVE,
      });
    }

    // Accreditations filter
    if (accreditations && accreditations.length > 0) {
      // MySQL doesn't support array operators, so we check if any accreditation matches
      const accreditationConditions = accreditations
        .map((_, index) => `hospital.accreditations LIKE :accreditation${index}`)
        .join(' OR ');
      query.andWhere(`(${accreditationConditions})`);
      accreditations.forEach((accreditation, index) => {
        query.setParameter(`accreditation${index}`, `%${accreditation}%`);
      });
    }

    // Rating filter
    if (minRating) {
      query.andWhere('hospital.rating >= :minRating', { minRating });
    }

    // International patient department filter
    if (hasInternationalPatientDepartment !== undefined) {
      query.andWhere(
        'hospital.hasInternationalPatientDepartment = :hasInternationalPatientDepartment',
        { hasInternationalPatientDepartment },
      );
    }

    // Pagination
    const skip = (page - 1) * limit;
    query.skip(skip).take(limit);

    // Order by rating and review count
    query.orderBy('hospital.rating', 'DESC').addOrderBy('hospital.reviewCount', 'DESC');

    const [data, total] = await query.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
    };
  }

  /**
   * Get a single hospital by ID with all details
   */
  async findOne(id: string): Promise<Hospital> {
    const hospital = await this.hospitalRepository.findOne({
      where: { id },
      relations: ['proceduresList'],
    });

    if (!hospital) {
      throw new NotFoundException(`Hospital with ID ${id} not found`);
    }

    return hospital;
  }

  /**
   * Search hospitals by various criteria
   */
  async search(queryDto: QueryHospitalsDto) {
    return this.findAll(queryDto);
  }

  /**
   * Compare multiple hospitals side by side
   */
  async compareHospitals(compareDto: CompareHospitalsDto): Promise<any> {
    const { hospitalIds } = compareDto;

    // Fetch all hospitals with their procedures
    const hospitals = await this.hospitalRepository.find({
      where: { id: In(hospitalIds) },
      relations: ['proceduresList'],
    });

    if (hospitals.length !== hospitalIds.length) {
      throw new NotFoundException(
        'One or more hospitals not found',
      );
    }

    // Format comparison data
    const comparison = hospitals.map((hospital) => ({
      id: hospital.id,
      name: hospital.name,
      country: hospital.addressCountry,
      city: hospital.addressCity,
      rating: hospital.rating,
      reviewCount: hospital.reviewCount,
      accreditations: hospital.accreditations,
      specialties: hospital.specialties,
      bedCount: hospital.bedCount,
      doctorCount: hospital.doctorCount,
      foundedYear: hospital.foundedYear,
      hasInternationalPatientDepartment:
        hospital.hasInternationalPatientDepartment,
      hasAirportPickup: hospital.hasAirportPickup,
      hasAccommodation: hospital.hasAccommodation,
      hasTranslationServices: hospital.hasTranslationServices,
      languagesSpoken: hospital.languagesSpoken,
      defaultCommissionRate: hospital.defaultCommissionRate,
      procedureCount: hospital.proceduresList?.length || 0,
      procedures: hospital.proceduresList,
    }));

    return {
      hospitals: comparison,
      comparisonDate: new Date(),
    };
  }

  /**
   * Get hospital specialties/procedures
   */
  async getHospitalProcedures(
    hospitalId: string,
  ): Promise<HospitalSpecialty[]> {
    // Verify hospital exists
    await this.findOne(hospitalId);

    return await this.specialtyRepository.find({
      where: { hospitalId },
      order: { category: 'ASC', procedureName: 'ASC' },
    });
  }

  /**
   * Get hospitals by country
   */
  async getHospitalsByCountry(country: string): Promise<Hospital[]> {
    return await this.hospitalRepository.find({
      where: {
        addressCountry: country,
        status: HospitalStatus.ACTIVE,
      },
      relations: ['proceduresList'],
      order: { rating: 'DESC' },
    });
  }

  /**
   * Get top-rated hospitals
   */
  async getTopRatedHospitals(limit: number = 10): Promise<Hospital[]> {
    return await this.hospitalRepository.find({
      where: { status: HospitalStatus.ACTIVE },
      order: { rating: 'DESC', reviewCount: 'DESC' },
      take: limit,
    });
  }

  /**
   * Search procedures across all hospitals
   */
  async searchProcedures(
    procedureName: string,
    category?: string,
  ): Promise<HospitalSpecialty[]> {
    const query = this.specialtyRepository
      .createQueryBuilder('specialty')
      .leftJoinAndSelect('specialty.hospital', 'hospital')
      .where('hospital.status = :status', { status: HospitalStatus.ACTIVE })
      .andWhere('specialty.isAvailable = :isAvailable', { isAvailable: true })
      .andWhere('specialty.procedureName LIKE :procedureName', {
        procedureName: `%${procedureName}%`,
      });

    if (category) {
      query.andWhere('specialty.category = :category', { category });
    }

    query.orderBy('specialty.priceMin', 'ASC');

    return await query.getMany();
  }
}
