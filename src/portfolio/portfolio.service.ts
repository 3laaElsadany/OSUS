import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Portfolio, PortfolioDocument } from './schema/portfolio.schema';
import { CreatePortfolioDto, UpdatePortfolioDto } from './dto/portfolio.dto';
import { PortfolioFilterDto } from './dto/portfolio-filter.dto';

@Injectable()
export class PortfolioService {
  constructor(
    @InjectModel(Portfolio.name)
    private portfolioModel: Model<PortfolioDocument>,
  ) {}

  async create(
    createPortfolioDto: CreatePortfolioDto,
  ): Promise<PortfolioDocument> {
    const portfolio = new this.portfolioModel(createPortfolioDto);
    return portfolio.save();
  }

  async findAll(filterDto: PortfolioFilterDto): Promise<{
    data: Portfolio[];
    total: number;
    page: number;
    lastPage: number;
  }> {
    const {
      type,
      minArea,
      maxArea,
      isFeatured,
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

    if (isFeatured) {
      filter.isFeatured = true;
    }

    if (minArea !== undefined || maxArea !== undefined) {
      filter.area = {};
      if (minArea !== undefined) filter.area.$gte = minArea;
      if (maxArea !== undefined) filter.area.$lte = maxArea;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;

    const sortOptions: any = {};
    sortOptions[sort] = order === 'asc' ? 1 : -1;

    const [data, total] = await Promise.all([
      this.portfolioModel
        .find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.portfolioModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<PortfolioDocument> {
    const portfolio = await this.portfolioModel.findById(id);
    if (!portfolio) {
      throw new NotFoundException('Project not found');
    }
    return portfolio;
  }

  async update(
    id: string,
    updateDto: UpdatePortfolioDto,
  ): Promise<PortfolioDocument> {
    const portfolio = await this.portfolioModel.findByIdAndUpdate(
      id,
      updateDto,
      { new: true },
    );
    if (!portfolio) {
      throw new NotFoundException('Project not found');
    }
    return portfolio;
  }

  async remove(id: string): Promise<PortfolioDocument> {
    const portfolio = await this.portfolioModel.findByIdAndDelete(id);
    if (!portfolio) {
      throw new NotFoundException('Project not found');
    }
    return portfolio;
  }
}
