import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TipController } from './tip.controller';
import { TipService } from './tip.service';
import { Tip, TipSchema } from './schema/tip.schema';
import { UploadModule } from '../common/upload/upload.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Tip.name, schema: TipSchema }]),
    UploadModule,
  ],
  controllers: [TipController],
  providers: [TipService],
  exports: [TipService],
})
export class TipModule {}
