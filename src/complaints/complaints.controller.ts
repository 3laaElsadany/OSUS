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
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { ComplaintsService } from './complaints.service';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { UpdateComplaintStatusDto } from './dto/update-complaint-status.dto';

import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { ComplaintOwnerOrAdminGuard } from './guards/complaint-owner-or-admin.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { Permission } from 'src/common/constants/permissions';

@ApiTags('Complaints')
@ApiBearerAuth()
@Controller('complaints')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ComplaintsController {
  constructor(private readonly service: ComplaintsService) {}

  // ================= CREATE COMPLAINT =================
  @Post()
  @ApiOperation({ summary: 'Create complaint' })
  @ApiResponse({
    status: 201,
    description: 'Complaint created successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @HttpCode(HttpStatus.CREATED)
  create(@Req() req, @Body() dto: CreateComplaintDto) {
    return this.service.create(dto, req.user.userId);
  }

  // ================= MY COMPLAINTS =================
  @Get('my')
  @ApiOperation({ summary: 'Get my complaints' })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        code: 200,
        status: true,
        data: [
          {
            _id: '697640ef192432eb0386869a',
            userId: '6975e9b2c8bf23071e8a0ecb',
            title: 'Late service',
            message: 'The service provider arrived late',
            type: 'service',
            status: 'open',
            createdAt: '2026-01-25T16:12:31.579Z',
            updatedAt: '2026-01-25T16:12:31.579Z',
            __v: 0,
          },
        ],
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findMy(@Req() req) {
    return this.service.findMy(req.user.userId);
  }

  // ================= ALL COMPLAINTS (ADMIN) =================
  @Get('admin')
  @ApiOperation({ summary: 'Get all complaints (Admin, Super Admin)' })
  @ApiResponse({
    status: 200,
    schema: {
      example: [
        {
          code: 200,
          status: true,
          data: [
            {
              _id: '697640ef192432eb0386869a',
              userId: {
                _id: '6975e9b2c8bf23071e8a0ecb',
                email: 'test@gmail.com',
              },
              title: 'Late service',
              message: 'The service provider arrived late',
              type: 'service',
              status: 'open',
              createdAt: '2026-01-25T16:12:31.579Z',
              updatedAt: '2026-01-25T16:12:31.579Z',
              __v: 0,
            },
          ],
          timestamp: '2026-01-25T16:18:21.522Z',
        },
      ],
    },
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin, Super Admin only',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @RequirePermissions(Permission.COMPLAINT_READ_ALL)
  findAll() {
    return this.service.findAllForAdmin();
  }

  // ================= GET COMPLAINT BY ID =================
  @Get(':id')
  @ApiOperation({
    summary: 'Get complaint by ID (Owner / Admin / Super Admin)',
  })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        code: 200,
        status: true,
        data: {
          _id: '697600aa8afd90836d3d8001',
          title: 'Late service',
          message: 'The service provider arrived late',
          type: 'service',
          status: 'open',
          userId: '6974ee7a5510b6b18d0eaae7',
          createdAt: '2026-01-25T12:00:00.000Z',
          updatedAt: '2026-01-25T12:00:00.000Z',
        },
        timestamp: '2026-01-25T12:10:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Complaint not found' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Owner ,Admin, Super Admin only',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseGuards(ComplaintOwnerOrAdminGuard)
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  // ================= UPDATE STATUS =================
  @Patch(':id/status')
  @ApiOperation({ summary: 'Update complaint status (Admin, Super Admin)' })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        code: 200,
        status: true,
        data: {
          _id: '697640f1192432eb038686a0',
          userId: '6975e9b2c8bf23071e8a0ecb',
          title: 'Late service',
          message: 'The service provider arrived late',
          type: 'service',
          status: 'in_progress',
          createdAt: '2026-01-25T16:12:33.334Z',
          updatedAt: '2026-01-25T16:34:29.548Z',
          __v: 0,
        },
        timestamp: '2026-01-25T16:34:29.550Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid status value' })
  @ApiResponse({ status: 404, description: 'Complaint not found' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin, Super Admin only',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @RequirePermissions(Permission.COMPLAINT_UPDATE_STATUS)
  updateStatus(@Param('id') id: string, @Body() dto: UpdateComplaintStatusDto) {
    return this.service.updateStatus(id, dto);
  }

  // ================= DELETE COMPLAINT =================
  @Delete(':id')
  @ApiOperation({ summary: 'Delete complaint (Admin, Super Admin)' })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        code: 200,
        status: true,
        data: {
          message: 'Complaint deleted successfully',
        },
        timestamp: '2026-01-25T16:29:24.158Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Complaint not found' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin, Super Admin only',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @RequirePermissions(Permission.COMPLAINT_DELETE)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
