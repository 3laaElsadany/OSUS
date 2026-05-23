import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Service, ServiceDocument } from './schema/service.schema';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { ServiceFilterDto } from './dto/service-filter.dto';

@Injectable()
export class ServicesService {
  constructor(
    @InjectModel(Service.name)
    private serviceModel: Model<ServiceDocument>,
  ) {}

  create(dto: CreateServiceDto) {
    return this.serviceModel.create(dto);
  }

  async findAll(filterDto: ServiceFilterDto): Promise<{
    data: Service[];
    total: number;
    page: number;
    lastPage: number;
  }> {
    const {
      minPrice,
      maxPrice,
      minDuration,
      maxDuration,
      isActive,
      search,
      page = 1,
      limit = 10,
      sort = 'createdAt',
      order = 'desc',
    } = filterDto;

    const filter: any = {};

    // Default to active services if not specified, or allow override
    if (isActive !== undefined) {
      filter.isActive = isActive;
    } else {
      filter.isActive = true;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = minPrice;
      if (maxPrice !== undefined) filter.price.$lte = maxPrice;
    }

    if (minDuration !== undefined || maxDuration !== undefined) {
      filter.duration = {};
      if (minDuration !== undefined) filter.duration.$gte = minDuration;
      if (maxDuration !== undefined) filter.duration.$lte = maxDuration;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;

    const sortOptions: any = {};
    sortOptions[sort] = order === 'asc' ? 1 : -1;

    const [data, total] = await Promise.all([
      this.serviceModel
        .find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.serviceModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const service = await this.serviceModel.findById(id);
    if (!service) throw new NotFoundException('Service not found');
    return service;
  }

  async update(id: string, dto: UpdateServiceDto) {
    const service = await this.serviceModel.findByIdAndUpdate(id, dto, {
      new: true,
    });
    if (!service) throw new NotFoundException('Service not found');
    return service;
  }

  async remove(id: string) {
    const service = await this.serviceModel.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true },
    );

    if (!service) throw new NotFoundException('Service not found');

    return {
      message: 'Service deactivated successfully',
      service,
    };
  }
}
