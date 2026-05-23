import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Banner, BannerDocument } from './schema/banner.schema';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';

@Injectable()
export class BannerService {
  constructor(
    @InjectModel(Banner.name) private bannerModel: Model<BannerDocument>,
  ) {}

  async create(createBannerDto: any): Promise<BannerDocument> {
    const createdBanner = new this.bannerModel(createBannerDto);
    return createdBanner.save();
  }

  async findAll(isActive?: boolean): Promise<BannerDocument[]> {
    const query = isActive !== undefined ? { isActive } : {};
    return this.bannerModel.find(query).sort({ order: 1, createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<BannerDocument> {
    const banner = await this.bannerModel.findById(id).exec();
    if (!banner) {
      throw new NotFoundException(`Banner with ID ${id} not found`);
    }
    return banner;
  }

  async update(id: string, updateBannerDto: any): Promise<BannerDocument> {
    const existingBanner = await this.bannerModel
      .findByIdAndUpdate(id, updateBannerDto, { new: true })
      .exec();
    if (!existingBanner) {
      throw new NotFoundException(`Banner with ID ${id} not found`);
    }
    return existingBanner;
  }

  async remove(id: string): Promise<BannerDocument> {
    const deletedBanner = await this.bannerModel.findByIdAndDelete(id).exec();
    if (!deletedBanner) {
      throw new NotFoundException(`Banner with ID ${id} not found`);
    }
    return deletedBanner;
  }
}
