import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../user/schema/user.schema';

export type AddressDocument = Address & Document;

@Schema({ timestamps: true })
export class Address {
  @ApiProperty({ description: 'User ID' })
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  user: User;

  @ApiProperty({
    description: 'Address Label (e.g., Home, Work)',
    example: 'Home',
  })
  @Prop({ required: true })
  title: string;

  @ApiProperty({ description: 'First name of the recipient', example: 'John' })
  @Prop({ required: true })
  firstName: string;

  @ApiProperty({ description: 'Last name of the recipient', example: 'Doe' })
  @Prop({ required: true })
  lastName: string;

  @ApiProperty({
    description: 'Recipient full name',
    example: 'John Doe',
    required: false,
  })
  @Prop()
  recipientName?: string;

  @ApiProperty({ description: 'Phone Number', example: '+201000000000' })
  @Prop({ required: true })
  phone: string;

  @ApiProperty({ description: 'Country phone code', example: '+20' })
  @Prop({ required: true })
  countryCode: string;

  @ApiProperty({ description: 'Governorate', example: 'Cairo' })
  @Prop({ required: true })
  governorate: string;

  @ApiProperty({ description: 'City', example: 'Cairo' })
  @Prop({ required: true })
  city: string;

  @ApiProperty({ description: 'Region/Area', example: 'Nasr City' })
  @Prop()
  region: string;

  @ApiProperty({ description: 'Street Name', example: 'Abbas El Akkad' })
  @Prop()
  street: string;

  @ApiProperty({
    description: 'Full address details',
    example: '15A Abbas El Akkad, Nasr City, Cairo',
  })
  @Prop({ required: true })
  fullAddress: string;

  @ApiProperty({ description: 'Building Number/Name', example: '15A' })
  @Prop({ required: true })
  building: string;

  @ApiProperty({ description: 'Floor Number', example: '5' })
  @Prop({ required: true })
  floor: string;

  @ApiProperty({ description: 'Apartment Number', example: '502' })
  @Prop({ required: true })
  apartment: string;

  @ApiProperty({
    description: 'Landmark or additional directions',
    example: 'Near Starbucks',
    required: false,
  })
  @Prop()
  additionalInfo?: string;

  @ApiProperty({ description: 'Is this the default address?', default: false })
  @Prop({ default: false })
  isDefault: boolean;
}

export const AddressSchema = SchemaFactory.createForClass(Address);
