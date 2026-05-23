import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { Permission } from '../common/constants/permissions';
import { OrderStatus } from './schema/order.schema';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @ApiOperation({ summary: 'Create order from cart' })
  create(@Request() req, @Body() createOrderDto: CreateOrderDto) {
    return this.orderService.create(req.user.userId, createOrderDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get my orders' })
  findAll(@Request() req) {
    return this.orderService.findAll(req.user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order details' })
  findOne(@Request() req, @Param('id') id: string) {
    return this.orderService.findOne(id, req.user.userId, req.user.role);
  }

  // Admin Endpoints
  @Get('admin/all')
  @RequirePermissions(Permission.ORDER_READ_ALL)
  @ApiOperation({ summary: 'Get all orders (Admin)' })
  findAllAdmin() {
    return this.orderService.findAllAdmin();
  }

  @Patch(':id/status')
  @RequirePermissions(Permission.ORDER_UPDATE_STATUS)
  @ApiOperation({ summary: 'Update order status (Admin)' })
  updateStatus(@Param('id') id: string, @Body('status') status: OrderStatus) {
    return this.orderService.updateStatus(id, status);
  }
}
