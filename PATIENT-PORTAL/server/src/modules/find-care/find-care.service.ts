import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Repository, In } from 'typeorm';
import * as mysql from 'mysql2/promise';
import { randomUUID } from 'crypto';
import {
  Provider,
  ProviderStatus,
  ProviderType,
  AffiliationType,
  SourceType,
} from './entities/provider.entity';
import {
  SearchProvidersDto,
  SearchProvidersResponseDto,
  FilterOptionsDto,
} from './dto/search-providers.dto';

// Interface for master_user recommendation response
interface MasterUserRecommendation {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  types: string[];
  status: string;
  hospitalDetails: any;
  addressDetails: any;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class FindCareService {
  private readonly logger = new Logger(FindCareService.name);

  constructor(
    @InjectRepository(Provider)
    private readonly providerRepository: Repository<Provider>,
    private readonly configService: ConfigService,
  ) {}

  async searchProviders(
    dto: SearchProvidersDto,
  ): Promise<SearchProvidersResponseDto> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'rating',
      sortOrder = 'DESC',
    } = dto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.providerRepository
      .createQueryBuilder('provider');

    // Full-text search across name, specialty, and description
    if (dto.query) {
      queryBuilder.andWhere(
        '(provider.name LIKE :query OR provider.specialty LIKE :query OR provider.description LIKE :query)',
        { query: `%${dto.query}%` },
      );
    }

    // Filter by type (doctor/hospital)
    if (dto.type) {
      queryBuilder.andWhere('provider.type = :type', { type: dto.type });
    }

    // Filter by affiliation type
    if (dto.affiliationType) {
      queryBuilder.andWhere('provider.affiliationType = :affiliationType', {
        affiliationType: dto.affiliationType,
      });
    }

    // Filter by specialty
    if (dto.specialty) {
      queryBuilder.andWhere('provider.specialty LIKE :specialty', {
        specialty: `%${dto.specialty}%`,
      });
    }

    // Filter by location
    if (dto.country) {
      queryBuilder.andWhere('provider.country = :country', {
        country: dto.country,
      });
    }
    if (dto.city) {
      queryBuilder.andWhere('provider.city LIKE :city', {
        city: `%${dto.city}%`,
      });
    }
    if (dto.address) {
      queryBuilder.andWhere('provider.address LIKE :address', {
        address: `%${dto.address}%`,
      });
    }

    // Filter by minimum rating
    if (dto.minRating !== undefined && dto.minRating > 0) {
      queryBuilder.andWhere('provider.rating >= :minRating', {
        minRating: dto.minRating,
      });
    }

    // Filter by verification status
    if (dto.verified !== undefined) {
      queryBuilder.andWhere('provider.verified = :verified', {
        verified: dto.verified,
      });
    }

    // Sorting
    const validSortFields = [
      'rating',
      'reviewCount',
      'successRate',
      'priceRangeMin',
      'yearsOfExperience',
      'createdAt',
    ];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'rating';
    const order = sortOrder === 'ASC' ? 'ASC' : 'DESC';
    queryBuilder.orderBy(`provider.${sortField}`, order);

    // Pagination
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async searchByProcedure(
    procedureName: string,
    country?: string,
  ): Promise<Provider[]> {
    const queryBuilder = this.providerRepository
      .createQueryBuilder('provider')
      .where(
        '(provider.specialty LIKE :procedure OR provider.description LIKE :procedure)',
        { procedure: `%${procedureName}%` },
      );

    if (country) {
      queryBuilder.andWhere('provider.country = :country', { country });
    }

    return queryBuilder.orderBy('provider.rating', 'DESC').take(20).getMany();
  }

  async getFilterOptions(): Promise<FilterOptionsDto> {
    // Get unique countries
    const countries = await this.providerRepository
      .createQueryBuilder('provider')
      .select('DISTINCT provider.country', 'country')
      .where('provider.country IS NOT NULL')
      .andWhere("provider.country != ''")
      .orderBy('provider.country', 'ASC')
      .getRawMany();

    // Get unique cities
    const cities = await this.providerRepository
      .createQueryBuilder('provider')
      .select('DISTINCT provider.city', 'city')
      .where('provider.city IS NOT NULL')
      .andWhere("provider.city != ''")
      .orderBy('provider.city', 'ASC')
      .getRawMany();

    // Get unique specialties
    const specialties = await this.providerRepository
      .createQueryBuilder('provider')
      .select('DISTINCT provider.specialty', 'specialty')
      .where('provider.specialty IS NOT NULL')
      .andWhere("provider.specialty != ''")
      .orderBy('provider.specialty', 'ASC')
      .getRawMany();

    return {
      countries: countries.map((c) => c.country),
      cities: cities.map((c) => c.city),
      specialties: specialties.map((s) => s.specialty),
      affiliationTypes: Object.values(AffiliationType),
    };
  }

