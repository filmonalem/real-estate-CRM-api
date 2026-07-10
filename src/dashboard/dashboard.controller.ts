import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums';
import { ApiResponse } from '../common/api-response';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.AGENT)
@Controller('dashboard')
export class DashboardController {
  constructor(private service: DashboardService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get overall platform statistics' })
  async getStats() {
    const data = await this.service.getStats();
    return ApiResponse.success(data);
  }

  @Get('customer-stats')
  @ApiOperation({ summary: 'Get customer breakdown statistics' })
  async getCustomerStats() {
    const data = await this.service.getCustomerStats();
    return ApiResponse.success(data);
  }

  @Get('revenue')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get revenue analytics (Admin only)' })
  async getRevenue(@Query('year') year?: number) {
    const data = await this.service.getRevenue(year ? +year : undefined);
    return ApiResponse.success(data);
  }

  @Get('occupancy')
  @ApiOperation({ summary: 'Get property occupancy rates' })
  async getOccupancy() {
    const data = await this.service.getOccupancy();
    return ApiResponse.success(data);
  }

  @Get('recent-activity')
  @ApiOperation({ summary: 'Get recent activity feed' })
  async getRecentActivity() {
    const data = await this.service.getRecentActivity();
    return ApiResponse.success(data);
  }
}
