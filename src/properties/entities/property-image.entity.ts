import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn,
} from 'typeorm';
import { Property } from './property.entity';

@Entity('property_images')
export class PropertyImage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  propertyId: string;

  @ManyToOne(() => Property, (p) => p.images, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'propertyId' })
  property: Property;

  @Column()
  url: string;

  @Column({ nullable: true })
  originalName: string;

  @Column({ default: false })
  isPrimary: boolean;

  @Column({ nullable: true })
  sortOrder: number;

  @CreateDateColumn()
  createdAt: Date;
}
