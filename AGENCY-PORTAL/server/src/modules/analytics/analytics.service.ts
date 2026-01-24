import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from '../patients/entities/patient.entity';
import { TreatmentRequest } from '../treatment-requests/entities/treatment-request.entity';
import { Proposal } from '../proposals/entities/proposal.entity';
import { ScheduledTreatment } from '../scheduled-treatments/entities/scheduled-treatment.entity';
import { Invoice, InvoiceStatus } from '../invoices/entities/invoice.entity';
import { Payment } from '../payments/entities/payment.entity';
import { CommissionRecord } from '../commissions/entities/commission-record.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
    @InjectRepository(TreatmentRequest)
    private treatmentRequestRepository: Repository<TreatmentRequest>,
    @InjectRepository(Proposal)
    private proposalRepository: Repository<Proposal>,
    @InjectRepository(ScheduledTreatment)
    private scheduledTreatmentRepository: Repository<ScheduledTreatment>,
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(CommissionRecord)
    private commissionRepository: Repository<CommissionRecord>,
  ) {}

  async getDashboard(agencyId: string) {
    const [
      totalPatients,
      activeTreatments,
      totalRevenue,
      pendingCommissions,
    ] = await Promise.all([
      this.patientRepository.count({ where: { agencyId } }),
      this.scheduledTreatmentRepository.count({
        where: { agencyId, status: 'scheduled' as any },
      }),
      this.getRevenueTotal(agencyId),
      this.getCommissionTotal(agencyId, 'pending'),
    ]);

    return {
      totalPatients,
      activeTreatments,
      totalRevenue,
      pendingCommissions,
    };
  }

  async getPatientsBySource(agencyId: string) {
    const result = await this.patientRepository
      .createQueryBuilder('patient')
      .select('patient.source', 'source')
      .addSelect('COUNT(*)', 'count')
      .where('patient.agencyId = :agencyId', { agencyId })
      .groupBy('patient.source')
      .getRawMany();

    return result;
  }

  async getPatientsByDemographics(agencyId: string) {
    const [byGender, byNationality] = await Promise.all([
      this.patientRepository
        .createQueryBuilder('patient')
        .select('patient.gender', 'gender')
        .addSelect('COUNT(*)', 'count')
        .where('patient.agencyId = :agencyId', { agencyId })
        .groupBy('patient.gender')
        .getRawMany(),
      this.patientRepository
        .createQueryBuilder('patient')
        .select('patient.nationality', 'nationality')
        .addSelect('COUNT(*)', 'count')
        .where('patient.agencyId = :agencyId', { agencyId })
        .groupBy('patient.nationality')
        .orderBy('count', 'DESC')
        .limit(10)
        .getRawMany(),
    ]);

    return { byGender, byNationality };
  }

  async getPatientJourneyFunnel(agencyId: string) {
    const result = await this.patientRepository
      .createQueryBuilder('patient')
      .select('patient.journeyStatus', 'status')
      .addSelect('COUNT(*)', 'count')
      .where('patient.agencyId = :agencyId', { agencyId })
      .groupBy('patient.journeyStatus')
      .getRawMany();

    return result;
  }

  async getTreatmentTrends(agencyId: string) {
    const result = await this.scheduledTreatmentRepository
      .createQueryBuilder('treatment')
      .select("TO_CHAR(treatment.scheduledDate, 'YYYY-MM')", 'month')
      .addSelect('COUNT(*)', 'count')
      .where('treatment.agencyId = :agencyId', { agencyId })
      .andWhere('treatment.scheduledDate >= :startDate', {
        startDate: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), // Last 12 months
      })
      .groupBy('month')
      .orderBy('month', 'ASC')
      .getRawMany();

    return result;
  }

  async getRevenueOverview(agencyId: string) {
    const invoices = await this.invoiceRepository.find({
      where: { agencyId },
    });

    const totalRevenue = invoices.reduce((sum, inv) => sum + Number(inv.totalAmount), 0);
    const paidRevenue = invoices
      .filter((inv) => inv.status === InvoiceStatus.PAID)
      .reduce((sum, inv) => sum + Number(inv.totalAmount), 0);
    const pendingRevenue = invoices
      .filter((inv) => inv.status === InvoiceStatus.SENT || inv.status === InvoiceStatus.VIEWED || inv.status === InvoiceStatus.PARTIALLY_PAID)
      .reduce((sum, inv) => sum + Number(inv.totalAmount), 0);

    return {
      totalRevenue,
      paidRevenue,
      pendingRevenue,
    };
  }

  async getRevenueByHospital(agencyId: string) {
    const result = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .leftJoin('invoice.hospital', 'hospital')
      .select('hospital.name', 'hospitalName')
      .addSelect('SUM(invoice.totalAmount)', 'revenue')
      .where('invoice.agencyId = :agencyId', { agencyId })
      .groupBy('hospital.id, hospital.name')
      .orderBy('revenue', 'DESC')
      .getRawMany();

    return result;
  }

  async getRevenueByProcedure(agencyId: string) {
    const result = await this.scheduledTreatmentRepository
      .createQueryBuilder('treatment')
      .select('treatment.procedureType', 'procedure')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(treatment.estimatedCost)', 'totalRevenue')
      .where('treatment.agencyId = :agencyId', { agencyId })
      .groupBy('treatment.procedureType')
      .orderBy('totalRevenue', 'DESC')
      .getRawMany();

    return result;
  }

  async getCommissionSummary(agencyId: string) {
    const [pending, approved, paid] = await Promise.all([
      this.getCommissionTotal(agencyId, 'pending'),
      this.getCommissionTotal(agencyId, 'approved'),
      this.getCommissionTotal(agencyId, 'paid'),
    ]);

    return { pending, approved, paid };
  }

  async getConversionFunnel(agencyId: string) {
    const [
      inquiries,
      requests,
      proposals,
      scheduled,
      completed,
    ] = await Promise.all([
      this.patientRepository.count({
        where: { agencyId, journeyStatus: 'inquiry' as any },
      }),
      this.treatmentRequestRepository.count({ where: { agencyId } }),
      this.proposalRepository.count({ where: { agencyId } }),
      this.scheduledTreatmentRepository.count({
        where: { agencyId, status: 'scheduled' as any },
      }),
      this.scheduledTreatmentRepository.count({
        where: { agencyId, status: 'completed' as any },
      }),
    ]);

    return {
      inquiries,
      requests,
      proposals,
      scheduled,
      completed,
      conversionRate: inquiries > 0 ? (completed / inquiries) * 100 : 0,
    };
  }

  async getMonthlyTrends(agencyId: string) {
    const startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);

    const [patients, treatments, revenue] = await Promise.all([
      this.patientRepository
        .createQueryBuilder('patient')
        .select("TO_CHAR(patient.createdAt, 'YYYY-MM')", 'month')
        .addSelect('COUNT(*)', 'count')
        .where('patient.agencyId = :agencyId', { agencyId })
        .andWhere('patient.createdAt >= :startDate', { startDate })
        .groupBy('month')
        .orderBy('month', 'ASC')
        .getRawMany(),
      this.scheduledTreatmentRepository
        .createQueryBuilder('treatment')
        .select("TO_CHAR(treatment.scheduledDate, 'YYYY-MM')", 'month')
        .addSelect('COUNT(*)', 'count')
        .where('treatment.agencyId = :agencyId', { agencyId })
        .andWhere('treatment.scheduledDate >= :startDate', { startDate })
        .groupBy('month')
        .orderBy('month', 'ASC')
        .getRawMany(),
      this.invoiceRepository
        .createQueryBuilder('invoice')
        .select("TO_CHAR(invoice.issueDate, 'YYYY-MM')", 'month')
        .addSelect('SUM(invoice.totalAmount)', 'total')
        .where('invoice.agencyId = :agencyId', { agencyId })
        .andWhere('invoice.issueDate >= :startDate', { startDate })
        .groupBy('month')
        .orderBy('month', 'ASC')
        .getRawMany(),
    ]);

    return { patients, treatments, revenue };
  }

  async getPerformance(agencyId: string) {
    const [
      averageTreatmentValue,
      averageCommissionRate,
      patientRetentionRate,
    ] = await Promise.all([
      this.getAverageTreatmentValue(agencyId),
      this.getAverageCommissionRate(agencyId),
      this.getPatientRetentionRate(agencyId),
    ]);

    return {
      averageTreatmentValue,
      averageCommissionRate,
      patientRetentionRate,
    };
  }

  // Helper methods
  private async getRevenueTotal(agencyId: string): Promise<number> {
    const result = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .select('SUM(invoice.totalAmount)', 'total')
      .where('invoice.agencyId = :agencyId', { agencyId })
      .andWhere('invoice.status = :status', { status: InvoiceStatus.PAID })
      .getRawOne();

    return Number(result?.total || 0);
  }

  private async getCommissionTotal(agencyId: string, status: string): Promise<number> {
    const result = await this.commissionRepository
      .createQueryBuilder('commission')
      .select('SUM(commission.amount)', 'total')
      .where('commission.agencyId = :agencyId', { agencyId })
      .andWhere('commission.status = :status', { status })
      .getRawOne();

    return Number(result?.total || 0);
  }

  private async getAverageTreatmentValue(agencyId: string): Promise<number> {
    const result = await this.scheduledTreatmentRepository
      .createQueryBuilder('treatment')
      .select('AVG(treatment.estimatedCost)', 'average')
      .where('treatment.agencyId = :agencyId', { agencyId })
      .getRawOne();

    return Number(result?.average || 0);
  }

  private async getAverageCommissionRate(agencyId: string): Promise<number> {
    const result = await this.commissionRepository
      .createQueryBuilder('commission')
      .select('AVG(commission.rate)', 'average')
      .where('commission.agencyId = :agencyId', { agencyId })
      .getRawOne();

    return Number(result?.average || 0);
  }

  private async getPatientRetentionRate(agencyId: string): Promise<number> {
    const [totalPatients, returningPatients] = await Promise.all([
      this.patientRepository.count({ where: { agencyId } }),
      this.patientRepository
        .createQueryBuilder('patient')
        .leftJoin('patient.treatmentRequests', 'requests')
        .where('patient.agencyId = :agencyId', { agencyId })
        .groupBy('patient.id')
        .having('COUNT(requests.id) > 1')
        .getCount(),
    ]);

    return totalPatients > 0 ? (returningPatients / totalPatients) * 100 : 0;
  }
}
