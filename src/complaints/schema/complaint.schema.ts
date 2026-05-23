import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type ComplaintDocument = Complaint & Document;

export enum ComplaintStatus {
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  CLOSED = 'closed',
}

@Schema({ timestamps: true })
export class Complaint {
  @ApiProperty({
    example: '66b8f9c2e2a4f1a9b1234567',
    description: 'ID of the user who created the complaint',
  })
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @ApiProperty({
    example: 'Late service',
    description: 'Complaint title',
  })
  @Prop({ required: true })
  title: string;

  @ApiProperty({
    example: 'The service provider arrived late',
    description: 'Detailed complaint message',
  })
  @Prop({ required: true })
  message: string;

  @ApiProperty({
    example: 'service',
    description: 'Complaint type (service, payment, behavior, etc.)',
  })
  @Prop({ required: true })
  type: string;

  @ApiProperty({
    enum: ComplaintStatus,
    example: ComplaintStatus.OPEN,
    description: 'Current complaint status',
  })
  @Prop({
    type: String,
    enum: ComplaintStatus,
    default: ComplaintStatus.OPEN,
  })
  status: ComplaintStatus;
}

export const ComplaintSchema = SchemaFactory.createForClass(Complaint);