  async getPopularSearchTerms(): Promise<string[]> {
    return [
      'Cardiac Surgery',
      'Knee Replacement',
      'IVF Treatment',
      'Dental Implants',
      'Spine Surgery',
      'Cancer Treatment',
      'Hip Replacement',
      'Cosmetic Surgery',
      'Eye Surgery',
      'Orthopedic',
    ];
  }

  async findOne(id: string): Promise<Provider> {
    return this.providerRepository.findOne({ where: { id } });
  }

  /**
   * Get provider details - checks local providers table first, then master_user
   */
  async getProviderDetails(id: string): Promise<any> {
    // First check local providers table
    const localProvider = await this.providerRepository.findOne({ where: { id } });
    if (localProvider) {
      return localProvider;
    }

    // Fallback to master_user in Super Admin DB
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        `SELECT * FROM master_user WHERE id = ? AND status = 'active'`,
        [id],
      ) as any[];

      if (!rows || rows.length === 0) {
        return null;
      }

      const user = rows[0];

      // Parse JSON fields
      const types = typeof user.types === 'string' ? JSON.parse(user.types) : user.types || [];
      const hospitalDetails = user.hospitalDetails
        ? (typeof user.hospitalDetails === 'string' ? JSON.parse(user.hospitalDetails) : user.hospitalDetails)
        : {};
      const addressDetails = user.addressDetails
        ? (typeof user.addressDetails === 'string' ? JSON.parse(user.addressDetails) : user.addressDetails)
        : {};

      // Determine provider type
      const isHospital = types.includes('hospital');
      const isDoctor = types.includes('doctor');

      // Get name based on type
      let name = `${user.firstName || ''} ${user.lastName || ''}`.trim();
      if (isHospital && hospitalDetails.hospital?.name) {
        name = hospitalDetails.hospital.name;
      }

