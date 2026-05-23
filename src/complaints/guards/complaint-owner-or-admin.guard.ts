import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Complaint, ComplaintDocument } from '../schema/complaint.schema';
import { UserRole } from 'src/user/schema/user.schema';

@Injectable()
export class ComplaintOwnerOrAdminGuard implements CanActivate {
  constructor(
    @InjectModel(Complaint.name)
    private complaintModel: Model<ComplaintDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const complaintId = request.params.id;

    if (!user) {
      throw new ForbiddenException('Unauthorized');
    }

    if (user.role === UserRole.ADMIN || user.role === UserRole.SUPERADMIN) {
      return true;
    }

    const complaint = await this.complaintModel.findById(complaintId);
    if (!complaint) {
      throw new ForbiddenException('Complaint not found');
    }

    if (complaint.userId != user.userId) {
      throw new ForbiddenException(
        'You are not allowed to access this complaint',
      );
    }

    return true;
  }
}
