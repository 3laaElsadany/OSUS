import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type VideoDocument = Video & Document;

@Schema({ timestamps: true })
export class Video {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  videoUrl: string;

  @Prop({ required: true })
  thumbnail: string;

  @Prop()
  tag?: string; // e.g. "3D DESIGN"

  @Prop({ default: true })
  isActive: boolean;
}

export const VideoSchema = SchemaFactory.createForClass(Video);
