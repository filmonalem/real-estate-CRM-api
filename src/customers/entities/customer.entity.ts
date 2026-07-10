import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, ManyToOne, OneToMany, JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { CustomerType, CustomerStatus, PropertyType } from '../../common/enums';

@Entity('customers')
export class Customer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  nationalId: string;

  @Column({ type: 'enum', enum: CustomerType, default: CustomerType.BUYER })
  customerType: CustomerType;

  @Column({ type: 'enum', enum: CustomerStatus, default: CustomerStatus.LEAD })
  status: CustomerStatus;

  @Column({ nullable: true })
  preferredLocation: string;

  @Column({ type: 'enum', enum: PropertyType, nullable: true })
  preferredPropertyType: PropertyType;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  minBudget: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  maxBudget: number;

  @Column({ nullable: true })
  assignedAgentId: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assignedAgentId' })
  assignedAgent: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}
