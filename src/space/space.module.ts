import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Space, SpaceSchema } from './schema/space.schema';
import { SpaceController } from './space.controller';
import { SpaceService } from './space.service';
import { Unit, UnitSchema } from 'src/unit/schema/unit.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Space.name, schema: SpaceSchema },
      { name: Unit.name, schema: UnitSchema },
    ]),
  ],
  controllers: [SpaceController],
  providers: [SpaceService],
  exports: [SpaceService],
})
export class SpaceModule {}
