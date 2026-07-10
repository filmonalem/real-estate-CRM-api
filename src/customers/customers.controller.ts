import {
  Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import {
  CreateCustomerDto, UpdateCustomerDto, CreateNoteDto,
  CreateInterestDto, AssignAgentDto, FilterCustomerDto,
} from './dto/customer.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/enums';
import { ApiResponse } from '../common/api-response';
import { User } from '../users/entities/user.entity';

@ApiTags('Customers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('customers')
export class CustomersController {
  constructor(private service: CustomersService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Create a customer' })
  async create(@Body() dto: CreateCustomerDto, @CurrentUser() user: User) {
    const data = await this.service.create(dto, user);
    return ApiResponse.success(data, 'Customer created');
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'List customers with filters' })
  async findAll(@Query() filter: FilterCustomerDto) {
    const data = await this.service.findAll(filter);
    return ApiResponse.success(data);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Get customer by ID' })
  async findOne(@Param('id') id: string) {
    const data = await this.service.findOne(id);
    return ApiResponse.success(data);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Update customer' })
  async update(@Param('id') id: string, @Body() dto: UpdateCustomerDto, @CurrentUser() user: User) {
    const data = await this.service.update(id, dto, user);
    return ApiResponse.success(data, 'Customer updated');
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete customer' })
  async remove(@Param('id') id: string) {
    const data = await this.service.remove(id);
    return ApiResponse.success(data);
  }

  @Post(':id/notes')
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Add a note to customer' })
  async addNote(@Param('id') id: string, @Body() dto: CreateNoteDto, @CurrentUser() user: User) {
    const data = await this.service.addNote(id, dto, user);
    return ApiResponse.success(data, 'Note added');
  }

  @Get(':id/notes')
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Get customer notes' })
  async getNotes(@Param('id') id: string) {
    const data = await this.service.getNotes(id);
    return ApiResponse.success(data);
  }

  @Post(':id/interests')
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Add property interest for customer' })
  async addInterest(@Param('id') id: string, @Body() dto: CreateInterestDto) {
    const data = await this.service.addInterest(id, dto);
    return ApiResponse.success(data, 'Interest added');
  }

  @Get(':id/interests')
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Get customer property interests' })
  async getInterests(@Param('id') id: string) {
    const data = await this.service.getInterests(id);
    return ApiResponse.success(data);
  }

  @Delete(':customerId/interests/:interestId')
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Remove customer property interest' })
  async removeInterest(@Param('customerId') customerId: string, @Param('interestId') interestId: string) {
    const data = await this.service.removeInterest(customerId, interestId);
    return ApiResponse.success(data);
  }

  @Post(':id/assign-agent')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Assign agent to customer' })
  async assignAgent(@Param('id') id: string, @Body() dto: AssignAgentDto, @CurrentUser() user: User) {
    const data = await this.service.assignAgent(id, dto, user);
    return ApiResponse.success(data, 'Agent assigned');
  }

  @Get(':id/activities')
  @Roles(UserRole.ADMIN, UserRole.AGENT)
  @ApiOperation({ summary: 'Get customer activity timeline' })
  async getActivities(@Param('id') id: string) {
    const data = await this.service.getActivities(id);
    return ApiResponse.success(data);
  }
}
