import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cart, CartDocument } from './schema/cart.schema';
import {
  Product,
  ProductDocument,
} from '../catalog/product/schema/product.schema';
import { AddToCartDto, UpdateCartItemDto } from './dto/cart.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private cartModel: Model<CartDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async getCart(userId: string): Promise<CartDocument> {
    let cart = await this.cartModel
      .findOne({ user: userId })
      .populate('items.product');

    if (!cart) {
      cart = new this.cartModel({ user: userId, items: [] });
      await cart.save();
    }

    return cart;
  }

  async addToCart(
    userId: string,
    addToCartDto: AddToCartDto,
  ): Promise<CartDocument> {
    const { productId, quantity = 1 } = addToCartDto;

    // Check if product exists and has stock
    const product = await this.productModel.findById(productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (product.stock < quantity) {
      throw new BadRequestException(
        `Not enough stock. Available: ${product.stock}`,
      );
    }

    let cart = await this.cartModel.findOne({ user: userId });

    if (!cart) {
      cart = new this.cartModel({ user: userId, items: [] });
    }

    const existingItemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId,
    );

    if (existingItemIndex > -1) {
      // Check total new quantity against stock
      const newQuantity = cart.items[existingItemIndex].quantity + quantity;
      if (product.stock < newQuantity) {
        throw new BadRequestException(
          `Not enough stock. Available: ${product.stock}`,
        );
      }
      cart.items[existingItemIndex].quantity = newQuantity;
    } else {
      // @ts-ignore
      cart.items.push({ product: productId, quantity });
    }

    await cart.save();
    return this.getCart(userId); // Return populated cart
  }

  async removeItem(userId: string, productId: string): Promise<CartDocument> {
    const cart = await this.cartModel.findOne({ user: userId });
    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId,
    );

    await cart.save();
    return this.getCart(userId);
  }

  async updateQuantity(
    userId: string,
    productId: string,
    updateDto: UpdateCartItemDto,
  ): Promise<CartDocument> {
    const { quantity } = updateDto;

    const cart = await this.cartModel.findOne({ user: userId });
    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId,
    );
    if (itemIndex === -1) {
      throw new NotFoundException('Product not found in cart');
    }

    // Check stock
    const product = await this.productModel.findById(productId);
    if (!product) {
      // If product deleted, maybe remove from cart? For now just throw
      throw new NotFoundException('Product not found');
    }

    if (product.stock < quantity) {
      throw new BadRequestException(
        `Not enough stock. Available: ${product.stock}`,
      );
    }

    cart.items[itemIndex].quantity = quantity;

    await cart.save();
    return this.getCart(userId);
  }

  async clearCart(userId: string): Promise<CartDocument> {
    let cart = await this.cartModel.findOne({ user: userId });
    if (cart) {
      cart.items = [];
      await cart.save();
    } else {
      cart = new this.cartModel({ user: userId, items: [] });
      await cart.save();
    }
    return cart;
  }
}
