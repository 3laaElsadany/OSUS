import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type SpaceDocument = Space & Document;

export enum SpaceType {
  LIVING_ROOM = 'LIVING_ROOM',
  BEDROOM = 'BEDROOM',
  KITCHEN = 'KITCHEN',
  BATHROOM = 'BATHROOM',
  DINING_ROOM = 'DINING_ROOM',
  BALCONY = 'BALCONY',
  OTHER = 'OTHER',
}

@Schema({ timestamps: true, collection: 'spaces' })
export class Space {
  @Prop({ required: true })
  name: string;

  @Prop({ type: String, enum: SpaceType, default: SpaceType.OTHER })
  type: SpaceType;

  @Prop({ required: true, type: MongooseSchema.Types.ObjectId, ref: 'Unit' })
  unitId: string;

  @Prop()
  area?: number;
}

export const SpaceSchema = SchemaFactory.createForClass(Space);
