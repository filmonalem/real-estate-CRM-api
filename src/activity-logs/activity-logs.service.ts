import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActivityLog } from './entities/activity-log.entity';
import { ActivityAction } from '../common/enums';

@Injectable()
export class ActivityLogsService {
  constructor(
    @InjectRepository(ActivityLog) private repo: Repository<ActivityLog>,
  ) {}

  async log(
    userId: string,
    action: ActivityAction,
    entityType?: string,
    entityId?: string,
    metadata?: Record<string, any>,
  ) {
    const log = this.repo.create({ userId, action, entityType, entityId, metadata });
    return this.repo.save(log);
  }

  async findAll(page = 1, limit = 20) {
    const [data, total] = await this.repo.findAndCount({
      relations: { user: true },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getRecentActivity(limit = 10) {
    return this.repo.find({
      relations: { user: true },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
