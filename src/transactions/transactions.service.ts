import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from './entities/transaction.entity';
import { Property } from '../properties/entities/property.entity';
import { CreateTransactionDto, UpdateTransactionDto, FilterTransactionDto } from './dto/transaction.dto';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { ActivityAction, PropertyStatus, TransactionType } from '../common/enums';
import { User } from '../users/entities/user.entity';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction) private repo: Repository<Transaction>,
    @InjectRepository(Property) private propertyRepo: Repository<Property>,
    private activityLogs: ActivityLogsService,
  ) {}

  async create(dto: CreateTransactionDto, user: User) {
    const property = await this.propertyRepo.findOne({ where: { id: dto.propertyId } });
    if (!property) throw new NotFoundException('Property not found');

    if (dto.transactionType === TransactionType.SALE && property.status === PropertyStatus.SOLD) {
      throw new BadRequestException('Property is already sold');
    }
    if (dto.transactionType === TransactionType.RENT && property.status === PropertyStatus.RENTED) {
      throw new BadRequestException('Property is already rented');
    }

    const transaction = this.repo.create({ ...dto, agentId: dto.agentId || user.id });
    const saved = await this.repo.save(transaction);

    if (dto.transactionType === TransactionType.SALE) {
      await this.propertyRepo.update(dto.propertyId, { status: PropertyStatus.SOLD });
      await this.activityLogs.log(user.id, ActivityAction.PROPERTY_SOLD, 'Property', dto.propertyId, { amount: dto.amount });
    } else {
      await this.propertyRepo.update(dto.propertyId, { status: PropertyStatus.RENTED });
    }

    await this.activityLogs.log(user.id, ActivityAction.PAYMENT_PROCESSED, 'Transaction', saved.id, {
      amount: dto.amount,
      type: dto.transactionType,
    });
    return saved;
  }

  async findAll(filter: FilterTransactionDto) {
    const { transactionType, paymentStatus, customerId, propertyId, page = 1, limit = 10 } = filter;
    const qb = this.repo.createQueryBuilder('t')
      .leftJoinAndSelect('t.customer', 'customer')
      .leftJoinAndSelect('t.property', 'property')
      .leftJoinAndSelect('t.agent', 'agent');
    if (transactionType) qb.andWhere('t.transactionType = :transactionType', { transactionType });
    if (paymentStatus) qb.andWhere('t.paymentStatus = :paymentStatus', { paymentStatus });
    if (customerId) qb.andWhere('t.customerId = :customerId', { customerId });
    if (propertyId) qb.andWhere('t.propertyId = :propertyId', { propertyId });
    qb.orderBy('t.createdAt', 'DESC').skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const t = await this.repo.findOne({
      where: { id },
      relations: { customer: true, property: true, agent: true },
    });
    if (!t) throw new NotFoundException('Transaction not found');
    return t;
  }

  async update(id: string, dto: UpdateTransactionDto) {
    const transaction = await this.findOne(id);
    Object.assign(transaction, dto);
    return this.repo.save(transaction);
  }

  async getRevenueReport(year?: number) {
    const targetYear = year || new Date().getFullYear();
    const result = await this.repo
      .createQueryBuilder('t')
      .select("TO_CHAR(t.transactionDate, 'Month')", 'month')
      .addSelect("EXTRACT(MONTH FROM t.transactionDate)", 'monthNum')
      .addSelect('SUM(t.paidAmount)', 'revenue')
      .addSelect('COUNT(t.id)', 'count')
      .where("EXTRACT(YEAR FROM t.transactionDate) = :year", { year: targetYear })
      .andWhere("t.paymentStatus != 'PENDING'")
      .groupBy("TO_CHAR(t.transactionDate, 'Month'), EXTRACT(MONTH FROM t.transactionDate)")
      .orderBy("EXTRACT(MONTH FROM t.transactionDate)", 'ASC')
      .getRawMany();
    return result.map((r) => ({
      month: r.month.trim(),
      revenue: parseFloat(r.revenue || '0'),
      count: parseInt(r.count || '0'),
    }));
  }
}
