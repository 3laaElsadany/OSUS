import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../user/schema/user.schema';

export type UnitDocument = Unit & Document;

export enum UnitType {
  APARTMENT = 'apartment',
  VILLA = 'villa',
  DUPLEX = 'duplex',
}

@Schema({
  timestamps: true,
  collection: 'units',
})
export class Unit {
  @ApiProperty({
    description: 'The unique identifier of the unit',
    example: '507f1f77bcf86cd799439012',
  })
  _id?: string;

  @ApiProperty({
    description: 'Display name of the unit',
    example: 'OSUS Demo Apartment',
  })
  @Prop({ required: true, trim: true })
  name: string;

  @ApiProperty({
    description: 'Optional description of the unit',
    example: '3-bedroom apartment with open kitchen',
    required: false,
  })
  @Prop({ required: false, trim: true })
  description?: string;

  @ApiProperty({
    description: 'Type of the unit',
    example: UnitType.APARTMENT,
    enum: UnitType,
    required: false,
  })
  @Prop({ type: String, enum: UnitType, required: false })
  type?: UnitType;

  @ApiProperty({
    description: 'Total area of the unit in square meters',
    example: 120,
    required: false,
  })
  @Prop({ required: false })
  area?: number;

  @ApiProperty({
    description: 'Owner user id',
    example: '507f1f77bcf86cd799439011',
  })
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  ownerId: Types.ObjectId;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2025-12-02T15:00:00.000Z',
  })
  createdAt?: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2025-12-02T15:00:00.000Z',
  })
  updatedAt?: Date;
}

export const UnitSchema = SchemaFactory.createForClass(Unit);
