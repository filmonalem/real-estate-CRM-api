import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto, UpdateTransactionDto, FilterTransactionDto } from './dto/transaction.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/enums';
import { ApiResponse } from '../common/api-response';
import { User } from '../users/entities/user.entity';

@ApiTags('Transactions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('transactions')
export class TransactionsController {
  constructor(private service: TransactionsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Create a sale/rental transaction' })
  async create(@Body() dto: CreateTransactionDto, @CurrentUser() user: User) {
    const data = await this.service.create(dto, user);
    return ApiResponse.success(data, 'Transaction recorded');
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'List all transactions with filters' })
  async findAll(@Query() filter: FilterTransactionDto) {
    const data = await this.service.findAll(filter);
    return ApiResponse.success(data);
  }

  @Get('revenue-report')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get monthly revenue report' })
  async revenueReport(@Query('year') year?: number) {
    const data = await this.service.getRevenueReport(year ? +year : undefined);
    return ApiResponse.success(data);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Get transaction by ID' })
  async findOne(@Param('id') id: string) {
    const data = await this.service.findOne(id);
    return ApiResponse.success(data);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Update payment status or notes' })
  async update(@Param('id') id: string, @Body() dto: UpdateTransactionDto) {
    const data = await this.service.update(id, dto);
    return ApiResponse.success(data, 'Transaction updated');
  }
}
