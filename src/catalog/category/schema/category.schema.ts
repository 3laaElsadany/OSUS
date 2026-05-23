import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type CategoryDocument = Category & Document;

@Schema({ timestamps: true })
export class Category {
  @ApiProperty({
    description: 'Name of the category',
    example: 'Furniture',
  })
  @Prop({ required: true, trim: true })
  name: string;

  @ApiProperty({
    description: 'Slug for SEO friendly URLs',
    example: 'furniture',
  })
  @Prop({ unique: true, trim: true })
  slug: string;

  @ApiProperty({
    description: 'Image URL for the category',
    example: 'https://example.com/furniture.jpg',
    required: false,
  })
  @Prop()
  image?: string;

  @ApiProperty({
    description: 'Whether the category is active and visible',
    default: true,
  })
  @Prop({ default: true })
  isActive: boolean;
}

export const CategorySchema = SchemaFactory.createForClass(Category);
