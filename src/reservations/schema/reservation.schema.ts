import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { Document, Types } from 'mongoose';

export type ReservationDocument = Reservation & Document;

export enum ReservationStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
}

@Schema({ timestamps: true })
export class Reservation {
  @ApiProperty({ example: '66b8f9c2e2a4f1a9b1234567' })
  @Prop({ type: Types.ObjectId, ref: 'Service', required: true })
  serviceId: Types.ObjectId;

  @ApiProperty({ example: '66a7e8d9c3f2a1b987654321', required: false })
  @Prop({ type: Types.ObjectId, ref: 'User', required: false })
  userId?: Types.ObjectId;

  @ApiProperty({ example: 'Ahmed Ali' })
  @Prop({ required: true })
  clientName: string;

  @ApiProperty({ example: '01012345678' })
  @Prop({ required: true })
  phone: string;

  @ApiProperty({ example: 'Nasr City' })
  @Prop({ required: true })
  address: string;

  @ApiProperty({ example: '2026-02-01' })
  @Prop({ required: true })
  date: string;

  @ApiProperty({ example: '10:00' })
  @Prop({ required: true })
  startTime: string;

  @ApiProperty({ example: '12:00' })
  @Prop({ required: true })
  endTime: string;

  @ApiProperty({
    enum: ReservationStatus,
    example: ReservationStatus.PENDING,
  })
  @Prop({
    type: String,
    enum: ReservationStatus,
    default: ReservationStatus.PENDING,
  })
  status: ReservationStatus;
}

export const ReservationSchema = SchemaFactory.createForClass(Reservation);
