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

import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationStatusDto } from './dto/update-reservation-status.dto';

import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { AuthGuard } from '@nestjs/passport';
import { ReservationOwnerOrAdminGuard } from './guards/reservation-owner-or-admin.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { Permission } from 'src/common/constants/permissions';

@ApiTags('Reservations')
@Controller('reservations')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ReservationsController {
  constructor(private readonly service: ReservationsService) {}

  // ================= CREATE RESERVATION =================
  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create reservation' })
  @ApiResponse({
    status: 201,
    description: 'Reservation created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input, time conflict detected ',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateReservationDto, @Req() req) {
    return this.service.create(dto, req.user.userId);
  }

  // ================= MY RESERVATIONS =================
  @Get('my')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my reservations' })
  @ApiResponse({
    status: 200,
    schema: {
      example: [
        {
          code: 200,
          status: true,
          data: [
            {
              _id: '6975e77fa590cb285c6884e0',
              serviceId: {
                _id: '6974efb17b643960eed3ec3f',
                name: 'string',
                description: 'string',
                duration: 10,
                price: 10,
                isActive: true,
                createdAt: '2026-01-24T16:13:37.656Z',
                updatedAt: '2026-01-24T16:19:52.195Z',
                __v: 0,
              },
              userId: '6974ee7a5510b6b18d0eaae7',
              clientName: 'Ahmed Ali',
              phone: '01012345678',
              address: 'Nasr City',
              date: '2026-02-01',
              startTime: '10:00',
              endTime: '10:10',
              status: 'pending',
              createdAt: '2026-01-25T09:50:55.593Z',
              updatedAt: '2026-01-25T09:50:55.593Z',
              __v: 0,
            },
          ],
          timestamp: '2026-01-25T09:51:27.536Z',
        },
      ],
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  findMy(@Req() req) {
    return this.service.findMy(req.user.userId);
  }

  // ================= ALL RESERVATIONS (ADMIN) =================
  @Get('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all reservations (Admin, Super Admin)' })
  @ApiResponse({
    status: 200,
    schema: {
      example: [
        {
          _id: '66c111222333',
          clientName: 'Ahmed Ali',
          phone: '01012345678',
          serviceId: {
            name: 'Home Cleaning',
          },
          userId: {
            _id: '66a999888777',
            email: 'ahmed@test.com',
          },
          date: '2026-02-01',
          startTime: '10:00',
          endTime: '12:00',
          status: 'confirmed',
        },
      ],
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin, Super Admin only',
  })
  @RequirePermissions(Permission.RESERVATION_READ_ALL)
  findAllReservations() {
    return this.service.findAllAdmin();
  }

  // ================= GET BY ID =================
  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get reservation by ID (Client / Super Admin / Admin)',
  })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        code: 200,
        status: true,
        data: {
          _id: '6975e77fa590cb285c6884e0',
          serviceId: {
            _id: '6974efb17b643960eed3ec3f',
            name: 'string',
            description: 'string',
            duration: 10,
            price: 10,
            isActive: true,
            createdAt: '2026-01-24T16:13:37.656Z',
            updatedAt: '2026-01-24T16:19:52.195Z',
            __v: 0,
          },
          userId: {
            _id: '6974ee7a5510b6b18d0eaae7',
            firstName: '3laa',
            lastName: 'elsayed',
            phone: '+1556738581',
            email: 'elsadanyalaa30@gmail.com',
            role: 'marketer',
            createdAt: '2026-01-24T16:08:26.716Z',
            updatedAt: '2026-01-24T16:08:26.716Z',
          },
          clientName: 'Ahmed Ali',
          phone: '01012345678',
          address: 'Nasr City',
          date: '2026-02-01',
          startTime: '10:00',
          endTime: '10:10',
          status: 'pending',
          createdAt: '2026-01-25T09:50:55.593Z',
          updatedAt: '2026-01-25T09:50:55.593Z',
          __v: 0,
        },
        timestamp: '2026-01-25T10:06:19.556Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Reservation not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Owner, Admin, Super Admin only',
  })
  @UseGuards(ReservationOwnerOrAdminGuard)
  @RequirePermissions(Permission.RESERVATION_READ_ONE)
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  // ================= UPDATE STATUS =================
  @Patch(':id/status')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update reservation status (Admin, Super Admin)' })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        code: 200,
        status: true,
        data: {
          _id: '6975fb668afd90836d3d738f',
          serviceId: '6974efb17b643960eed3ec3f',
          userId: '6975e9b2c8bf23071e8a0ecb',
          clientName: 'Ahmed Ali',
          phone: '01012345678',
          address: 'Nasr City',
          date: '2026-02-01',
          startTime: '10:00',
          endTime: '10:10',
          status: 'confirmed',
          createdAt: '2026-01-25T11:15:50.243Z',
          updatedAt: '2026-01-25T11:30:29.531Z',
          __v: 0,
        },
        timestamp: '2026-01-25T11:30:29.616Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid status value' })
  @ApiResponse({ status: 404, description: 'Reservation not found' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin, Super Admin only',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @RequirePermissions(Permission.RESERVATION_UPDATE_STATUS)
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateReservationStatusDto,
  ) {
    return this.service.updateStatus(id, dto);
  }

  // ================= DELETE RESERVATION =================
  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete reservation (Admin, Super Admin)' })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        message: 'Reservation deleted successfully',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Reservation not found' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin, Super Admin only',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @RequirePermissions(Permission.RESERVATION_DELETE)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
