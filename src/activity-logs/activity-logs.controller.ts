import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ActivityLogsService } from './activity-logs.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums';
import { ApiResponse } from '../common/api-response';

@ApiTags('Activity Logs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('activity-logs')
export class ActivityLogsController {
  constructor(private service: ActivityLogsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all activity logs (Admin only)' })
  async findAll(@Query('page') page = 1, @Query('limit') limit = 20) {
    const data = await this.service.findAll(+page, +limit);
    return ApiResponse.success(data);
  }
}
