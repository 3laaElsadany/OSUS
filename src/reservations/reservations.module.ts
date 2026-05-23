import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ReservationsController } from './reservations.controller';
import { ReservationsService } from './reservations.service';
import { Reservation, ReservationSchema } from './schema/reservation.schema';
import { Service, ServiceSchema } from '../services/schema/service.schema';
import { ReservationOwnerOrAdminGuard } from './guards/reservation-owner-or-admin.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Reservation.name, schema: ReservationSchema },
      { name: Service.name, schema: ServiceSchema },
    ]),
  ],
  controllers: [ReservationsController],
  providers: [ReservationsService, ReservationOwnerOrAdminGuard],
})
export class ReservationsModule {}
