import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThreeDController } from './three-d.controller';
import { ThreeDService } from './three-d.service';

@Module({
  imports: [ConfigModule],
  controllers: [ThreeDController],
  providers: [ThreeDService],
  exports: [ThreeDService],
})
export class ThreeDModule {}
