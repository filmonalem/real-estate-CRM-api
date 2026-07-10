import { IsUUID, IsDateString, IsOptional, IsEnum, IsNumber, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { TransactionType, PaymentStatus } from '../../common/enums';

export class CreateTransactionDto {
  @ApiProperty() @IsUUID() customerId: string;
  @ApiProperty() @IsUUID() propertyId: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() agentId?: string;
  @ApiProperty() @Type(() => Number) @IsNumber() amount: number;
  @ApiProperty({ enum: TransactionType }) @IsEnum(TransactionType) transactionType: TransactionType;
  @ApiProperty() @IsDateString() transactionDate: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() contractEndDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
}

export class UpdateTransactionDto {
  @ApiPropertyOptional({ enum: PaymentStatus })
  @IsOptional() @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;

  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() paidAmount?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
}

export class FilterTransactionDto {
  @ApiPropertyOptional({ enum: TransactionType }) @IsOptional() @IsEnum(TransactionType) transactionType?: TransactionType;
  @ApiPropertyOptional({ enum: PaymentStatus }) @IsOptional() @IsEnum(PaymentStatus) paymentStatus?: PaymentStatus;
  @ApiPropertyOptional() @IsOptional() @IsUUID() customerId?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() propertyId?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) page?: number = 1;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) limit?: number = 10;
}
