import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CustomersModule } from './customers/customers.module';
import { PropertiesModule } from './properties/properties.module';
import { ReservationsModule } from './reservations/reservations.module';
import { TransactionsModule } from './transactions/transactions.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { UploadsModule } from './uploads/uploads.module';
import { ActivityLogsModule } from './activity-logs/activity-logs.module';

import { User } from './users/entities/user.entity';
import { Customer } from './customers/entities/customer.entity';
import { CustomerNote } from './customers/entities/customer-note.entity';
import { CustomerInterest } from './customers/entities/customer-interest.entity';
import { Property } from './properties/entities/property.entity';
import { PropertyImage } from './properties/entities/property-image.entity';
import { Reservation } from './reservations/entities/reservation.entity';
import { Transaction } from './transactions/entities/transaction.entity';
import { ActivityLog } from './activity-logs/entities/activity-log.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get('DB_USERNAME', 'filmon'),
        password: config.get('DB_PASSWORD', 'f3451146'),
        database: config.get('DB_DATABASE', 'real_estate'),
        entities: [
          User,
          Customer,
          CustomerNote,
          CustomerInterest,
          Property,
          PropertyImage,
          Reservation,
          Transaction,
          ActivityLog,
        ],
        synchronize: config.get('NODE_ENV') !== 'production',
        logging: config.get('NODE_ENV') === 'development',
      }),
    }),

    ThrottlerModule.forRoot([{ ttl: 60000, limit: 20 }]),

    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),

    AuthModule,
    UsersModule,
    CustomersModule,
    PropertiesModule,
    ReservationsModule,
    TransactionsModule,
    DashboardModule,
    UploadsModule,
    ActivityLogsModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
