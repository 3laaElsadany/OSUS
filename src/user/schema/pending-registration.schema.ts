import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from './user.schema';

export type PendingRegistrationDocument = PendingRegistration & Document;

@Schema({ timestamps: true, collection: 'pending_registrations' })
export class PendingRegistration {
  @ApiProperty({ example: 'John' })
  @Prop({ required: true })
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @Prop({ required: true })
  lastName: string;

  @ApiProperty({ example: 'google', required: false })
  @Prop({ type: String, default: 'local' })
  provider: string;

  @ApiProperty({ example: '1414v1fsa...', required: false })
  @Prop({ unique: true, sparse: true })
    googleId?: string;

  @ApiProperty({ example: '+1234567890' })
  @Prop({ type: String, trim: true, unique: true, default: null })
  phone?: string | null;

  @ApiProperty({ example: 'john.doe@example.com' })
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @ApiProperty({ description: 'Hashed password' })
  @Prop({ required: true })
  passwordHash: string;

  @ApiProperty({ enum: UserRole, example: UserRole.USER })
  @Prop({ type: String, enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @ApiProperty({
    description: 'Specific permissions for the user',
    example: ['USER_READ', 'UNIT_CREATE'],
    required: false,
  })
  @Prop({ type: [String], default: [] })
  permissions?: string[];

  @ApiProperty({ example: '123456' })
  @Prop({ type: String, required: true })
  otp: string;

  @ApiProperty({ example: '2026-01-29T15:00:00Z' })
  @Prop({ type: Date, required: true })
  otpExpiresAt: Date;
}

export const PendingRegistrationSchema =
  SchemaFactory.createForClass(PendingRegistration);
