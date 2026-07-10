import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DashboardService } from '../dashboard.service';
import { Property } from '../../properties/entities/property.entity';
import { Customer } from '../../customers/entities/customer.entity';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { Reservation } from '../../reservations/entities/reservation.entity';
import { ActivityLogsService } from '../../activity-logs/activity-logs.service';
import { PropertyStatus, CustomerType, CustomerStatus } from '../../common/enums';

const makeQB = (rawResult: any[] = []) => ({
  select: jest.fn().mockReturnThis(),
  addSelect: jest.fn().mockReturnThis(),
  where: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  groupBy: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  getRawMany: jest.fn().mockResolvedValue(rawResult),
  getRawOne: jest.fn().mockResolvedValue({ total: '1000000' }),
});

const mockPropertyRepo = {
  count: jest.fn(),
  createQueryBuilder: jest.fn(),
};

const mockCustomerRepo = {
  count: jest.fn(),
  createQueryBuilder: jest.fn(),
};

const mockTransactionRepo = {
  count: jest.fn(),
  createQueryBuilder: jest.fn(),
};

const mockReservationRepo = {
  count: jest.fn(),
};

const mockActivityLogs = {
  getRecentActivity: jest.fn().mockResolvedValue([]),
};

describe('DashboardService', () => {
  let service: DashboardService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: getRepositoryToken(Property), useValue: mockPropertyRepo },
        { provide: getRepositoryToken(Customer), useValue: mockCustomerRepo },
        { provide: getRepositoryToken(Transaction), useValue: mockTransactionRepo },
        { provide: getRepositoryToken(Reservation), useValue: mockReservationRepo },
        { provide: ActivityLogsService, useValue: mockActivityLogs },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
    jest.clearAllMocks();
  });

  describe('getStats', () => {
    it('should return aggregated platform stats', async () => {
      mockPropertyRepo.count.mockResolvedValue(100);
      mockCustomerRepo.count.mockResolvedValue(250);
      mockTransactionRepo.count.mockResolvedValue(50);
      mockReservationRepo.count.mockResolvedValue(15);

      const result = await service.getStats();

      expect(result.properties.total).toBe(100);
      expect(result.customers.total).toBe(250);
      expect(result.transactions.total).toBe(50);
    });
  });

  describe('getCustomerStats', () => {
    it('should return customer type breakdown', async () => {
      mockCustomerRepo.count
        .mockResolvedValueOnce(120) // BUYER
        .mockResolvedValueOnce(80)  // TENANT
        .mockResolvedValueOnce(30)  // OWNER
        .mockResolvedValueOnce(20); // INVESTOR

      mockCustomerRepo.createQueryBuilder.mockReturnValue({
        ...makeQB([{ status: CustomerStatus.LEAD, count: '75' }]),
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
      });

      const result = await service.getCustomerStats();
      expect(result.byType.buyers).toBe(120);
      expect(result.byType.tenants).toBe(80);
    });
  });

  describe('getRevenue', () => {
    it('should return revenue analytics', async () => {
      mockTransactionRepo.createQueryBuilder.mockReturnValue(
        makeQB([{ month: 'January ', monthNum: '1', revenue: '500000' }]),
      );

      const result = await service.getRevenue(2025);
      expect(result.totalRevenue).toBe(1000000);
      expect(result.monthlyRevenue).toBeDefined();
    });
  });

  describe('getOccupancy', () => {
    it('should compute occupancy rate', async () => {
      mockPropertyRepo.count
        .mockResolvedValueOnce(100)  // total
        .mockResolvedValueOnce(65);  // occupied (RENTED + SOLD)

      mockTransactionRepo.createQueryBuilder.mockReturnValue(makeQB([]));

      const result = await service.getOccupancy();
      expect(result.totalProperties).toBe(100);
    });

    it('should return 0 occupancy rate when no properties', async () => {
      mockPropertyRepo.count.mockResolvedValue(0);
      mockTransactionRepo.createQueryBuilder.mockReturnValue(makeQB([]));

      const result = await service.getOccupancy();
      expect(result.occupancyRate).toBe(0);
    });
  });

  describe('getRecentActivity', () => {
    it('should return recent activity logs', async () => {
      mockActivityLogs.getRecentActivity.mockResolvedValue([
        { id: 'log-1', action: 'LOGIN', createdAt: new Date() },
      ]);

      const result = await service.getRecentActivity();
      expect(result).toHaveLength(1);
    });
  });
});
