import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto, UpdateReservationDto } from './dto/reservation.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/enums';
import { ApiResponse } from '../common/api-response';
import { User } from '../users/entities/user.entity';

@ApiTags('Reservations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reservations')
export class ReservationsController {
  constructor(private service: ReservationsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Create a reservation' })
  async create(@Body() dto: CreateReservationDto, @CurrentUser() user: User) {
    const data = await this.service.create(dto, user);
    return ApiResponse.success(data, 'Reservation created');
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'List all reservations' })
  async findAll(@Query('page') page = 1, @Query('limit') limit = 10) {
    const data = await this.service.findAll(+page, +limit);
    return ApiResponse.success(data);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Get reservation by ID' })
  async findOne(@Param('id') id: string) {
    const data = await this.service.findOne(id);
    return ApiResponse.success(data);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Update reservation status' })
  async update(@Param('id') id: string, @Body() dto: UpdateReservationDto) {
    const data = await this.service.update(id, dto);
    return ApiResponse.success(data, 'Reservation updated');
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete reservation' })
  async remove(@Param('id') id: string) {
    const data = await this.service.remove(id);
    return ApiResponse.success(data);
  }
}
