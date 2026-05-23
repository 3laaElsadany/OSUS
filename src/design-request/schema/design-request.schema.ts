import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from '../../user/schema/user.schema';
import { ApiProperty } from '@nestjs/swagger';

export type DesignRequestDocument = DesignRequest & Document;

export enum DesignRequestStatus {
  PENDING = 'PENDING',
  IN_REVIEW = 'IN_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  COMPLETED = 'COMPLETED',
}

@Schema({ timestamps: true })
export class DesignRequest {
  @ApiProperty({ description: 'User ID who requested the design' })
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  user: Types.ObjectId;

  @ApiProperty({
    description: 'Project Name/Title',
    example: 'My Dream Apartment',
  })
  @Prop({ required: true, trim: true })
  title: string;

  @ApiProperty({ description: 'City', example: 'Riyadh' })
  @Prop({ required: true })
  city: string;

  @ApiProperty({ description: 'Compound/Area', example: 'Al-Narjis' })
  @Prop({ required: true })
  compound: string;

  @ApiProperty({ description: 'Area in square meters', example: 150 })
  @Prop({ required: true, min: 0 })
  area: number;

  @ApiProperty({ description: 'Number of rooms', example: 3 })
  @Prop({ required: true, min: 1 })
  rooms: number;

  @ApiProperty({ description: 'Number of bathrooms', example: 2 })
  @Prop({ required: true, min: 1 })
  bathrooms: number;

  @ApiProperty({
    description: 'Unit layout/plan image URL',
    example: '/uploads/plan.jpg',
  })
  @Prop({ required: true })
  planImage: string;

  @ApiProperty({ description: 'Unit video URL', example: '/uploads/video.mp4' })
  @Prop({ required: false })
  videoUrl?: string;

  @ApiProperty({
    description: 'Generated 3D model URL',
    example: '/uploads/3d-model.glb',
  })
  @Prop({ required: false })
  threeDModelUrl?: string;

  @ApiProperty({
    description: 'Additional notes',
    example: 'I prefer modern style...',
  })
  @Prop()
  notes?: string;

  @ApiProperty({
    enum: DesignRequestStatus,
    description: 'Current status of the request',
  })
  @Prop({
    required: true,
    enum: DesignRequestStatus,
    default: DesignRequestStatus.PENDING,
  })
  status: DesignRequestStatus;
}

export const DesignRequestSchema = SchemaFactory.createForClass(DesignRequest);
