import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SubCategory, SubCategoryDocument } from './schema/sub-category.schema';
import { CreateSubCategoryDto } from './dto/create-sub-category.dto';
import { UpdateSubCategoryDto } from './dto/update-sub-category.dto';

@Injectable()
export class SubCategoryService {
  constructor(
    @InjectModel(SubCategory.name)
    private subCategoryModel: Model<SubCategoryDocument>,
  ) {}

  async create(
    createSubCategoryDto: CreateSubCategoryDto,
  ): Promise<SubCategory> {
    const { slug } = createSubCategoryDto;
    const existing = await this.subCategoryModel.findOne({ slug });
    if (existing) {
      throw new ConflictException('Sub-category with this slug already exists');
    }
    const newSubCategory = new this.subCategoryModel(createSubCategoryDto);
    return newSubCategory.save();
  }

  async findAll(query?: any): Promise<SubCategory[]> {
    return this.subCategoryModel
      .find(query)
      .populate('category', 'name slug')
      .exec();
  }

  async findOne(id: string): Promise<SubCategory> {
    const subCategory = await this.subCategoryModel
      .findById(id)
      .populate('category', 'name slug')
      .exec();
    if (!subCategory) {
      throw new NotFoundException(`Sub-category with ID ${id} not found`);
    }
    return subCategory;
  }

  async findBySlug(slug: string): Promise<SubCategory> {
    const subCategory = await this.subCategoryModel
      .findOne({ slug })
      .populate('category', 'name slug')
      .exec();
    if (!subCategory) {
      throw new NotFoundException(`Sub-category with slug ${slug} not found`);
    }
    return subCategory;
  }

  async findByCategory(categoryId: string): Promise<SubCategory[]> {
    return this.subCategoryModel.find({ category: categoryId }).exec();
  }

  async update(
    id: string,
    updateSubCategoryDto: UpdateSubCategoryDto,
  ): Promise<SubCategory> {
    const updatedSubCategory = await this.subCategoryModel
      .findByIdAndUpdate(id, updateSubCategoryDto, { new: true })
      .exec();
    if (!updatedSubCategory) {
      throw new NotFoundException(`Sub-category with ID ${id} not found`);
    }
    return updatedSubCategory;
  }

  async remove(id: string): Promise<void> {
    const result = await this.subCategoryModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Sub-category with ID ${id} not found`);
    }
  }
}
