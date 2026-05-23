import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Wishlist, WishlistDocument } from './schema/wishlist.schema';
import {
  Product,
  ProductDocument,
} from '../catalog/product/schema/product.schema';

@Injectable()
export class WishlistService {
  constructor(
    @InjectModel(Wishlist.name) private wishlistModel: Model<WishlistDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async getWishlist(userId: string): Promise<WishlistDocument> {
    let wishlist = await this.wishlistModel
      .findOne({ user: userId })
      .populate('products');

    if (!wishlist) {
      wishlist = new this.wishlistModel({ user: userId, products: [] });
      await wishlist.save();
    }

    return wishlist;
  }

  async toggleWishlist(
    userId: string,
    productId: string,
  ): Promise<WishlistDocument> {
    const product = await this.productModel.findById(productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    let wishlist = await this.wishlistModel.findOne({ user: userId });

    if (!wishlist) {
      wishlist = new this.wishlistModel({ user: userId, products: [] });
    }

    // Check if product is already in wishlist
    const productIndex = wishlist.products.findIndex(
      (p: any) => p.toString() === productId,
    );

    if (productIndex > -1) {
      // Remove if exists
      wishlist.products.splice(productIndex, 1);
    } else {
      // Add if not exists
      // @ts-ignore
      wishlist.products.push(productId);
    }

    await wishlist.save();
    return this.getWishlist(userId); // Return populated
  }

  async addToWishlist(
    userId: string,
    productId: string,
  ): Promise<WishlistDocument> {
    const product = await this.productModel.findById(productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    let wishlist = await this.wishlistModel.findOne({ user: userId });
    if (!wishlist) {
      wishlist = new this.wishlistModel({ user: userId, products: [] });
    }

    if (!wishlist.products.includes(productId as any)) {
      // @ts-ignore
      wishlist.products.push(productId);
      await wishlist.save();
    }

    return this.getWishlist(userId);
  }

  async removeFromWishlist(
    userId: string,
    productId: string,
  ): Promise<WishlistDocument> {
    const wishlist = await this.wishlistModel.findOne({ user: userId });
    if (wishlist) {
      wishlist.products = wishlist.products.filter(
        (p: any) => p.toString() !== productId,
      );
      await wishlist.save();
    }
    return this.getWishlist(userId);
  }
}
