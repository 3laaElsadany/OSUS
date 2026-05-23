import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Reservation, ReservationDocument } from '../schema/reservation.schema';
import { UserRole } from 'src/user/schema/user.schema';

@Injectable()
export class ReservationOwnerOrAdminGuard implements CanActivate {
  constructor(
    @InjectModel(Reservation.name)
    private reservationModel: Model<ReservationDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const reservationId = request.params.id;

    if (!user) {
      throw new ForbiddenException('Not authenticated');
    }

    if (user.role === UserRole.ADMIN || user.role === UserRole.SUPERADMIN) {
      return true;
    }

    if (!reservationId) {
      throw new ForbiddenException('Reservation id is required');
    }

    const reservation = await this.reservationModel.findById(reservationId);

    if (!reservation) {
      throw new ForbiddenException('Reservation not found');
    }

    if (reservation.userId == user.userId) {
      return true;
    }

    throw new ForbiddenException(
      'You are not allowed to access this reservation',
    );
  }
}
