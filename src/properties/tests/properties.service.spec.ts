import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { PropertiesService } from '../properties.service';
import { Property } from '../entities/property.entity';
import { ActivityLogsService } from '../../activity-logs/activity-logs.service';
import { PropertyType, PropertyStatus, UserRole } from '../../common/enums';

const mockProperty = {
  id: 'prop-uuid-1',
  title: 'Luxury Apartment',
  description: 'A beautiful apartment',
  propertyType: PropertyType.APARTMENT,
  price: 5000000,
  location: 'Bole, Addis Ababa',
  bedrooms: 3,
  bathrooms: 2,
  area: 150,
  status: PropertyStatus.AVAILABLE,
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

const mockPropertyRepo = {
  findOne: jest.fn(),
  findAndCount: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  remove: jest.fn(),
  createQueryBuilder: jest.fn(),
};

const mockActivityLogs = { log: jest.fn().mockResolvedValue({}) };

describe('PropertiesService', () => {
  let service: PropertiesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PropertiesService,
        { provide: getRepositoryToken(Property), useValue: mockPropertyRepo },
        { provide: ActivityLogsService, useValue: mockActivityLogs },
      ],
    }).compile();

    service = module.get<PropertiesService>(PropertiesService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a property', async () => {
      mockPropertyRepo.create.mockReturnValue(mockProperty);
      mockPropertyRepo.save.mockResolvedValue(mockProperty);

      const result = await service.create(
        {
          title: 'Luxury Apartment', description: 'A beautiful apartment',
          propertyType: PropertyType.APARTMENT, price: 5000000, location: 'Bole',
        },
        mockAgent as any,
      );

      expect(result).toEqual(mockProperty);
      expect(mockPropertyRepo.save).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return property by id', async () => {
      mockPropertyRepo.findOne.mockResolvedValue(mockProperty);
      const result = await service.findOne('prop-uuid-1');
      expect(result).toEqual(mockProperty);
    });

    it('should throw NotFoundException if property not found', async () => {
      mockPropertyRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return paginated properties', async () => {
      mockPropertyRepo.findAndCount.mockResolvedValue([[mockProperty], 1]);
      const result = await service.findAll(1, 10);
      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe('search', () => {
    it('should search properties with filters', async () => {
      mockPropertyRepo.createQueryBuilder.mockReturnValue(createQB([mockProperty]));
      const result = await service.search({
        location: 'Bole', minPrice: 1000000, maxPrice: 10000000,
      });
      expect(result.data).toHaveLength(1);
    });

    it('should search by type and status', async () => {
      mockPropertyRepo.createQueryBuilder.mockReturnValue(createQB([mockProperty]));
      const result = await service.search({
        type: PropertyType.APARTMENT, status: PropertyStatus.AVAILABLE,
      });
      expect(result.data).toHaveLength(1);
    });
  });

  describe('update', () => {
    it('should update a property', async () => {
      const updated = { ...mockProperty, price: 6000000 };
      mockPropertyRepo.findOne.mockResolvedValue({ ...mockProperty });
      mockPropertyRepo.save.mockResolvedValue(updated);

      const result = await service.update('prop-uuid-1', { price: 6000000 }, mockAgent as any);
      expect(result.price).toBe(6000000);
    });
  });

  describe('remove', () => {
    it('should delete a property', async () => {
      mockPropertyRepo.findOne.mockResolvedValue(mockProperty);
      mockPropertyRepo.remove.mockResolvedValue({});

      const result = await service.remove('prop-uuid-1');
      expect(result.message).toBe('Property deleted');
    });
  });
});
