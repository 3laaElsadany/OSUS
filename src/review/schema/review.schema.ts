import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../user/schema/user.schema';
import { Product } from '../../catalog/product/schema/product.schema';

export type ReviewDocument = Review & Document;

@Schema({ timestamps: true })
export class Review {
  @ApiProperty({ description: 'User who wrote the review' })
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  user: User;

  @ApiProperty({ description: 'Product being reviewed' })
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Product', required: true })
  product: Product;

  @ApiProperty({ description: 'Rating from 1 to 5', example: 5 })
  @Prop({ required: true, min: 1, max: 5 })
  rating: number;

  @ApiProperty({ description: 'Review comment' })
  @Prop({ required: true, trim: true })
  comment: string;

  @ApiProperty({
    description: 'Review images',
    example: ['/uploads/review1.jpg'],
  })
  @Prop({ type: [String], default: [] })
  images: string[];
}

export const ReviewSchema = SchemaFactory.createForClass(Review);
// Compound index to ensure a user can only review a product once
ReviewSchema.index({ user: 1, product: 1 }, { unique: true });
