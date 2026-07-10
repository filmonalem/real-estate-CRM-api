import {
  Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PropertiesService } from './properties.service';
import { CreatePropertyDto, UpdatePropertyDto, SearchPropertyDto } from './dto/property.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { UserRole } from '../common/enums';
import { ApiResponse } from '../common/api-response';
import { User } from '../users/entities/user.entity';

@ApiTags('Properties')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('properties')
export class PropertiesController {
  constructor(private service: PropertiesService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Create a property' })
  async create(@Body() dto: CreatePropertyDto, @CurrentUser() user: User) {
    const data = await this.service.create(dto, user);
    return ApiResponse.success(data, 'Property created');
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'List all properties' })
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('sortBy') sortBy = 'createdAt',
    @Query('sortOrder') sortOrder: 'ASC' | 'DESC' = 'DESC',
  ) {
    const data = await this.service.findAll(+page, +limit, sortBy, sortOrder);
    return ApiResponse.success(data);
  }

  @Get('search')
  @Public()
  @ApiOperation({ summary: 'Search and filter properties' })
  async search(@Query() filter: SearchPropertyDto) {
    const data = await this.service.search(filter);
    return ApiResponse.success(data);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get property by ID' })
  async findOne(@Param('id') id: string) {
    const data = await this.service.findOne(id);
    return ApiResponse.success(data);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Update property' })
  async update(@Param('id') id: string, @Body() dto: UpdatePropertyDto, @CurrentUser() user: User) {
    const data = await this.service.update(id, dto, user);
    return ApiResponse.success(data, 'Property updated');
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete property' })
  async remove(@Param('id') id: string) {
    const data = await this.service.remove(id);
    return ApiResponse.success(data);
  }
}
