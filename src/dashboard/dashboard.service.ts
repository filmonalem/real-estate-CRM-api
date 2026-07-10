import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Property } from '../properties/entities/property.entity';
import { Customer } from '../customers/entities/customer.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { Reservation } from '../reservations/entities/reservation.entity';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import {
  PropertyStatus, CustomerType, CustomerStatus, TransactionType,
} from '../common/enums';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Property) private propertyRepo: Repository<Property>,
    @InjectRepository(Customer) private customerRepo: Repository<Customer>,
    @InjectRepository(Transaction) private transactionRepo: Repository<Transaction>,
    @InjectRepository(Reservation) private reservationRepo: Repository<Reservation>,
    private activityLogs: ActivityLogsService,
  ) {}

  async getStats() {
    const [
      totalProperties,
      availableProperties,
      reservedProperties,
      soldProperties,
      rentedProperties,
      totalCustomers,
      activeLeads,
      totalTransactions,
      pendingReservations,
    ] = await Promise.all([
      this.propertyRepo.count(),
      this.propertyRepo.count({ where: { status: PropertyStatus.AVAILABLE } }),
      this.propertyRepo.count({ where: { status: PropertyStatus.RESERVED } }),
      this.propertyRepo.count({ where: { status: PropertyStatus.SOLD } }),
      this.propertyRepo.count({ where: { status: PropertyStatus.RENTED } }),
      this.customerRepo.count(),
      this.customerRepo.count({ where: { status: CustomerStatus.LEAD } }),
      this.transactionRepo.count(),
      this.reservationRepo.count(),
    ]);

    return {
      properties: {
        total: totalProperties,
        available: availableProperties,
        reserved: reservedProperties,
        sold: soldProperties,
        rented: rentedProperties,
      },
      customers: {
        total: totalCustomers,
        activeLeads,
      },
      transactions: {
        total: totalTransactions,
      },
      reservations: {
        pending: pendingReservations,
      },
    };
  }

  async getCustomerStats() {
    const [buyers, tenants, owners, investors] = await Promise.all([
      this.customerRepo.count({ where: { customerType: CustomerType.BUYER } }),
      this.customerRepo.count({ where: { customerType: CustomerType.TENANT } }),
      this.customerRepo.count({ where: { customerType: CustomerType.OWNER } }),
      this.customerRepo.count({ where: { customerType: CustomerType.INVESTOR } }),
    ]);

    const statusBreakdown = await this.customerRepo
      .createQueryBuilder('c')
      .select('c.status', 'status')
      .addSelect('COUNT(c.id)', 'count')
      .groupBy('c.status')
      .getRawMany();

    return {
      byType: { buyers, tenants, owners, investors },
      byStatus: statusBreakdown.map((s) => ({ status: s.status, count: parseInt(s.count) })),
    };
  }

  async getRevenue(year?: number) {
    const targetYear = year || new Date().getFullYear();

    const monthly = await this.transactionRepo
      .createQueryBuilder('t')
      .select("TO_CHAR(t.transactionDate, 'Month')", 'month')
      .addSelect("EXTRACT(MONTH FROM t.transactionDate)", 'monthNum')
      .addSelect('SUM(t.paidAmount)', 'revenue')
      .where("EXTRACT(YEAR FROM t.transactionDate) = :year", { year: targetYear })
      .andWhere("t.paymentStatus != 'PENDING'")
      .groupBy("TO_CHAR(t.transactionDate, 'Month'), EXTRACT(MONTH FROM t.transactionDate)")
      .orderBy("EXTRACT(MONTH FROM t.transactionDate)", 'ASC')
      .getRawMany();

    const totalRevenue = await this.transactionRepo
      .createQueryBuilder('t')
      .select('SUM(t.paidAmount)', 'total')
      .where("t.paymentStatus != 'PENDING'")
      .getRawOne();

    const byType = await this.transactionRepo
      .createQueryBuilder('t')
      .select('t.transactionType', 'type')
      .addSelect('SUM(t.paidAmount)', 'revenue')
      .addSelect('COUNT(t.id)', 'count')
      .where("t.paymentStatus != 'PENDING'")
      .groupBy('t.transactionType')
      .getRawMany();

    return {
      totalRevenue: parseFloat(totalRevenue?.total || '0'),
      monthlyRevenue: monthly.map((r) => ({
        month: r.month.trim(),
        revenue: parseFloat(r.revenue || '0'),
      })),
      byType: byType.map((r) => ({
        type: r.type,
        revenue: parseFloat(r.revenue || '0'),
        count: parseInt(r.count || '0'),
      })),
    };
  }

  async getOccupancy() {
    const total = await this.propertyRepo.count();
    if (total === 0) return { occupancyRate: 0, breakdown: [] };

    const occupied = await this.propertyRepo.count({
      where: [{ status: PropertyStatus.RENTED }, { status: PropertyStatus.SOLD }],
    });

    const monthly = await this.transactionRepo
      .createQueryBuilder('t')
      .select("TO_CHAR(t.transactionDate, 'Month')", 'month')
      .addSelect("EXTRACT(MONTH FROM t.transactionDate)", 'monthNum')
      .addSelect('COUNT(DISTINCT t.propertyId)', 'count')
      .where("t.transactionType IN ('RENT', 'LEASE')")
      .groupBy("TO_CHAR(t.transactionDate, 'Month'), EXTRACT(MONTH FROM t.transactionDate)")
      .orderBy("EXTRACT(MONTH FROM t.transactionDate)", 'ASC')
      .getRawMany();

    return {
      occupancyRate: total > 0 ? Math.round((occupied / total) * 100) : 0,
      totalProperties: total,
      occupiedProperties: occupied,
      monthly: monthly.map((r) => ({
        month: r.month.trim(),
        count: parseInt(r.count || '0'),
        rate: total > 0 ? Math.round((parseInt(r.count || '0') / total) * 100) : 0,
      })),
    };
  }

  async getRecentActivity() {
    return this.activityLogs.getRecentActivity(15);
  }
}
