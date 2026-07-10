import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ReservationsService } from '../reservations.service';
import { Reservation } from '../entities/reservation.entity';
import { Property } from '../../properties/entities/property.entity';
import { ActivityLogsService } from '../../activity-logs/activity-logs.service';
import { PropertyStatus, ReservationStatus, PropertyType, UserRole } from '../../common/enums';

const mockProperty = {
  id: 'prop-uuid-1',
  title: 'Test Property',
  status: PropertyStatus.AVAILABLE,
  propertyType: PropertyType.APARTMENT,
};

const mockReservation = {
  id: 'res-uuid-1',
  customerId: 'cust-uuid-1',
  propertyId: 'prop-uuid-1',
  reservationDate: new Date().toISOString(),
  expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  status: ReservationStatus.PENDING,
};

const mockAgent = { id: 'agent-uuid-1', role: UserRole.AGENT };

const mockReservationRepo = {
  findOne: jest.fn(),
  findAndCount: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  remove: jest.fn(),
};

const mockPropertyRepo = {
  findOne: jest.fn(),
  update: jest.fn(),
};

const mockActivityLogs = { log: jest.fn().mockResolvedValue({}) };

describe('ReservationsService', () => {
  let service: ReservationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservationsService,
        { provide: getRepositoryToken(Reservation), useValue: mockReservationRepo },
        { provide: getRepositoryToken(Property), useValue: mockPropertyRepo },
        { provide: ActivityLogsService, useValue: mockActivityLogs },
      ],
    }).compile();

    service = module.get<ReservationsService>(ReservationsService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a reservation and mark property as reserved', async () => {
      mockPropertyRepo.findOne.mockResolvedValue({ ...mockProperty });
      mockReservationRepo.create.mockReturnValue(mockReservation);
      mockReservationRepo.save.mockResolvedValue(mockReservation);
      mockPropertyRepo.update.mockResolvedValue({});

      const result = await service.create(
        {
          customerId: 'cust-uuid-1',
          propertyId: 'prop-uuid-1',
          reservationDate: new Date().toISOString(),
          expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        },
        mockAgent as any,
      );

      expect(result).toEqual(mockReservation);
      expect(mockPropertyRepo.update).toHaveBeenCalledWith('prop-uuid-1', { status: PropertyStatus.RESERVED });
    });

    it('should throw NotFoundException if property does not exist', async () => {
      mockPropertyRepo.findOne.mockResolvedValue(null);

      await expect(
        service.create(
          { customerId: 'c', propertyId: 'nonexistent', reservationDate: '', expiryDate: '' },
          mockAgent as any,
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if property is not available', async () => {
      mockPropertyRepo.findOne.mockResolvedValue({ ...mockProperty, status: PropertyStatus.SOLD });

      await expect(
        service.create(
          { customerId: 'c', propertyId: 'prop-uuid-1', reservationDate: '', expiryDate: '' },
          mockAgent as any,
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('update', () => {
    it('should update reservation and release property when cancelled', async () => {
      mockReservationRepo.findOne.mockResolvedValue({ ...mockReservation, property: mockProperty });
      mockReservationRepo.save.mockResolvedValue({ ...mockReservation, status: ReservationStatus.CANCELLED });
      mockPropertyRepo.update.mockResolvedValue({});

      await service.update('res-uuid-1', { status: ReservationStatus.CANCELLED });

      expect(mockPropertyRepo.update).toHaveBeenCalledWith(
        mockReservation.propertyId,
        { status: PropertyStatus.AVAILABLE },
      );
    });
  });
});
