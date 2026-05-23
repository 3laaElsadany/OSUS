import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { ServiceFilterDto } from './dto/service-filter.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { Permission } from '../common/constants/permissions';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Services')
@Controller('services')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  // ================= CREATE SERVICE =================
  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create new service (Admin, Super Admin)' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 201,
    description: 'Service created successfully',
    schema: {
      example: {
        _id: '66b8f9c2e2a4f1a9b1234567',
        name: 'Home Cleaning',
        description: 'Full house cleaning service',
        duration: 120,
        price: 500,
        isActive: true,
        createdAt: '2026-01-24T10:30:00.000Z',
        updatedAt: '2026-01-24T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @RequirePermissions(Permission.SERVICE_CREATE)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateServiceDto) {
    return this.servicesService.create(dto);
  }

  // ================= GET ALL SERVICES =================
  @Public()
  @Get()
  @ApiOperation({
    summary: 'Get all active services with filtering and pagination',
  })
  @ApiResponse({
    status: 200,
    description: 'Paginated list of services',
  })
  findAll(@Query() filterDto: ServiceFilterDto) {
    return this.servicesService.findAll(filterDto);
  }

  // ================= GET SERVICE BY ID =================
  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get service by ID' })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        _id: '66b8f9c2e2a4f1a9b1234567',
        name: 'Home Cleaning',
        description: 'Full house cleaning service',
        duration: 120,
        price: 500,
        isActive: true,
        createdAt: '2026-01-24T10:30:00.000Z',
        updatedAt: '2026-01-24T10:30:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Service not found' })
  findOne(@Param('id') id: string) {
    return this.servicesService.findOne(id);
  }

  // ================= UPDATE SERVICE =================
  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update service (Admin, Super Admin)' })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        _id: '66b8f9c2e2a4f1a9b1234567',
        name: 'Home Cleaning Premium',
        description: 'Premium full house cleaning service',
        duration: 180,
        price: 800,
        isActive: true,
        createdAt: '2026-01-24T10:30:00.000Z',
        updatedAt: '2026-01-25T12:00:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Service not found' })
  @RequirePermissions(Permission.SERVICE_UPDATE)
  update(@Param('id') id: string, @Body() dto: UpdateServiceDto) {
    return this.servicesService.update(id, dto);
  }

  // ================= DELETE (SOFT DELETE) =================
  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Deactivate service (Admin, Super Admin)' })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        message: 'Service deactivated successfully',
        sevice: {
          _id: '66b8f9c2e2a4f1a9b1234567',
          name: 'Home Cleaning',
          description: 'Full house cleaning service',
          duration: 120,
          price: 500,
          isActive: false,
          createdAt: '2026-01-24T10:30:00.000Z',
          updatedAt: '2026-01-26T15:45:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  @ApiResponse({ status: 404, description: 'Service not found' })
  @RequirePermissions(Permission.SERVICE_DELETE)
  remove(@Param('id') id: string) {
    return this.servicesService.remove(id);
  }
}
