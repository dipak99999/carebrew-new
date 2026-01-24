import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Patient } from '../patients/entities/patient.entity';
import { Treatment } from '../treatments/entities/treatment.entity';
import { Invoice } from '../billing/entities/invoice.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
    @InjectRepository(Treatment)
    private treatmentRepository: Repository<Treatment>,
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
  ) {}

  async getPatientStatistics(startDate?: Date, endDate?: Date) {
    const dateFilter = startDate && endDate
      ? { createdAt: Between(startDate, endDate) }
      : {};

    // Total patients
    const totalPatients = await this.patientRepository.count({
      where: dateFilter,
    });

    // Patients by stage
    const patientsByStage = await this.patientRepository
      .createQueryBuilder('patient')
      .select('patient.currentStage', 'stage')
      .addSelect('COUNT(*)', 'count')
      .groupBy('patient.currentStage')
      .getRawMany();

    // Patients by source
    const patientsBySource = await this.patientRepository
      .createQueryBuilder('patient')
      .select('patient.source', 'source')
      .addSelect('COUNT(*)', 'count')
      .groupBy('patient.source')
      .getRawMany();

    // Patients by nationality (top 10)
    const patientsByNationality = await this.patientRepository
      .createQueryBuilder('patient')
      .select('patient.nationality', 'nationality')
      .addSelect('COUNT(*)', 'count')
      .groupBy('patient.nationality')
      .orderBy('count', 'DESC')
      .limit(10)
      .getRawMany();

    // Monthly trend (last 12 months)
    const monthlyTrend = await this.patientRepository
      .createQueryBuilder('patient')
      .select("DATE_FORMAT(patient.createdAt, '%Y-%m')", 'month')
      .addSelect('COUNT(*)', 'count')
      .where('patient.createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH)')
      .groupBy('month')
      .orderBy('month', 'ASC')
      .getRawMany();

    return {
      totalPatients,
      patientsByStage,
      patientsBySource,
      patientsByNationality,
      monthlyTrend,
    };
  }

  async getRevenueAnalytics(startDate?: Date, endDate?: Date) {
    const dateFilter = startDate && endDate
      ? { issueDate: Between(startDate, endDate) }
      : {};

    // Total revenue
    const totalRevenue = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .select('SUM(invoice.totalAmount)', 'total')
      .addSelect('SUM(invoice.paidAmount)', 'paid')
      .addSelect('SUM(invoice.balanceDue)', 'outstanding')
      .where(dateFilter)
      .getRawOne();

    // Revenue by month
    const monthlyRevenue = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .select("DATE_FORMAT(invoice.issueDate, '%Y-%m')", 'month')
      .addSelect('SUM(invoice.totalAmount)', 'total')
      .addSelect('SUM(invoice.paidAmount)', 'paid')
      .where('invoice.issueDate >= DATE_SUB(NOW(), INTERVAL 12 MONTH)')
      .groupBy('month')
      .orderBy('month', 'ASC')
      .getRawMany();

    // Revenue by status
    const revenueByStatus = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .select('invoice.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(invoice.totalAmount)', 'amount')
      .groupBy('invoice.status')
      .getRawMany();

    return {
      totalRevenue: parseFloat(totalRevenue.total || 0),
      paidRevenue: parseFloat(totalRevenue.paid || 0),
      outstandingRevenue: parseFloat(totalRevenue.outstanding || 0),
      monthlyRevenue,
      revenueByStatus,
    };
  }

  async getConversionFunnel(startDate?: Date, endDate?: Date) {
    const dateFilter = startDate && endDate
      ? { createdAt: Between(startDate, endDate) }
      : {};

    // Count patients at each stage
    const stages = [
      'inquiry',
      'consultation_scheduled',
      'consultation_completed',
      'treatment_proposed',
      'treatment_approved',
      'admitted',
      'under_treatment',
      'discharged',
      'completed',
    ];

    const funnelData: Array<{ stage: string; count: number; percentage: string }> = [];

    for (const stage of stages) {
      const count = await this.patientRepository.count({
        where: { currentStage: stage as any, ...dateFilter },
      });

      funnelData.push({
        stage,
        count,
        percentage: '0', // Will be calculated after
      });
    }

    // Calculate conversion percentages
    const totalInquiries = funnelData[0].count || 1; // Avoid division by zero
    funnelData.forEach((item) => {
      item.percentage = ((item.count / totalInquiries) * 100).toFixed(2);
    });

    return funnelData;
  }

  async getDashboardKPIs() {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);

    // Total patients
    const totalPatients = await this.patientRepository.count();

    // Active patients (admitted or under treatment)
    const activePatients = await this.patientRepository.count({
      where: [
        { currentStage: 'admitted' as any },
        { currentStage: 'under_treatment' as any },
      ],
    });

    // New patients this month
    const newPatientsThisMonth = await this.patientRepository.count({
      where: { createdAt: Between(startOfMonth, today) },
    });

    // New patients last month
    const newPatientsLastMonth = await this.patientRepository.count({
      where: { createdAt: Between(startOfLastMonth, endOfLastMonth) },
    });

    // Revenue this month
    const revenueThisMonth = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .select('SUM(invoice.paidAmount)', 'total')
      .where({ issueDate: Between(startOfMonth, today) })
      .getRawOne();

    // Revenue last month
    const revenueLastMonth = await this.invoiceRepository
      .createQueryBuilder('invoice')
      .select('SUM(invoice.paidAmount)', 'total')
      .where({ issueDate: Between(startOfLastMonth, endOfLastMonth) })
      .getRawOne();

    // Calculate growth percentages
    const patientGrowth = newPatientsLastMonth > 0
      ? ((newPatientsThisMonth - newPatientsLastMonth) / newPatientsLastMonth * 100).toFixed(2)
      : '0.00';

    const revenueGrowth = parseFloat(revenueLastMonth?.total || 0) > 0
      ? ((parseFloat(revenueThisMonth?.total || 0) - parseFloat(revenueLastMonth?.total || 0)) / parseFloat(revenueLastMonth?.total || 0) * 100).toFixed(2)
      : '0.00';

    return {
      totalPatients,
      activePatients,
      newPatientsThisMonth,
      newPatientsLastMonth,
      patientGrowth: parseFloat(patientGrowth),
      monthlyRevenue: parseFloat(revenueThisMonth?.total || 0),
      lastMonthRevenue: parseFloat(revenueLastMonth?.total || 0),
      revenueGrowth: parseFloat(revenueGrowth),
    };
  }
}
