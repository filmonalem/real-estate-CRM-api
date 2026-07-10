import {
  IsString, IsOptional, IsEnum, IsNumber, IsUUID, IsArray, IsInt,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { PropertyType, PropertyStatus } from '../../common/enums';

export class CreatePropertyDto {
  @ApiProperty() @IsString() title: string;
  @ApiProperty() @IsString() description: string;
  @ApiProperty({ enum: PropertyType }) @IsEnum(PropertyType) propertyType: PropertyType;
  @ApiProperty() @Type(() => Number) @IsNumber() price: number;
  @ApiProperty() @IsString() location: string;
  @ApiPropertyOptional() @IsOptional() @IsString() address?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() city?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() bedrooms?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() bathrooms?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() area?: number;
  @ApiPropertyOptional({ enum: PropertyStatus }) @IsOptional() @IsEnum(PropertyStatus) status?: PropertyStatus;
  @ApiPropertyOptional() @IsOptional() @IsUUID() ownerId?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() assignedAgentId?: string;
  @ApiPropertyOptional() @IsOptional() @IsArray() amenities?: string[];
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() yearBuilt?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() parkingSpaces?: number;
}

export class UpdatePropertyDto extends PartialType(CreatePropertyDto) {}

export class SearchPropertyDto {
  @ApiPropertyOptional() @IsOptional() @IsString() search?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() location?: string;
  @ApiPropertyOptional({ enum: PropertyType }) @IsOptional() @IsEnum(PropertyType) type?: PropertyType;
  @ApiPropertyOptional({ enum: PropertyStatus }) @IsOptional() @IsEnum(PropertyStatus) status?: PropertyStatus;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() minPrice?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() maxPrice?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() bedrooms?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() bathrooms?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() minArea?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() maxArea?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() page?: number = 1;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() limit?: number = 10;
  @ApiPropertyOptional() @IsOptional() @IsString() sortBy?: string = 'createdAt';
  @ApiPropertyOptional({ enum: ['ASC', 'DESC'] }) @IsOptional() sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