      return {
        id: user.id,
        type: isHospital ? 'hospital' : isDoctor ? 'doctor' : 'other',
        name: name,
        email: hospitalDetails.hospital?.email || user.email,
        phone: hospitalDetails.hospital?.phone || user.phone || '',
        website: hospitalDetails.hospital?.website || '',
        address: addressDetails.address || '',
        city: addressDetails.city || '',
        state: addressDetails.state || '',
        country: addressDetails.country || '',
        postalCode: addressDetails.pincode || '',
        specialties: hospitalDetails.specialties || [],
        specialty: hospitalDetails.specialties?.[0] || '',
        description: hospitalDetails.hospital?.description || '',
        status: user.status,
        verified: true,
        rating: 0,
        reviewCount: 0,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        // Hospital specific details
        hospitalType: hospitalDetails.hospital?.hospitalType || '',
        beds: hospitalDetails.hospital?.beds || 0,
        registrationNumber: hospitalDetails.hospital?.registrationNumber || '',
        accreditations: hospitalDetails.accreditations || [],
        facilities: hospitalDetails.facilities || [],
        services: hospitalDetails.services || [],
        workingHours: hospitalDetails.workingHours || null,
        emergencyServices: hospitalDetails.emergencyServices || false,
        insuranceAccepted: hospitalDetails.insuranceAccepted || [],
        languagesSpoken: hospitalDetails.languagesSpoken || [],
        // Images
        avatar: hospitalDetails.hospital?.logo || user.avatar || '',
        photos: hospitalDetails.photos || [],
        // Contact person
        contactPerson: {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone,
        },
      };
    } catch (error) {
      this.logger.error('Error fetching provider details from master_user:', error);
      throw error;
    } finally {
      await connection.end();
    }
  }

  async compareProviders(ids: string[]): Promise<any[]> {
    if (!ids || ids.length === 0) {
      return [];
    }

    // First try providers table
    const localProviders = await this.providerRepository.find({
      where: { id: In(ids) },
    });

    if (localProviders.length === ids.length) {
      return localProviders;
    }

    // For IDs not found locally, fetch from master_user
    const foundIds = new Set(localProviders.map((p) => p.id));
    const missingIds = ids.filter((id) => !foundIds.has(id));

    if (missingIds.length === 0) return localProviders;

    try {
      const results: any[] = [...localProviders];
      for (const id of missingIds) {
        const provider = await this.getProviderDetails(id);
        if (provider) results.push(provider);
      }
      return results;
    } catch (error) {
      this.logger.error('Error comparing providers from master_user:', error);
      return localProviders;
    }
  }

  /**
   * Get recommendations directly from master_user table
   * Filters by hasDoctorAccess/hasHospitalAccess flags and status = 'active'
   */
  async getRecommendations(type?: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      // Build query to get active users from master_user
      // Use hasDoctorAccess and hasHospitalAccess flags for reliable filtering
      let query = `SELECT * FROM master_user WHERE status = 'active'`;

      // If type is specified, filter by it using the access flags
      if (type === 'hospital') {
        query += ` AND hasHospitalAccess = 1`;
      } else if (type === 'doctor') {
        query += ` AND hasDoctorAccess = 1`;
      } else {
        // Get both hospitals and doctors (exclude patients for recommendations)
        query += ` AND (hasHospitalAccess = 1 OR hasDoctorAccess = 1)`;
      }

      this.logger.log(`Executing query: ${query}`);
      const [rows] = await connection.execute(query) as any[];
      this.logger.log(`Found ${rows.length} users from master_user`);

      // Transform master_user data to provider-like format
      const recommendations = rows.map((user: any) => {
        // Parse JSON fields
        const types = typeof user.types === 'string' ? JSON.parse(user.types || '[]') : user.types || [];
        const hospitalDetails = user.hospitalDetails
          ? (typeof user.hospitalDetails === 'string' ? JSON.parse(user.hospitalDetails) : user.hospitalDetails)
          : {};
        const addressDetails = user.addressDetails
          ? (typeof user.addressDetails === 'string' ? JSON.parse(user.addressDetails) : user.addressDetails)
          : {};
        const doctorDetails = user.doctorDetails
          ? (typeof user.doctorDetails === 'string' ? JSON.parse(user.doctorDetails) : user.doctorDetails)
          : {};

        // Determine provider type using access flags (more reliable than types array)
        // Handle different possible values: 1, true, '1', 'true'
        const hasHospitalAccess = user.hasHospitalAccess == 1 || user.hasHospitalAccess === true || user.hasHospitalAccess === '1';
        const hasDoctorAccess = user.hasDoctorAccess == 1 || user.hasDoctorAccess === true || user.hasDoctorAccess === '1';

        // Prioritize doctor over hospital when both flags are set
        // A doctor can work at a hospital, but we want to show them as a doctor
        const isDoctor = hasDoctorAccess;
        const isHospital = hasHospitalAccess && !hasDoctorAccess;

        this.logger.log(`User ${user.id}: hasDoctorAccess=${user.hasDoctorAccess}, hasHospitalAccess=${user.hasHospitalAccess}, isDoctor=${isDoctor}, isHospital=${isHospital}`);

        // Get name based on type
        let name = `${user.firstName || ''} ${user.lastName || ''}`.trim();
        let specialty = '';
        let specialties: string[] = [];

        if (isHospital && hospitalDetails.hospital?.name) {
          name = hospitalDetails.hospital.name;
          specialties = hospitalDetails.specialties || [];
          specialty = specialties[0] || '';
        } else if (isDoctor) {
          // For doctors, prefix with "Dr." if not already
          if (!name.toLowerCase().startsWith('dr.') && !name.toLowerCase().startsWith('dr ')) {
            name = `Dr. ${name}`;
          }
          specialty = doctorDetails?.specialization || doctorDetails?.specialty || '';
          specialties = specialty ? [specialty] : [];
        }

        return {
          id: user.id,
          type: isHospital ? 'hospital' : isDoctor ? 'doctor' : 'other',
          name: name,
          email: isHospital ? (hospitalDetails.hospital?.email || user.email) : user.email,
          phone: isHospital ? (hospitalDetails.hospital?.phone || user.phone || '') : (user.phone || ''),
          website: hospitalDetails.hospital?.website || '',
          address: addressDetails.address || '',
          city: addressDetails.city || '',
          state: addressDetails.state || '',
          country: addressDetails.country || '',
          postalCode: addressDetails.pincode || '',
          specialties: specialties,
          specialty: specialty,
          status: user.status,
          verified: true,
          rating: 0,
          reviewCount: 0,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          // Additional details
          hospitalType: hospitalDetails.hospital?.hospitalType || '',
          beds: hospitalDetails.hospital?.beds || 0,
          accreditations: hospitalDetails.accreditations || [],
          // Doctor specific
          licenseNumber: doctorDetails?.licenseNumber || '',
          yearsOfExperience: doctorDetails?.yearsOfExperience || 0,
        };
      });

      return {
        data: recommendations,
        total: recommendations.length,
      };
    } catch (error) {
      this.logger.error('Error fetching recommendations from master_user:', error);
      throw error;
    } finally {
      await connection.end();
    }
  }

  /**
   * Get Super Admin database connection
   */
  private async getSuperAdminConnection(): Promise<mysql.Connection> {
    return mysql.createConnection({
      host: this.configService.get('DB_HOST') || 'localhost',
      port: parseInt(this.configService.get('DB_PORT') || '3306'),
      user: this.configService.get('DB_USERNAME') || 'root',
      password: this.configService.get('DB_PASSWORD'),
      database: 'carebrew_super_admin',
    });
  }

  /**
   * Sync hospitals from master_user table to providers table
   */
  async syncHospitalsFromMasterUser(): Promise<{ message: string; synced: number }> {
    const connection = await this.getSuperAdminConnection();
    let syncedCount = 0;

    try {
      // Get all hospitals from master_user
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE hasHospitalAccess = 1',
      ) as any[];

      for (const user of rows) {
        try {
          // Parse hospitalDetails and addressDetails
          const hospitalDetails = user.hospitalDetails
            ? (typeof user.hospitalDetails === 'string'
                ? JSON.parse(user.hospitalDetails)
                : user.hospitalDetails)
            : { hospital: {} };

          const addressDetails = user.addressDetails
            ? (typeof user.addressDetails === 'string'
                ? JSON.parse(user.addressDetails)
                : user.addressDetails)
            : {};

          const hospitalName = hospitalDetails.hospital?.name || `${user.firstName} ${user.lastName} Hospital`;
          const hospitalEmail = hospitalDetails.hospital?.email || user.email;
          const hospitalPhone = hospitalDetails.hospital?.phone || user.phone || '';
          const specialties = hospitalDetails.specialties || [];

          // Check if provider already exists by sourceId or email
          let existingProvider = await this.providerRepository.findOne({
            where: {
              sourceType: SourceType.HOSPITAL_ADMIN,
              sourceId: user.id,
            },
          });

          // Also check by email if not found by sourceId
          if (!existingProvider) {
            existingProvider = await this.providerRepository.findOne({
              where: {
                email: hospitalEmail,
                type: ProviderType.HOSPITAL,
              },
            });
          }

          if (existingProvider) {
            // Update existing
            existingProvider.sourceType = SourceType.HOSPITAL_ADMIN;
            existingProvider.sourceId = user.id;
            existingProvider.name = hospitalName;
            existingProvider.email = hospitalEmail;
            existingProvider.phone = hospitalPhone;
            existingProvider.website = hospitalDetails.hospital?.website || '';
            existingProvider.address = addressDetails.address || 'N/A';
            existingProvider.city = addressDetails.city || 'N/A';
            existingProvider.state = addressDetails.state || '';
            existingProvider.country = addressDetails.country || 'N/A';
            existingProvider.postalCode = addressDetails.pincode || '';
            existingProvider.specialty = specialties[0] || '';
            existingProvider.specialties = specialties;
            existingProvider.status = ProviderStatus.ACTIVE;
            existingProvider.verified = true;

            await this.providerRepository.save(existingProvider);
            this.logger.log(`Updated hospital provider: ${hospitalName}`);
          } else {
            // Create new provider
            const newProvider = this.providerRepository.create({
              id: randomUUID(),
              type: ProviderType.HOSPITAL,
              affiliationType: AffiliationType.INDEPENDENT,
              sourceType: SourceType.HOSPITAL_ADMIN,
              sourceId: user.id,
              name: hospitalName,
              email: hospitalEmail,
              phone: hospitalPhone,
              website: hospitalDetails.hospital?.website || '',
              address: addressDetails.address || 'N/A',
              city: addressDetails.city || 'N/A',
              state: addressDetails.state || '',
              country: addressDetails.country || 'N/A',
              postalCode: addressDetails.pincode || '',
              specialty: specialties[0] || '',
              specialties: specialties,
              rating: 0,
              reviewCount: 0,
              verified: true,
              status: ProviderStatus.ACTIVE,
              acceptingNewPatients: true,
            });

            await this.providerRepository.save(newProvider);
            this.logger.log(`Created hospital provider: ${hospitalName}`);
          }

          syncedCount++;
        } catch (error) {
          this.logger.error(`Failed to sync hospital for user ${user.id}:`, error);
        }
      }

      return {
        message: `Successfully synced ${syncedCount} hospitals from master_user`,
        synced: syncedCount,
      };
    } finally {
      await connection.end();
    }
  }
}
