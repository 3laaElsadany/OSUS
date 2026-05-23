import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type ContactDocument = Contact & Document;

@Schema({ timestamps: true })
export class Contact {
  @ApiProperty({ example: 'nekepac496@ostahie.com' })
  @Prop({ required: true, trim: true, lowercase: true })
  email: string;

  @ApiProperty({ example: '+201234567890' })
  @Prop({ required: true, trim: true })
  phone: string;

  @ApiProperty({ example: 'Inquiry about services' })
  @Prop({ required: true, trim: true })
  subject: string;

  @ApiProperty({ example: 'General' })
  @Prop({ required: true, trim: true })
  subType: string;

  @ApiProperty({ example: 'I would like to know more about your design packages.' })
  @Prop({ required: true, trim: true })
  description: string;

  @ApiProperty({ example: 'PENDING' })
  @Prop({ default: 'PENDING', enum: ['PENDING', 'REPLIED', 'ARCHIVED'] })
  status: string;
}

export const ContactSchema = SchemaFactory.createForClass(Contact);
