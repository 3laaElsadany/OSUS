import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';

export type UserDocument = User & Document;

export enum UserRole {
  ADMIN = 'admin',
  EMPLOYEE = 'employee',
  MARKETER = 'marketer',
  SUPERADMIN = 'super-admin',
  USER = 'user',
}

@Schema({
  timestamps: true,
  collection: 'users',
})
export class User {
  @ApiProperty({
    description: 'The unique identifier of the user',
    example: '507f1f77bcf86cd799439011',
  })
  _id?: string;

  @ApiProperty({
    description: 'The first name of the user',
    example: 'John',
  })
  @Prop({ required: true })
  firstName: string;

  @ApiProperty({
    description: 'The last name of the user',
    example: 'Doe',
  })
  @Prop({ required: true })
  lastName: string;

  @ApiProperty({
    description: 'The phone number of the user',
    example: '+1234567890',
  })
  @Prop({ type: String, trim: true, unique: true, default: null })
  phone?: string | null;

  @ApiProperty({
    description: 'The email address of the user',
    example: 'john.doe@example.com',
    format: 'email',
  })
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ type: String, default: null })
  password?: string | null;

  @ApiProperty({
    description: 'The role of the user',
    example: UserRole.USER,
    enum: UserRole,
  })
  @Prop({ type: String, enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @ApiProperty({
    description: 'The creation timestamp',
    example: '2025-12-02T15:00:00.000Z',
  })
  createdAt?: Date;

  @ApiProperty({
    description: 'The last update timestamp',
    example: '2025-12-02T15:00:00.000Z',
  })
  updatedAt?: Date;

  @ApiProperty({ example: false })
  @Prop({ default: false })
  isVerified: boolean;

  @ApiProperty({ example: '123456', required: false })
  @Prop({ type: String, default: null })
  otp?: string | null;

  @ApiProperty({ example: '2026-01-29T15:00:00Z', required: false })
  @Prop({ type: Date, default: null })
  otpExpiresAt?: Date | null;

  @ApiProperty({ example: 'google', required: false })
  @Prop({ type: String, default: 'local' })
  provider: string;

  @ApiProperty({ example: '1414v1fsa...', required: false })
  @Prop({ unique: true, sparse: true })
  googleId?: string;
  
  @ApiProperty({ example: false })
  @Prop({ default: false })
  isDeleted?: boolean;

  @ApiProperty({
    description: 'Specific permissions for the user',
    example: ['USER_READ', 'UNIT_CREATE'],
    required: false,
  })
  @Prop({ type: [String], default: [] })
  permissions?: string[];
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.set('toObject', {
  transform: (_, ret: any) => {
    delete ret.password;
    delete ret.otp;
    delete ret.otpExpiresAt;
    delete ret.isDeleted;
    delete ret.__v;
    return ret;
  },
});

UserSchema.set('toJSON', {
  transform: (_, ret: any) => {
    delete ret.password;
    delete ret.otp;
    delete ret.otpExpiresAt;
    delete ret.isDeleted;
    delete ret.__v;
    return ret;
  },
});

function autoExcludeDeleted() {
  this.where({ isDeleted: false });
}

UserSchema.pre('find', autoExcludeDeleted);
UserSchema.pre('findOne', autoExcludeDeleted);
UserSchema.pre('findOneAndUpdate', autoExcludeDeleted);
UserSchema.pre('countDocuments', autoExcludeDeleted);
