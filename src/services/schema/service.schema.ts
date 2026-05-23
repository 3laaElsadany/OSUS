import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { Document } from 'mongoose';

export type ServiceDocument = Service & Document;

@Schema({
  timestamps: true,
  collection: 'services',
})
export class Service {
  @ApiProperty({ example: 'Interior Design' })
  @Prop({ required: true, trim: true })
  name: string;

  @ApiProperty({ example: 'Full interior design service' })
  @Prop({ trim: true })
  description: string;

  @ApiProperty({ example: 60 })
  @Prop({ required: true })
  duration: number; // minutes

  @ApiProperty({ example: 1500 })
  @Prop({ required: true })
  price: number;

  @ApiProperty({ example: true })
  @Prop({ default: true })
  isActive: boolean;
}

export const ServiceSchema = SchemaFactory.createForClass(Service);
