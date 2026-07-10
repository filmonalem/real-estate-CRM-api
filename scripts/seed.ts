import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from '../src/users/entities/user.entity';
import { Customer } from '../src/customers/entities/customer.entity';
import { Property } from '../src/properties/entities/property.entity';
import { CustomerNote } from '../src/customers/entities/customer-note.entity';
import { CustomerInterest } from '../src/customers/entities/customer-interest.entity';
import { PropertyImage } from '../src/properties/entities/property-image.entity';
import { Reservation } from '../src/reservations/entities/reservation.entity';
import { Transaction } from '../src/transactions/entities/transaction.entity';
import { ActivityLog } from '../src/activity-logs/entities/activity-log.entity';
import {
  UserRole,
  CustomerType,
  CustomerStatus,
  PropertyType,
  PropertyStatus,
} from '../src/common/enums';

const ds = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'real_estate_crm',
  entities: [
    User,
    Customer,
    Property,
    CustomerNote,
    CustomerInterest,
    PropertyImage,
    Reservation,
    Transaction,
    ActivityLog,
  ],
  synchronize: true,
});

async function seed() {
  await ds.initialize();

  const userRepo = ds.getRepository(User);
  const customerRepo = ds.getRepository(Customer);
  const propertyRepo = ds.getRepository(Property);

  // Users
  const adminPw = await bcrypt.hash('f3451146', 12);
  const agentPw = await bcrypt.hash('Agent123!', 12);

  const admin = userRepo.create({
    firstName: 'Filmon',
    lastName: 'Alem',
    email: 'filmonalem321@gmail.com',
    password: adminPw,
    role: UserRole.ADMIN,
    phone: '0925439814',
  });
  const agent1 = userRepo.create({
    firstName: 'Abebe',
    lastName: 'Bekele',
    email: 'abebe@realestate.com',
    password: agentPw,
    role: UserRole.AGENT,
    phone: '+251911000001',
  });
  const agent2 = userRepo.create({
    firstName: 'Marta',
    lastName: 'Tesfaye',
    email: 'marta@realestate.com',
    password: agentPw,
    role: UserRole.AGENT,
    phone: '+251911000002',
  });

  const [savedAdmin, savedAgent1, savedAgent2] = await userRepo.save([
    admin,
    agent1,
    agent2,
  ]);

  // Properties
  const props = await propertyRepo.save([
    propertyRepo.create({
      title: 'Luxury 3BR Apartment – Bole',
      description: 'Fully furnished, panoramic city views, 24/7 security.',
      propertyType: PropertyType.APARTMENT,
      price: 6500000,
      location: 'Bole',
      city: 'Addis Ababa',
      bedrooms: 3,
      bathrooms: 2,
      area: 165,
      status: PropertyStatus.AVAILABLE,
      assignedAgentId: savedAgent1.id,
      amenities: ['Parking', 'Generator', 'Elevator', 'Security'],
    }),
    propertyRepo.create({
      title: 'Modern 2BR – CMC',
      description: 'Bright modern apartment near CMC hospital.',
      propertyType: PropertyType.APARTMENT,
      price: 3200000,
      location: 'CMC',
      city: 'Addis Ababa',
      bedrooms: 2,
      bathrooms: 1,
      area: 95,
      status: PropertyStatus.AVAILABLE,
      assignedAgentId: savedAgent1.id,
    }),
    propertyRepo.create({
      title: 'Commercial Office Space – Kazanchis',
      description: '250 sqm open-plan office, fibre ready.',
      propertyType: PropertyType.OFFICE,
      price: 12000000,
      location: 'Kazanchis',
      city: 'Addis Ababa',
      area: 250,
      status: PropertyStatus.AVAILABLE,
      assignedAgentId: savedAgent2.id,
    }),
    propertyRepo.create({
      title: 'Family Villa – Old Airport',
      description: 'Spacious 5BR villa with garden and swimming pool.',
      propertyType: PropertyType.VILLA,
      price: 18000000,
      location: 'Old Airport',
      city: 'Addis Ababa',
      bedrooms: 5,
      bathrooms: 4,
      area: 420,
      status: PropertyStatus.AVAILABLE,
      assignedAgentId: savedAgent2.id,
    }),
    propertyRepo.create({
      title: 'Studio Apartment – Sarbet',
      description: 'Cozy studio perfect for young professionals.',
      propertyType: PropertyType.APARTMENT,
      price: 1800000,
      location: 'Sarbet',
      city: 'Addis Ababa',
      bedrooms: 0,
      bathrooms: 1,
      area: 45,
      status: PropertyStatus.AVAILABLE,
      assignedAgentId: savedAgent1.id,
    }),
  ]);

  // Customers
  await customerRepo.save([
    customerRepo.create({
      firstName: 'Dawit',
      lastName: 'Haile',
      email: 'dawit@example.com',
      phone: '+251922000001',
      customerType: CustomerType.BUYER,
      status: CustomerStatus.QUALIFIED,
      preferredLocation: 'Bole',
      preferredPropertyType: PropertyType.APARTMENT,
      minBudget: 4000000,
      maxBudget: 8000000,
      assignedAgentId: savedAgent1.id,
    }),
    customerRepo.create({
      firstName: 'Sara',
      lastName: 'Girma',
      email: 'sara@example.com',
      phone: '+251922000002',
      customerType: CustomerType.TENANT,
      status: CustomerStatus.CONTACTED,
      preferredLocation: 'CMC',
      preferredPropertyType: PropertyType.APARTMENT,
      minBudget: 800000,
      maxBudget: 3500000,
      assignedAgentId: savedAgent1.id,
    }),
    customerRepo.create({
      firstName: 'Yonas',
      lastName: 'Tadesse',
      email: 'yonas@example.com',
      phone: '+251922000003',
      customerType: CustomerType.INVESTOR,
      status: CustomerStatus.LEAD,
      preferredLocation: 'Kazanchis',
      minBudget: 10000000,
      maxBudget: 50000000,
      assignedAgentId: savedAgent2.id,
    }),
  ]);

  await ds.destroy();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
