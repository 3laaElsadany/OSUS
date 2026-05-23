import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Unit, UnitDocument } from './schema/unit.schema';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import { UnitFilterDto } from './dto/unit-filter.dto';

@Injectable()
export class UnitService {
  constructor(@InjectModel(Unit.name) private unitModel: Model<UnitDocument>) {}

  async create(createUnitDto: CreateUnitDto, ownerId: string): Promise<Unit> {
    const unit = new this.unitModel({
      ...createUnitDto,
      ownerId: new Types.ObjectId(ownerId),
    });
    return unit.save();
  }

  async findAll(
    filterDto: UnitFilterDto,
  ): Promise<{ data: Unit[]; total: number; page: number; lastPage: number }> {
    const {
      type,
      ownerId,
      minArea,
      maxArea,
      search,
      page = 1,
      limit = 10,
      sort = 'createdAt',
      order = 'desc',
    } = filterDto;

    const filter: any = {};

    if (type) {
      filter.type = type;
    }

    if (ownerId) {
      filter.ownerId = new Types.ObjectId(ownerId);
    }

    if (minArea !== undefined || maxArea !== undefined) {
      filter.area = {};
      if (minArea !== undefined) filter.area.$gte = minArea;
      if (maxArea !== undefined) filter.area.$lte = maxArea;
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
      this.unitModel
        .find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.unitModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }

  async findAllByOwner(ownerId: string): Promise<Unit[]> {
    return this.unitModel
      .find({ ownerId: new Types.ObjectId(ownerId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string, ownerId: string): Promise<Unit> {
    const unit = await this.unitModel
      .findOne({
        _id: new Types.ObjectId(id),
        ownerId: new Types.ObjectId(ownerId),
      })
      .exec();
    if (!unit) {
      throw new NotFoundException(`Unit with ID ${id} not found`);
    }
    return unit;
  }

  async findOnePublic(id: string): Promise<Unit> {
    const unit = await this.unitModel.findById(id).exec();
    if (!unit) {
      throw new NotFoundException(`Unit with ID ${id} not found`);
    }
    return unit;
  }

  async update(
    id: string,
    ownerId: string,
    updateUnitDto: UpdateUnitDto,
  ): Promise<Unit> {
    const updated = await this.unitModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(id),
          ownerId: new Types.ObjectId(ownerId),
        },
        { $set: updateUnitDto },
        { new: true },
      )
      .exec();
    if (!updated) {
      throw new NotFoundException(`Unit with ID ${id} not found`);
    }
    return updated;
  }

  async remove(id: string, ownerId: string): Promise<Unit> {
    const deleted = await this.unitModel
      .findOneAndDelete({
        _id: new Types.ObjectId(id),
        ownerId: new Types.ObjectId(ownerId),
      })
      .exec();
    if (!deleted) {
      throw new NotFoundException(`Unit with ID ${id} not found`);
    }
    return deleted;
  }
}
