import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  DesignRequest,
  DesignRequestDocument,
  DesignRequestStatus,
} from './schema/design-request.schema';
import {
  CreateDesignRequestDto,
  UpdateDesignRequestStatusDto,
} from './dto/design-request.dto';
import { ThreeDService } from '../three-d/three-d.service';

@Injectable()
export class DesignRequestService {
  private readonly logger = new Logger(DesignRequestService.name);

  constructor(
    @InjectModel(DesignRequest.name)
    private designRequestModel: Model<DesignRequestDocument>,
    private readonly threeDService: ThreeDService,
  ) {}

  async create(
    userId: string,
    createDto: CreateDesignRequestDto,
  ): Promise<DesignRequestDocument> {
    const request = new this.designRequestModel({
      ...createDto,
      user: userId,
    });
    return request.save();
  }

  async generate3D(
    id: string,
    options?: {
      real_width?: number;
      wall_height?: number;
      wall_thickness?: number;
    },
  ): Promise<any> {
    const request = await this.findOne(id);
    if (!request.planImage) {
      throw new BadRequestException(
        'Design request does not have a plan image',
      );
    }

    const result = await this.threeDService.generate3DModelFromUrl(
      request.planImage,
      options,
    );

    if (result.isBinary) {
      request.status = DesignRequestStatus.COMPLETED;
      await request.save();
      return result;
    }

    // Fallback for JSON response
    if (result && (result.modelUrl || result.url)) {
      request.threeDModelUrl = result.modelUrl || result.url;
      request.status = DesignRequestStatus.COMPLETED;
      await request.save();
      return result;
    }

    throw new BadRequestException(
      'Failed to generate 3D model: Invalid API response',
    );
  }

  async findAll(query: any = {}): Promise<DesignRequestDocument[]> {
    const filter: any = {};
    if (query.status) filter.status = query.status;
    if (query.userId) filter.user = query.userId;

    return this.designRequestModel
      .find(filter)
      .populate('user', 'firstName lastName email')
      .sort({ createdAt: -1 });
  }

  async findOne(id: string): Promise<DesignRequestDocument> {
    const request = await this.designRequestModel
      .findById(id)
      .populate('user', 'firstName lastName email');

    if (!request) {
      throw new NotFoundException('Design request not found');
    }
    return request;
  }

  async updateStatus(
    id: string,
    updateDto: UpdateDesignRequestStatusDto,
  ): Promise<DesignRequestDocument> {
    const request = await this.designRequestModel.findByIdAndUpdate(
      id,
      { status: updateDto.status },
      { new: true },
    );
    if (!request) {
      throw new NotFoundException('Design request not found');
    }
    return request;
  }

  async remove(id: string): Promise<DesignRequestDocument> {
    const request = await this.designRequestModel.findByIdAndDelete(id);
    if (!request) {
      throw new NotFoundException('Design request not found');
    }
    return request;
  }
}
