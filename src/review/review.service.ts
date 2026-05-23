import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Review, ReviewDocument } from './schema/review.schema';
import {
  Product,
  ProductDocument,
} from '../catalog/product/schema/product.schema';
import { CreateReviewDto, UpdateReviewDto } from './dto/review.dto';
import { UserRole } from '../user/schema/user.schema';

@Injectable()
export class ReviewService {
  constructor(
    @InjectModel(Review.name) private reviewModel: Model<ReviewDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async create(
    userId: string,
    createReviewDto: CreateReviewDto,
  ): Promise<ReviewDocument> {
    const { productId, rating, comment, images } = createReviewDto;

    const product = await this.productModel.findById(productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Check if user already reviewed
    const existingReview = await this.reviewModel.findOne({
      user: userId,
      product: productId,
    });
    if (existingReview) {
      throw new BadRequestException('You have already reviewed this product');
    }

    const review = new this.reviewModel({
      user: userId,
      product: productId,
      rating,
      comment,
      images,
    });

    await review.save();
    await this.updateProductRating(productId);

    return review;
  }

  async findAllByProduct(productId: string): Promise<ReviewDocument[]> {
    return this.reviewModel
      .find({ product: productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
  }

  async remove(
    userId: string,
    reviewId: string,
    role: string,
  ): Promise<{ message: string }> {
    const review = await this.reviewModel.findById(reviewId);
    if (!review) {
      throw new NotFoundException('Review not found');
    }

    // Allow deletion if user is owner OR admin
    if (
      review.user.toString() !== userId &&
      role !== UserRole.ADMIN &&
      role !== UserRole.SUPERADMIN
    ) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    const productId = review.product.toString();
    await this.reviewModel.findByIdAndDelete(reviewId);
    await this.updateProductRating(productId);

    return { message: 'Review deleted successfully' };
  }

  private async updateProductRating(productId: string) {
    const stats = await this.reviewModel.aggregate([
      {
        $match: {
          product: new (require('mongoose').Types.ObjectId)(productId),
        },
      },
      {
        $group: {
          _id: '$product',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    const avgRating =
      stats.length > 0 ? parseFloat(stats[0].avgRating.toFixed(1)) : 0;
    const count = stats.length > 0 ? stats[0].count : 0;

    await this.productModel.findByIdAndUpdate(productId, {
      rating: avgRating,
      reviewCount: count,
    });
  }
}
