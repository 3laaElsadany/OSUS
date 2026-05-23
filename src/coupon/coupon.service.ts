import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Coupon, CouponDocument, DiscountType } from './schema/coupon.schema';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';

@Injectable()
export class CouponService {
  constructor(
    @InjectModel(Coupon.name) private couponModel: Model<CouponDocument>,
  ) {}

  async create(createCouponDto: CreateCouponDto): Promise<Coupon> {
    const existing = await this.couponModel.findOne({
      code: createCouponDto.code,
    });
    if (existing) {
      throw new BadRequestException('Coupon code already exists');
    }
    const coupon = new this.couponModel(createCouponDto);
    return coupon.save();
  }

  async findAll(): Promise<Coupon[]> {
    return this.couponModel.find().sort({ createdAt: -1 });
  }

  async findOne(id: string): Promise<Coupon> {
    const coupon = await this.couponModel.findById(id);
    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }
    return coupon;
  }

  async update(id: string, updateCouponDto: UpdateCouponDto): Promise<Coupon> {
    const coupon = await this.couponModel.findByIdAndUpdate(
      id,
      updateCouponDto,
      { new: true },
    );
    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }
    return coupon;
  }

  async remove(id: string): Promise<void> {
    const result = await this.couponModel.deleteOne({ _id: id });
    if (result.deletedCount === 0) {
      throw new NotFoundException('Coupon not found');
    }
  }

  async validateCoupon(
    code: string,
    orderTotal: number,
  ): Promise<{ coupon: Coupon; discountAmount: number }> {
    const coupon = await this.couponModel.findOne({ code });

    if (!coupon) {
      throw new NotFoundException('Invalid coupon code');
    }

    if (!coupon.isActive) {
      throw new BadRequestException('Coupon is inactive');
    }

    if (new Date() > coupon.expirationDate) {
      throw new BadRequestException('Coupon has expired');
    }

    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      throw new BadRequestException('Coupon usage limit reached');
    }

    if (orderTotal < coupon.minOrderValue) {
      throw new BadRequestException(
        `Minimum order value of ${coupon.minOrderValue} required`,
      );
    }

    let discountAmount = 0;
    if (coupon.type === DiscountType.PERCENTAGE) {
      discountAmount = (orderTotal * coupon.value) / 100;
      if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
        discountAmount = coupon.maxDiscount;
      }
    } else {
      discountAmount = coupon.value;
    }

    // Ensure discount doesn't exceed total
    if (discountAmount > orderTotal) {
      discountAmount = orderTotal;
    }

    return { coupon, discountAmount };
  }

  async incrementUsage(code: string) {
    await this.couponModel.updateOne({ code }, { $inc: { usedCount: 1 } });
  }
}
