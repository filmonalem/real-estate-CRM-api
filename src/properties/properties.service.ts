import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Property } from './entities/property.entity';
import { CreatePropertyDto, UpdatePropertyDto, SearchPropertyDto } from './dto/property.dto';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { ActivityAction } from '../common/enums';
import { User } from '../users/entities/user.entity';

@Injectable()
export class PropertiesService {
  constructor(
    @InjectRepository(Property) private repo: Repository<Property>,
    private activityLogs: ActivityLogsService,
  ) {}

  async create(dto: CreatePropertyDto, user: User) {
    const property = this.repo.create(dto);
    if (!dto.assignedAgentId) property.assignedAgentId = user.id;
    const saved = await this.repo.save(property);
    await this.activityLogs.log(user.id, ActivityAction.PROPERTY_CREATED, 'Property', saved.id);
    return saved;
  }

  async findAll(page = 1, limit = 10, sortBy = 'createdAt', sortOrder: 'ASC' | 'DESC' = 'DESC') {
    const [data, total] = await this.repo.findAndCount({
      relations: { assignedAgent: true, owner: true, images: true },
      order: { [sortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const property = await this.repo.findOne({
      where: { id },
      relations: { assignedAgent: true, owner: true, images: true },
    });
    if (!property) throw new NotFoundException('Property not found');
    return property;
  }

  async update(id: string, dto: UpdatePropertyDto, user: User) {
    const property = await this.findOne(id);
    Object.assign(property, dto);
    const saved = await this.repo.save(property);
    await this.activityLogs.log(user.id, ActivityAction.PROPERTY_UPDATED, 'Property', id);
    return saved;
  }

  async remove(id: string) {
    const property = await this.findOne(id);
    await this.repo.remove(property);
    return { message: 'Property deleted' };
  }

  async search(filter: SearchPropertyDto) {
    const {
      search, location, type, status, minPrice, maxPrice,
      bedrooms, bathrooms, minArea, maxArea,
      page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'DESC',
    } = filter;
    const qb = this.repo.createQueryBuilder('p')
      .leftJoinAndSelect('p.images', 'images')
      .leftJoinAndSelect('p.assignedAgent', 'agent');
    if (search) qb.andWhere('(p.title ILIKE :s OR p.description ILIKE :s OR p.location ILIKE :s)', { s: `%${search}%` });
    if (location) qb.andWhere('p.location ILIKE :location', { location: `%${location}%` });
    if (type) qb.andWhere('p.propertyType = :type', { type });
    if (status) qb.andWhere('p.status = :status', { status });
    if (minPrice) qb.andWhere('p.price >= :minPrice', { minPrice });
    if (maxPrice) qb.andWhere('p.price <= :maxPrice', { maxPrice });
    if (bedrooms) qb.andWhere('p.bedrooms = :bedrooms', { bedrooms });
    if (bathrooms) qb.andWhere('p.bathrooms = :bathrooms', { bathrooms });
    if (minArea) qb.andWhere('p.area >= :minArea', { minArea });
    if (maxArea) qb.andWhere('p.area <= :maxArea', { maxArea });
    const allowedSort = ['price', 'createdAt', 'area', 'bedrooms'];
    const safeSort = allowedSort.includes(sortBy) ? sortBy : 'createdAt';
    qb.orderBy(`p.${safeSort}`, sortOrder).skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
