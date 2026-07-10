import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Property } from './entities/property.entity';
import { PropertyImage } from './entities/property-image.entity';
import { PropertiesService } from './properties.service';
import { PropertiesController } from './properties.controller';
import { ActivityLogsModule } from '../activity-logs/activity-logs.module';

@Module({
  imports: [TypeOrmModule.forFeature([Property, PropertyImage]), ActivityLogsModule],
  providers: [PropertiesService],
  controllers: [PropertiesController],
  exports: [PropertiesService, TypeOrmModule],
})
export class PropertiesModule {}
