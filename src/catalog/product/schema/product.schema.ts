import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type ProductDocument = Product & Document;

@Schema({ timestamps: true })
export class Product {
  @ApiProperty({
    description: 'Name of the product',
    example: 'Modern Sofa',
  })
  @Prop({ required: true, trim: true })
  name: string;

  @ApiProperty({
    description: 'Unique slug for the product',
    example: 'modern-sofa',
  })
  @Prop({ required: true, unique: true, trim: true })
  slug: string;

  @ApiProperty({
    description: 'Detailed description of the product',
    example: 'A comfortable modern sofa...',
  })
  @Prop({ required: true })
  description: string;

  @ApiProperty({
    description: 'Price of the product',
    example: 24000,
  })
  @Prop({ required: true, min: 0 })
  price: number;

  @ApiProperty({
    description: 'Discounted price of the product',
    example: 20000,
    required: false,
  })
  @Prop({ min: 0 })
  discountPrice?: number;

  @ApiProperty({
    description: 'Images of the product',
    example: ['https://example.com/sofa1.jpg', 'https://example.com/sofa2.jpg'],
  })
  @Prop({ type: [String], default: [] })
  images: string[];

  @ApiProperty({
    description: 'Category ID of the product',
    example: '60d5ecb8b392d7001f4e3b5e',
  })
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Category',
    required: true,
  })
  category: string;

  @ApiProperty({
    description: 'Sub-Category ID of the product',
    example: '60d5ecb8b392d7001f4e3b5e',
  })
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'SubCategory',
    required: true,
  })
  subCategory: string;

  @ApiProperty({
    description: 'Discount details',
    example: { type: 'percentage', value: 10, percentage: 10 },
    required: false,
  })
  @Prop({
    type: { type: String, enum: ['percentage', 'fixed'], default: 'fixed' },
    value: Number,
    percentage: Number,
    startDate: Date,
    endDate: Date,
  })
  discount?: {
    type: string;
    value: number;
    percentage?: number;
    startDate?: Date;
    endDate?: Date;
  };

  @ApiProperty({
    description: 'Stock quantity available',
    example: 10,
  })
  @Prop({ required: true, min: 0, default: 0 })
  stock: number;

  @ApiProperty({
    description: 'Dynamic attributes (specs) like color, dimensions',
    example: { Color: 'Blue', Material: 'Leather' },
  })
  @Prop({ type: Map, of: String })
  attributes: Map<string, string>;

  @ApiProperty({
    description: 'Average rating of the product',
    example: 4.5,
  })
  @Prop({ default: 0, min: 0, max: 5 })
  rating: number;

  @ApiProperty({
    description: 'Total number of reviews',
    example: 12,
  })
  @Prop({ default: 0, min: 0 })
  reviewCount: number;

  @ApiProperty({
    description: 'Total number of sales',
    example: 50,
  })
  @Prop({ default: 0, min: 0 })
  salesCount: number;

  @ApiProperty({
    description: 'Total number of views',
    example: 100,
  })
  @Prop({ default: 0, min: 0 })
  viewCount: number;

  @ApiProperty({
    description: 'Is product featured (e.g. for homepage)',
    default: false,
  })
  @Prop({ default: false })
  isFeatured: boolean;

  @ApiProperty({
    description: 'Is product active and visible',
    default: true,
  })
  @Prop({ default: true })
  isActive: boolean;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
