import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Reservation,
  ReservationDocument,
  ReservationStatus,
} from './schema/reservation.schema';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationStatusDto } from './dto/update-reservation-status.dto';
import { Service, ServiceDocument } from '../services/schema/service.schema';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectModel(Reservation.name)
    private reservationModel: Model<ReservationDocument>,
    @InjectModel(Service.name)
    private serviceModel: Model<ServiceDocument>,
  ) {}

  async create(dto: CreateReservationDto, userId: string) {
    const service = await this.serviceModel.findById(dto.serviceId);
    if (!service || !service.isActive) {
      throw new BadRequestException('Invalid service');
    }

    const [sh, sm] = dto.startTime.split(':');
    const startMinutes = +sh * 60 + +sm;
    const endMinutes = startMinutes + service.duration;

    const reservations = await this.reservationModel.find({
      date: dto.date,
    });

    const conflict = reservations.find((r) => {
      const [rh, rm] = r.startTime.split(':').map(Number);
      const [reh, rem] = r.endTime.split(':').map(Number);
      const rStart = rh * 60 + rm;
      const rEnd = reh * 60 + rem;

      return startMinutes <= rEnd && endMinutes >= rStart;
    });

    if (conflict) {
      throw new BadRequestException('Time slot already reserved');
    }

    return this.reservationModel.create({
      ...dto,
      endTime: `${Math.floor(endMinutes / 60)
        .toString()
        .padStart(2, '0')}:${(endMinutes % 60).toString().padStart(2, '0')}`,
      userId: userId,
    });
  }

  findMy(userId: string) {
    if (!userId) {
      throw new UnauthorizedException(
        'Authentication required to get your reservations',
      );
    }
    return this.reservationModel.find({ userId }).populate('serviceId');
  }

  findAllAdmin() {
    return this.reservationModel.find().populate('serviceId userId');
  }

  async findOne(id: string) {
    const reservation = await this.reservationModel
      .findById(id)
      .populate('serviceId userId');

    if (!reservation) throw new NotFoundException('Reservation not found');

    return reservation;
  }

  async updateStatus(id: string, dto: UpdateReservationStatusDto) {
    const reservation = await this.reservationModel.findByIdAndUpdate(
      id,
      { status: dto.status },
      { new: true },
    );

    if (!reservation) throw new NotFoundException('Reservation not found');

    return reservation;
  }

  async remove(id: string) {
    const reservation = await this.reservationModel.findByIdAndDelete(id);

    if (!reservation) throw new NotFoundException('Reservation not found');

    return { message: 'Reservation deleted successfully' };
  }
}
