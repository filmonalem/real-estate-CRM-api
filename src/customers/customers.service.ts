import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './entities/customer.entity';
import { CustomerNote } from './entities/customer-note.entity';
import { CustomerInterest } from './entities/customer-interest.entity';
import {
  CreateCustomerDto, UpdateCustomerDto, CreateNoteDto,
  CreateInterestDto, AssignAgentDto, FilterCustomerDto,
} from './dto/customer.dto';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { ActivityAction } from '../common/enums';
import { User } from '../users/entities/user.entity';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer) private repo: Repository<Customer>,
    @InjectRepository(CustomerNote) private notesRepo: Repository<CustomerNote>,
    @InjectRepository(CustomerInterest) private interestsRepo: Repository<CustomerInterest>,
    private activityLogs: ActivityLogsService,
  ) {}

  async create(dto: CreateCustomerDto, user: User) {
    const exists = await this.repo.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Customer with this email already exists');
    const customer = this.repo.create(dto);
    const saved = await this.repo.save(customer);
    await this.activityLogs.log(user.id, ActivityAction.CUSTOMER_CREATED, 'Customer', saved.id);
    return saved;
  }

  async findAll(filter: FilterCustomerDto) {
    const { search, customerType, status, assignedAgentId, page = 1, limit = 10 } = filter;
    const qb = this.repo.createQueryBuilder('c').leftJoinAndSelect('c.assignedAgent', 'agent');
    if (search) {
      qb.andWhere(
        '(c.firstName ILIKE :s OR c.lastName ILIKE :s OR c.email ILIKE :s OR c.phone ILIKE :s)',
        { s: `%${search}%` },
      );
    }
    if (customerType) qb.andWhere('c.customerType = :customerType', { customerType });
    if (status) qb.andWhere('c.status = :status', { status });
    if (assignedAgentId) qb.andWhere('c.assignedAgentId = :assignedAgentId', { assignedAgentId });
    qb.orderBy('c.createdAt', 'DESC').skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const customer = await this.repo.findOne({ where: { id }, relations: { assignedAgent: true } });
    if (!customer) throw new NotFoundException('Customer not found');
    return customer;
  }

  async update(id: string, dto: UpdateCustomerDto, user: User) {
    const customer = await this.findOne(id);
    Object.assign(customer, dto);
    const saved = await this.repo.save(customer);
    await this.activityLogs.log(user.id, ActivityAction.CUSTOMER_UPDATED, 'Customer', id);
    return saved;
  }

  async remove(id: string) {
    const customer = await this.findOne(id);
    await this.repo.remove(customer);
    return { message: 'Customer deleted' };
  }

  async addNote(customerId: string, dto: CreateNoteDto, user: User) {
    await this.findOne(customerId);
    const note = this.notesRepo.create({ customerId, agentId: user.id, ...dto });
    return this.notesRepo.save(note);
  }

  async getNotes(customerId: string) {
    await this.findOne(customerId);
    return this.notesRepo.find({
      where: { customerId },
      relations: { agent: true },
      order: { createdAt: 'DESC' },
    });
  }

  async addInterest(customerId: string, dto: CreateInterestDto) {
    await this.findOne(customerId);
    const interest = this.interestsRepo.create({ customerId, ...dto });
    return this.interestsRepo.save(interest);
  }

  async getInterests(customerId: string) {
    await this.findOne(customerId);
    return this.interestsRepo.find({
      where: { customerId },
      relations: { property: true },
      order: { createdAt: 'DESC' },
    });
  }

  async removeInterest(customerId: string, interestId: string) {
    const interest = await this.interestsRepo.findOne({ where: { id: interestId, customerId } });
    if (!interest) throw new NotFoundException('Interest not found');
    await this.interestsRepo.remove(interest);
    return { message: 'Interest removed' };
  }

  async assignAgent(customerId: string, dto: AssignAgentDto, user: User) {
    const customer = await this.findOne(customerId);
    customer.assignedAgentId = dto.agentId;
    const saved = await this.repo.save(customer);
    await this.activityLogs.log(user.id, ActivityAction.AGENT_ASSIGNED, 'Customer', customerId, { agentId: dto.agentId });
    return saved;
  }

  async getActivities(customerId: string) {
    await this.findOne(customerId);
    const notes = await this.notesRepo.find({
      where: { customerId },
      relations: { agent: true },
      order: { createdAt: 'DESC' },
    });
    return notes.map((n) => ({
      id: n.id,
      type: 'NOTE',
      description: n.note,
      agent: n.agent?.fullName,
      nextFollowUp: n.nextFollowUpDate,
      createdAt: n.createdAt,
    }));
  }
}
