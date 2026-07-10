import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reservation } from './entities/reservation.entity';
import { Property } from '../properties/entities/property.entity';
import { CreateReservationDto, UpdateReservationDto } from './dto/reservation.dto';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { ActivityAction, PropertyStatus, ReservationStatus } from '../common/enums';
import { User } from '../users/entities/user.entity';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation) private repo: Repository<Reservation>,
    @InjectRepository(Property) private propertyRepo: Repository<Property>,
    private activityLogs: ActivityLogsService,
  ) {}

  async create(dto: CreateReservationDto, user: User) {
    const property = await this.propertyRepo.findOne({ where: { id: dto.propertyId } });
    if (!property) throw new NotFoundException('Property not found');
    if (property.status !== PropertyStatus.AVAILABLE) {
      throw new BadRequestException(`Property is not available (status: ${property.status})`);
    }
    const reservation = this.repo.create(dto);
    const saved = await this.repo.save(reservation);
    await this.propertyRepo.update(dto.propertyId, { status: PropertyStatus.RESERVED });
    await this.activityLogs.log(user.id, ActivityAction.RESERVATION_CREATED, 'Reservation', saved.id);
    return saved;
  }

  async findAll(page = 1, limit = 10) {
    const [data, total] = await this.repo.findAndCount({
      relations: { customer: true, property: true },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const r = await this.repo.findOne({ where: { id }, relations: { customer: true, property: true } });
    if (!r) throw new NotFoundException('Reservation not found');
    return r;
  }

  async update(id: string, dto: UpdateReservationDto) {
    const reservation = await this.findOne(id);
    Object.assign(reservation, dto);
    const saved = await this.repo.save(reservation);
    if (dto.status === ReservationStatus.CANCELLED) {
      await this.propertyRepo.update(reservation.propertyId, { status: PropertyStatus.AVAILABLE });
    }
    return saved;
  }

  async remove(id: string) {
    const reservation = await this.findOne(id);
    if (reservation.status === ReservationStatus.CONFIRMED) {
      await this.propertyRepo.update(reservation.propertyId, { status: PropertyStatus.AVAILABLE });
    }
    await this.repo.remove(reservation);
    return { message: 'Reservation deleted' };
  }
}
