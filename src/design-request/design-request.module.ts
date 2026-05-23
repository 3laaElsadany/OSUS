import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DesignRequestController } from './design-request.controller';
import { DesignRequestService } from './design-request.service';
import {
  DesignRequest,
  DesignRequestSchema,
} from './schema/design-request.schema';
import { UploadModule } from '../common/upload/upload.module';
import { ThreeDModule } from '../three-d/three-d.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DesignRequest.name, schema: DesignRequestSchema },
    ]),
    UploadModule,
    ThreeDModule,
  ],
  controllers: [DesignRequestController],
  providers: [DesignRequestService],
})
export class DesignRequestModule {}
