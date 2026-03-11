import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Agency, AgencyStatus } from './entities/agency.entity';
import { randomUUID } from 'crypto';

@Injectable()
export class AgencySyncService {
  private readonly logger = new Logger(AgencySyncService.name);

  constructor(
    @InjectDataSource('patientPortal')
    private readonly patientPortalDb: DataSource,
  ) {}

  /**
   * Sync an agency to the Patient Portal providers table
   * This creates or updates the provider record in Patient Portal
   */
  async syncAgencyToPatientPortal(agency: Agency): Promise<void> {
    try {
      // Check if provider already exists by sourceType + sourceId
      const [existing] = await this.patientPortalDb.query(
        'SELECT id FROM providers WHERE sourceType = ? AND sourceId = ?',
        ['agency_admin', agency.id],
      );

      // Determine status for Patient Portal
      const patientPortalStatus = this.mapAgencyStatus(agency.status);

      // Build specialties array
      const specialties = agency.specialties || [];

      if (existing) {
        // Update existing provider
        await this.patientPortalDb.query(
          `UPDATE providers SET
            name = ?,
            description = ?,
            specialty = ?,
            specialties = ?,
            email = ?,
            phone = ?,
            website = ?,
            address = ?,
            city = ?,
            state = ?,
            country = ?,
            postalCode = ?,
            currency = ?,
            languagesSpoken = ?,
            avatar = ?,
            status = ?,
            verified = ?,
            acceptingNewPatients = ?,
            services = ?,
            updatedAt = NOW()
          WHERE id = ?`,
          [
            agency.name,
            agency.description || '',
            specialties[0] || 'Medical Tourism Agency',
            JSON.stringify(specialties),
            agency.email,
            agency.phone || '',
            agency.website || '',
            agency.addressStreet || '',
            agency.addressCity || '',
            agency.addressState || '',
            agency.addressCountry || '',
            agency.addressZip || '',
            agency.defaultCurrency || 'USD',
            JSON.stringify(agency.languagesSupported || []),
            agency.logo || null,
            patientPortalStatus,
            agency.verified ? 1 : 0,
            1, // agencies always accepting patients
            JSON.stringify(agency.regionsServed || []),
            existing.id,
          ],
        );

        this.logger.log(
          `Updated provider ${existing.id} for agency ${agency.id} in Patient Portal`,
        );
      } else {
        // Insert new provider
        const newId = randomUUID();

        await this.patientPortalDb.query(
          `INSERT INTO providers (
            id, type, affiliationType,
            sourceType, sourceId,
            name, description, specialty, specialties,
            email, phone, website,
            address, city, state, country, postalCode,
            rating, reviewCount, verified,
            currency, languagesSpoken, avatar,
            acceptingNewPatients, services, status,
            createdAt, updatedAt
          ) VALUES (
            ?, 'agency', 'independent',
            'agency_admin', ?,
            ?, ?, ?, ?,
            ?, ?, ?,
            ?, ?, ?, ?, ?,
            0, 0, ?,
            ?, ?, ?,
            1, ?, ?,
            NOW(), NOW()
          )`,
          [
            newId,
            agency.id,
            agency.name,
            agency.description || '',
            specialties[0] || 'Medical Tourism Agency',
            JSON.stringify(specialties),
            agency.email,
            agency.phone || '',
            agency.website || '',
            agency.addressStreet || '',
            agency.addressCity || '',
            agency.addressState || '',
            agency.addressCountry || '',
            agency.addressZip || '',
            agency.verified ? 1 : 0,
            agency.defaultCurrency || 'USD',
            JSON.stringify(agency.languagesSupported || []),
            agency.logo || null,
            JSON.stringify(agency.regionsServed || []),
            patientPortalStatus,
          ],
        );

        this.logger.log(
          `Created provider ${newId} for agency ${agency.id} in Patient Portal`,
        );
      }
    } catch (error) {
      this.logger.error(
        `Failed to sync agency ${agency.id} to Patient Portal:`,
        error,
      );
      // Don't throw - sync failures shouldn't block the main operation
    }
  }

  /**
   * Remove an agency from Patient Portal providers
   */
  async removeAgencyFromPatientPortal(agencyId: string): Promise<void> {
    try {
      await this.patientPortalDb.query(
        'DELETE FROM providers WHERE sourceType = ? AND sourceId = ?',
        ['agency_admin', agencyId],
      );

      this.logger.log(`Removed agency ${agencyId} from Patient Portal providers`);
    } catch (error) {
      this.logger.error(
        `Failed to remove agency ${agencyId} from Patient Portal:`,
        error,
      );
    }
  }

  /**
   * Map agency status to Patient Portal status
   */
  private mapAgencyStatus(status: AgencyStatus): string {
    switch (status) {
      case AgencyStatus.ACTIVE:
        return 'active';
      case AgencyStatus.INACTIVE:
        return 'inactive';
      case AgencyStatus.SUSPENDED:
        return 'suspended';
      case AgencyStatus.PENDING_VERIFICATION:
      default:
        return 'pending_verification';
    }
  }
}
