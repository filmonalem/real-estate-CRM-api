import {
  IsString, IsEmail, IsOptional, IsEnum, IsNumber, IsDateString, IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { CustomerType, CustomerStatus, PropertyType } from '../../common/enums';

export class CreateCustomerDto {
  @ApiProperty() @IsString() firstName: string;
  @ApiProperty() @IsString() lastName: string;
  @ApiProperty() @IsEmail() email: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() nationalId?: string;

  @ApiPropertyOptional({ enum: CustomerType })
  @IsOptional() @IsEnum(CustomerType)
  customerType?: CustomerType;

  @ApiPropertyOptional({ enum: CustomerStatus })
  @IsOptional() @IsEnum(CustomerStatus)
  status?: CustomerStatus;

  @ApiPropertyOptional() @IsOptional() @IsString() preferredLocation?: string;

  @ApiPropertyOptional({ enum: PropertyType })
  @IsOptional() @IsEnum(PropertyType)
  preferredPropertyType?: PropertyType;

  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() minBudget?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() maxBudget?: number;
  @ApiPropertyOptional() @IsOptional() @IsUUID() assignedAgentId?: string;
}

export class UpdateCustomerDto extends PartialType(CreateCustomerDto) {}

export class CreateNoteDto {
  @ApiProperty() @IsString() note: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() nextFollowUpDate?: string;
}

export class CreateInterestDto {
  @ApiProperty() @IsUUID() propertyId: string;
  @ApiPropertyOptional() @IsOptional() @IsString() note?: string;
}

export class AssignAgentDto {
  @ApiProperty() @IsUUID() agentId: string;
}

export class FilterCustomerDto {
  @ApiPropertyOptional() @IsOptional() @IsString() search?: string;
  @ApiPropertyOptional({ enum: CustomerType }) @IsOptional() @IsEnum(CustomerType) customerType?: CustomerType;
  @ApiPropertyOptional({ enum: CustomerStatus }) @IsOptional() @IsEnum(CustomerStatus) status?: CustomerStatus;
  @ApiPropertyOptional() @IsOptional() @IsUUID() assignedAgentId?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() page?: number = 1;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() limit?: number = 10;
}
