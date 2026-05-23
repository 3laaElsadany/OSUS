import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Tip, TipDocument } from './schema/tip.schema';
import { CreateTipDto } from './dto/create-tip.dto';
import { UpdateTipDto } from './dto/update-tip.dto';

@Injectable()
export class TipService {
  constructor(
    @InjectModel(Tip.name) private tipModel: Model<TipDocument>,
  ) {}

  async create(createTipDto: CreateTipDto): Promise<TipDocument> {
    const createdTip = new this.tipModel(createTipDto);
    return createdTip.save();
  }

  async findAll(isActive?: boolean): Promise<TipDocument[]> {
    const query = isActive !== undefined ? { isActive } : {};
    return this.tipModel.find(query).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<TipDocument> {
    const tip = await this.tipModel.findById(id).exec();
    if (!tip) {
      throw new NotFoundException(`Tip with ID ${id} not found`);
    }
    return tip;
  }

  async update(id: string, updateTipDto: UpdateTipDto): Promise<TipDocument> {
    const existingTip = await this.tipModel
      .findByIdAndUpdate(id, updateTipDto, { new: true })
      .exec();
    if (!existingTip) {
      throw new NotFoundException(`Tip with ID ${id} not found`);
    }
    return existingTip;
  }

  async remove(id: string): Promise<TipDocument> {
    const deletedTip = await this.tipModel.findByIdAndDelete(id).exec();
    if (!deletedTip) {
      throw new NotFoundException(`Tip with ID ${id} not found`);
    }
    return deletedTip;
  }
}
