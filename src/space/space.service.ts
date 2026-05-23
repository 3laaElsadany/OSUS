import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateSpaceDto } from './dto/create-space.dto';
import { UpdateSpaceDto } from './dto/update-space.dto';
import { Space, SpaceDocument } from './schema/space.schema';
import { SpaceFilterDto } from './dto/space-filter.dto';
import { Unit, UnitDocument } from 'src/unit/schema/unit.schema';

@Injectable()
export class SpaceService {
  constructor(
    @InjectModel(Space.name) private spaceModel: Model<SpaceDocument>,
    @InjectModel(Unit.name) private UnitModel: Model<UnitDocument>,
  ) {}

  async checkUnitExists(unitId: string): Promise<void> {
    const unit = await this.UnitModel.findById(unitId).exec();
    if (!unit) {
      throw new NotFoundException(`Unit with ID ${unitId} not found`);
    }
  }
  async create(createSpaceDto: CreateSpaceDto): Promise<Space> {
    await this.checkUnitExists(createSpaceDto.unitId);
    const createdSpace = new this.spaceModel(createSpaceDto);
    return createdSpace.save();
  }

  async findAll(
    filterDto: SpaceFilterDto,
  ): Promise<{ data: Space[]; total: number; page: number; lastPage: number }> {
    const {
      unitId,
      type,
      minArea,
      maxArea,
      search,
      page = 1,
      limit = 10,
      sort = 'createdAt',
      order = 'desc',
    } = filterDto;

    const filter: any = {};

    if (unitId) {
      filter.unitId = unitId;
    }

    if (type) {
      filter.type = type;
    }

    if (minArea !== undefined || maxArea !== undefined) {
      filter.area = {};
      if (minArea !== undefined) filter.area.$gte = minArea;
      if (maxArea !== undefined) filter.area.$lte = maxArea;
    }

    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    const skip = (page - 1) * limit;

    const sortOptions: any = {};
    sortOptions[sort] = order === 'asc' ? 1 : -1;

    const [data, total] = await Promise.all([
      this.spaceModel
        .find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.spaceModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }

  // Keeping this for backward compatibility if needed internally, but Controller now uses findAll
  async findAllByUnit(unitId: string): Promise<Space[]> {
    return this.spaceModel.find({ unitId }).exec();
  }
  async findOne(id: string): Promise<Space> {
    const space = await this.spaceModel.findById(id).exec();
    if (!space) {
      throw new NotFoundException(`Space with ID ${id} not found`);
    }
    return space;
  }

  async update(id: string, updateSpaceDto: UpdateSpaceDto): Promise<Space> {
    if (updateSpaceDto.unitId)
      await this.checkUnitExists(updateSpaceDto.unitId);
    const updatedSpace = await this.spaceModel
      .findByIdAndUpdate(id, updateSpaceDto, { new: true })
      .exec();
    if (!updatedSpace) {
      throw new NotFoundException(`Space with ID ${id} not found`);
    }
    return updatedSpace;
  }

  async remove(id: string): Promise<void> {
    const result = await this.spaceModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Space with ID ${id} not found`);
    }
  }
}
