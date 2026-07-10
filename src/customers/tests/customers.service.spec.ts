import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CustomersService } from '../customers.service';
import { Customer } from '../entities/customer.entity';
import { CustomerNote } from '../entities/customer-note.entity';
import { CustomerInterest } from '../entities/customer-interest.entity';
import { ActivityLogsService } from '../../activity-logs/activity-logs.service';
import { CustomerType, CustomerStatus, UserRole } from '../../common/enums';

const mockCustomer = {
  id: 'cust-uuid-1',
  firstName: 'Alice',
  lastName: 'Wonderland',
  email: 'alice@example.com',
  customerType: CustomerType.BUYER,
  status: CustomerStatus.LEAD,
};

const mockAgent = { id: 'agent-uuid-1', role: UserRole.AGENT };

const createQB = (result: any) => ({
  leftJoinAndSelect: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  take: jest.fn().mockReturnThis(),
  getManyAndCount: jest.fn().mockResolvedValue([result, result.length]),
});

const mockCustomerRepo = {
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  remove: jest.fn(),
  createQueryBuilder: jest.fn(),
};

const mockNotesRepo = {
  find: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
};

const mockInterestsRepo = {
  find: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  remove: jest.fn(),
};

const mockActivityLogs = { log: jest.fn().mockResolvedValue({}) };

describe('CustomersService', () => {
  let service: CustomersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomersService,
        { provide: getRepositoryToken(Customer), useValue: mockCustomerRepo },
        { provide: getRepositoryToken(CustomerNote), useValue: mockNotesRepo },
        { provide: getRepositoryToken(CustomerInterest), useValue: mockInterestsRepo },
        { provide: ActivityLogsService, useValue: mockActivityLogs },
      ],
    }).compile();

    service = module.get<CustomersService>(CustomersService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a customer successfully', async () => {
      mockCustomerRepo.findOne.mockResolvedValue(null);
      mockCustomerRepo.create.mockReturnValue(mockCustomer);
      mockCustomerRepo.save.mockResolvedValue(mockCustomer);

      const result = await service.create(
        { firstName: 'Alice', lastName: 'Wonderland', email: 'alice@example.com' },
        mockAgent as any,
      );

      expect(result).toEqual(mockCustomer);
      expect(mockCustomerRepo.save).toHaveBeenCalled();
    });

    it('should throw ConflictException if email already used', async () => {
      mockCustomerRepo.findOne.mockResolvedValue(mockCustomer);

      await expect(
        service.create({ firstName: 'Alice', lastName: 'W', email: 'alice@example.com' }, mockAgent as any),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findOne', () => {
    it('should return a customer by id', async () => {
      mockCustomerRepo.findOne.mockResolvedValue(mockCustomer);
      const result = await service.findOne('cust-uuid-1');
      expect(result).toEqual(mockCustomer);
    });

    it('should throw NotFoundException if not found', async () => {
      mockCustomerRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return paginated customers', async () => {
      mockCustomerRepo.createQueryBuilder.mockReturnValue(createQB([mockCustomer]));
      const result = await service.findAll({ page: 1, limit: 10 });
      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe('update', () => {
    it('should update a customer', async () => {
      const updated = { ...mockCustomer, status: CustomerStatus.CONTACTED };
      mockCustomerRepo.findOne.mockResolvedValue({ ...mockCustomer });
      mockCustomerRepo.save.mockResolvedValue(updated);

      const result = await service.update('cust-uuid-1', { status: CustomerStatus.CONTACTED }, mockAgent as any);
      expect(result.status).toBe(CustomerStatus.CONTACTED);
    });
  });

  describe('addNote', () => {
    it('should add a note to a customer', async () => {
      mockCustomerRepo.findOne.mockResolvedValue(mockCustomer);
      const note = { id: 'note-1', customerId: 'cust-uuid-1', note: 'Follow up done' };
      mockNotesRepo.create.mockReturnValue(note);
      mockNotesRepo.save.mockResolvedValue(note);

      const result = await service.addNote('cust-uuid-1', { note: 'Follow up done' }, mockAgent as any);
      expect(result.note).toBe('Follow up done');
    });
  });

  describe('remove', () => {
    it('should delete a customer', async () => {
      mockCustomerRepo.findOne.mockResolvedValue(mockCustomer);
      mockCustomerRepo.remove.mockResolvedValue({});

      const result = await service.remove('cust-uuid-1');
      expect(result.message).toBe('Customer deleted');
    });
  });
});
