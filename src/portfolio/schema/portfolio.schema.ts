import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type PortfolioDocument = Portfolio & Document;

export enum PortfolioType {
  APARTMENT = 'APARTMENT',
  VILLA = 'VILLA',
  DUPLEX = 'DUPLEX',
  COMMERCIAL = 'COMMERCIAL',
  OTHER = 'OTHER',
}

@Schema({ timestamps: true })
export class Portfolio {
  @ApiProperty({
    description: 'Title of the project',
    example: 'Modern Villa Design',
  })
  @Prop({ required: true, trim: true })
  title: string;

  @ApiProperty({
    description: 'Description of the project',
    example: 'A luxury villa with 5 bedrooms...',
  })
  @Prop({ required: true })
  description: string;

  @ApiProperty({ enum: PortfolioType, description: 'Type of the project' })
  @Prop({ required: true, enum: PortfolioType, default: PortfolioType.OTHER })
  type: PortfolioType;

  @ApiProperty({ description: 'Area in square meters', example: 350 })
  @Prop({ required: true, min: 0 })
  area: number;

  @ApiProperty({
    description: 'Main cover image',
    example: '/uploads/cover.jpg',
  })
  @Prop({ required: true })
  coverImage: string;

  @ApiProperty({
    description: 'Gallery images',
    example: ['/uploads/img1.jpg', '/uploads/img2.jpg'],
  })
  @Prop({ type: [String], default: [] })
  gallery: string[];

  @ApiProperty({ description: 'Is featured project?', default: false })
  @Prop({ default: false })
  isFeatured: boolean;
}

export const PortfolioSchema = SchemaFactory.createForClass(Portfolio);
