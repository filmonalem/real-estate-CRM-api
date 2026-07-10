import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TransactionsService } from '../transactions.service';
import { Transaction } from '../entities/transaction.entity';
import { Property } from '../../properties/entities/property.entity';
import { ActivityLogsService } from '../../activity-logs/activity-logs.service';
import {
  PropertyStatus, PropertyType, TransactionType, PaymentStatus, UserRole,
} from '../../common/enums';

const mockProperty = {
  id: 'prop-uuid-1',
  title: 'Test Property',
  status: PropertyStatus.AVAILABLE,
  propertyType: PropertyType.APARTMENT,
};

const mockTransaction = {
  id: 'txn-uuid-1',
  customerId: 'cust-uuid-1',
  propertyId: 'prop-uuid-1',
  amount: 5000000,
  paidAmount: 0,
  transactionType: TransactionType.SALE,
  paymentStatus: PaymentStatus.PENDING,
  transactionDate: new Date().toISOString(),
};

const mockAgent = { id: 'agent-uuid-1', role: UserRole.AGENT };

const createQB = (result: any) => ({
  leftJoinAndSelect: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  take: jest.fn().mockReturnThis(),
  select: jest.fn().mockReturnThis(),
  addSelect: jest.fn().mockReturnThis(),
  where: jest.fn().mockReturnThis(),
  groupBy: jest.fn().mockReturnThis(),
  getManyAndCount: jest.fn().mockResolvedValue([result, result.length]),
  getRawMany: jest.fn().mockResolvedValue([]),
});

const mockTransactionRepo = {
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  createQueryBuilder: jest.fn(),
};

const mockPropertyRepo = {
  findOne: jest.fn(),
  update: jest.fn(),
};

const mockActivityLogs = { log: jest.fn().mockResolvedValue({}) };

describe('TransactionsService', () => {
  let service: TransactionsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        { provide: getRepositoryToken(Transaction), useValue: mockTransactionRepo },
        { provide: getRepositoryToken(Property), useValue: mockPropertyRepo },
        { provide: ActivityLogsService, useValue: mockActivityLogs },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a SALE transaction and mark property as SOLD', async () => {
      mockPropertyRepo.findOne.mockResolvedValue({ ...mockProperty });
      mockTransactionRepo.create.mockReturnValue(mockTransaction);
      mockTransactionRepo.save.mockResolvedValue(mockTransaction);
      mockPropertyRepo.update.mockResolvedValue({});

      const result = await service.create(
        {
          customerId: 'cust-uuid-1',
          propertyId: 'prop-uuid-1',
          amount: 5000000,
          transactionType: TransactionType.SALE,
          transactionDate: new Date().toISOString(),
        },
        mockAgent as any,
      );

      expect(result).toEqual(mockTransaction);
      expect(mockPropertyRepo.update).toHaveBeenCalledWith('prop-uuid-1', { status: PropertyStatus.SOLD });
    });

    it('should create a RENT transaction and mark property as RENTED', async () => {
      mockPropertyRepo.findOne.mockResolvedValue({ ...mockProperty });
      const rentTxn = { ...mockTransaction, transactionType: TransactionType.RENT };
      mockTransactionRepo.create.mockReturnValue(rentTxn);
      mockTransactionRepo.save.mockResolvedValue(rentTxn);
      mockPropertyRepo.update.mockResolvedValue({});

      await service.create(
        {
          customerId: 'cust-uuid-1',
          propertyId: 'prop-uuid-1',
          amount: 15000,
          transactionType: TransactionType.RENT,
          transactionDate: new Date().toISOString(),
        },
        mockAgent as any,
      );

      expect(mockPropertyRepo.update).toHaveBeenCalledWith('prop-uuid-1', { status: PropertyStatus.RENTED });
    });

    it('should throw NotFoundException if property not found', async () => {
      mockPropertyRepo.findOne.mockResolvedValue(null);

      await expect(
        service.create(
          { customerId: 'c', propertyId: 'bad-id', amount: 100, transactionType: TransactionType.SALE, transactionDate: '' },
          mockAgent as any,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if property already sold', async () => {
      mockPropertyRepo.findOne.mockResolvedValue({ ...mockProperty, status: PropertyStatus.SOLD });

      await expect(
        service.create(
          { customerId: 'c', propertyId: 'prop-uuid-1', amount: 100, transactionType: TransactionType.SALE, transactionDate: '' },
          mockAgent as any,
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findOne', () => {
    it('should return a transaction by id', async () => {
      mockTransactionRepo.findOne.mockResolvedValue(mockTransaction);
      const result = await service.findOne('txn-uuid-1');
      expect(result).toEqual(mockTransaction);
    });

    it('should throw NotFoundException if not found', async () => {
      mockTransactionRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne('bad-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return paginated transactions', async () => {
      mockTransactionRepo.createQueryBuilder.mockReturnValue(createQB([mockTransaction]));
      const result = await service.findAll({ page: 1, limit: 10 });
      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should filter by transactionType', async () => {
      const qb = createQB([mockTransaction]);
      mockTransactionRepo.createQueryBuilder.mockReturnValue(qb);
      await service.findAll({ transactionType: TransactionType.SALE });
      expect(qb.andWhere).toHaveBeenCalledWith(
        expect.stringContaining('transactionType'),
        expect.objectContaining({ transactionType: TransactionType.SALE }),
      );
    });
  });

  describe('update', () => {
    it('should update payment status', async () => {
      const updated = { ...mockTransaction, paymentStatus: PaymentStatus.PAID, paidAmount: 5000000 };
      mockTransactionRepo.findOne.mockResolvedValue({ ...mockTransaction });
      mockTransactionRepo.save.mockResolvedValue(updated);

      const result = await service.update('txn-uuid-1', { paymentStatus: PaymentStatus.PAID, paidAmount: 5000000 });
      expect(result.paymentStatus).toBe(PaymentStatus.PAID);
    });
  });
});
