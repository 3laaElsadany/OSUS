import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CouponService } from './coupon.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { Permission } from '../common/constants/permissions';

@ApiTags('Coupons')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('coupons')
export class CouponController {
  constructor(private readonly couponService: CouponService) {}

  @Post()
  @RequirePermissions(Permission.COUPON_CREATE)
  @ApiOperation({ summary: 'Create a new coupon (Admin)' })
  create(@Body() createCouponDto: CreateCouponDto) {
    return this.couponService.create(createCouponDto);
  }

  @Get()
  @RequirePermissions(Permission.COUPON_READ)
  @ApiOperation({ summary: 'Get all coupons (Admin)' })
  findAll() {
    return this.couponService.findAll();
  }

  @Get('validate')
  @ApiOperation({ summary: 'Validate a coupon code' })
  async validate(@Query('code') code: string, @Query('amount') amount: number) {
    const { coupon, discountAmount } = await this.couponService.validateCoupon(
      code,
      Number(amount),
    );
    return {
      valid: true,
      code: coupon.code,
      discountAmount,
      type: coupon.type,
      value: coupon.value,
    };
  }

  @Get(':id')
  @RequirePermissions(Permission.COUPON_READ)
  @ApiOperation({ summary: 'Get coupon details (Admin)' })
  findOne(@Param('id') id: string) {
    return this.couponService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions(Permission.COUPON_UPDATE)
  @ApiOperation({ summary: 'Update coupon (Admin)' })
  update(@Param('id') id: string, @Body() updateCouponDto: UpdateCouponDto) {
    return this.couponService.update(id, updateCouponDto);
  }

  @Delete(':id')
  @RequirePermissions(Permission.COUPON_DELETE)
  @ApiOperation({ summary: 'Delete coupon (Admin)' })
  remove(@Param('id') id: string) {
    return this.couponService.remove(id);
  }
}
