import { IsUUID, IsDateString, IsOptional, IsEnum, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ReservationStatus } from '../../common/enums';

export class CreateReservationDto {
  @ApiProperty() @IsUUID() customerId: string;
  @ApiProperty() @IsUUID() propertyId: string;
  @ApiProperty() @IsDateString() reservationDate: string;
  @ApiProperty() @IsDateString() expiryDate: string;
  @ApiPropertyOptional() @IsOptional() notes?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() depositAmount?: number;
}

export class UpdateReservationDto {
  @ApiPropertyOptional({ enum: ReservationStatus })
  @IsOptional() @IsEnum(ReservationStatus)
  status?: ReservationStatus;

  @ApiPropertyOptional() @IsOptional() @IsDateString() expiryDate?: string;
  @ApiPropertyOptional() @IsOptional() notes?: string;
}
