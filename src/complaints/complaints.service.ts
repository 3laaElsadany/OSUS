import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Complaint, ComplaintDocument } from './schema/complaint.schema';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { UpdateComplaintStatusDto } from './dto/update-complaint-status.dto';

@Injectable()
export class ComplaintsService {
  constructor(
    @InjectModel(Complaint.name)
    private complaintModel: Model<ComplaintDocument>,
  ) {}

  create(dto: CreateComplaintDto, userId: string) {
    return this.complaintModel.create({
      ...dto,
      userId: userId,
    });
  }

  findMy(userId: string) {
    return this.complaintModel.find({ userId });
  }

  findAllForAdmin() {
    return this.complaintModel.find().populate('userId', 'name email');
  }

  async findOne(id: string) {
    const complaint = await this.complaintModel.findById(id);
    if (!complaint) throw new NotFoundException('Complaint not found');
    return complaint;
  }

  async updateStatus(id: string, dto: UpdateComplaintStatusDto) {
    const complaint = await this.complaintModel.findByIdAndUpdate(
      id,
      { status: dto.status },
      { new: true },
    );
    if (!complaint) {
      throw new NotFoundException('Complaint not found');
    }
    return complaint;
  }

  async remove(id: string) {
    const complaint = await this.complaintModel.findByIdAndDelete(id);

    if (!complaint) {
      throw new NotFoundException('Complaint not found');
    }

    return {
      message: 'Complaint deleted successfully',
    };
  }
}
