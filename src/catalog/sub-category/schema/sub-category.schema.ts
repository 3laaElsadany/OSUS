import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type SubCategoryDocument = SubCategory & Document;

@Schema({ timestamps: true })
export class SubCategory {
  @ApiProperty({
    description: 'Name of the sub-category',
    example: 'Sofa',
  })
  @Prop({ required: true, trim: true })
  name: string;

  @ApiProperty({
    description: 'Slug for SEO friendly URLs',
    example: 'sofa',
  })
  @Prop({ unique: true, trim: true })
  slug: string;

  @ApiProperty({
    description: 'Image URL for the sub-category',
    example: 'https://example.com/sofa.jpg',
    required: false,
  })
  @Prop()
  image?: string;

  @ApiProperty({
    description: 'Parent Category ID',
    example: '60d5ecb8b392d7001f4e3b5e',
    required: true,
  })
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Category',
    required: true,
  })
  category: string;

  @ApiProperty({
    description: 'Whether the sub-category is active and visible',
    default: true,
  })
  @Prop({ default: true })
  isActive: boolean;
}

export const SubCategorySchema = SchemaFactory.createForClass(SubCategory);
