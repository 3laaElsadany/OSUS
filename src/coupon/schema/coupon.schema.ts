import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type CouponDocument = Coupon & Document;

export enum DiscountType {
  PERCENTAGE = 'PERCENTAGE',
  FIXED = 'FIXED',
}

@Schema({ timestamps: true })
export class Coupon {
  @ApiProperty({ description: 'Coupon Code', example: 'SUMMER2025' })
  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  code: string;

  @ApiProperty({ enum: DiscountType, example: DiscountType.PERCENTAGE })
  @Prop({ required: true, enum: DiscountType })
  type: DiscountType;

  @ApiProperty({
    description: 'Discount Value (Percentage or Fixed Amount)',
    example: 10,
  })
  @Prop({ required: true, min: 0 })
  value: number;

  @ApiProperty({
    description: 'Minimum Order Value to apply coupon',
    example: 100,
  })
  @Prop({ default: 0, min: 0 })
  minOrderValue: number;

  @ApiProperty({
    description: 'Maximum Discount Amount (for Percentage type)',
    example: 50,
    required: false,
  })
  @Prop({ default: null })
  maxDiscount: number;

  @ApiProperty({
    description: 'Expiration Date',
    example: '2026-12-31T00:00:00.000Z',
  })
  @Prop({ required: true })
  expirationDate: Date;

  @ApiProperty({
    description: 'Maximum number of times this coupon can be used total',
    example: 100,
  })
  @Prop({ default: null })
  usageLimit: number; // Global limit

  @ApiProperty({ description: 'Current usage count', example: 0 })
  @Prop({ default: 0 })
  usedCount: number;

  @ApiProperty({ description: 'Is coupon active?', default: true })
  @Prop({ default: true })
  isActive: boolean;
}

export const CouponSchema = SchemaFactory.createForClass(Coupon);
