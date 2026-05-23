import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument, OrderStatus } from './schema/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { CartService } from '../cart/cart.service';
import {
  Product,
  ProductDocument,
} from '../catalog/product/schema/product.schema';
import { AddressService } from '../address/address.service';
import { CouponService } from '../coupon/coupon.service';

@Injectable()
export class OrderService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    private cartService: CartService,
    private addressService: AddressService,
    private couponService: CouponService,
  ) {}

  async create(
    userId: string,
    createOrderDto: CreateOrderDto,
  ): Promise<OrderDocument> {
    const cart = await this.cartService.getCart(userId);

    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // Validate Cart ID if provided
    if (
      createOrderDto.cartId &&
      cart._id.toString() !== createOrderDto.cartId
    ) {
      throw new BadRequestException(
        'Provided Cart ID does not match the active user cart',
      );
    }

    // 1. Validate Address
    const address = await this.addressService.findOne(
      createOrderDto.addressId,
      userId,
    );

    const orderItems: any[] = [];
    let subTotal = 0;

    // 2. Validate stock and prepare order items
    for (const item of cart.items) {
      // item.product is populated as Product document in CartService
      const productDoc = item.product as unknown as ProductDocument;

      if (!productDoc) {
        throw new BadRequestException(`Product not found in cart`);
      }

      // Check fresh stock from DB
      const freshProduct = await this.productModel.findById(productDoc._id);

      if (!freshProduct) {
        throw new BadRequestException(
          `Product ${productDoc.name} no longer exists`,
        );
      }

      if (freshProduct.stock < item.quantity) {
        throw new BadRequestException(
          `Not enough stock for ${freshProduct.name}`,
        );
      }

      // Calculate effective price with robust discount logic
      let effectivePrice = freshProduct.price;

      if (freshProduct.discount) {
        const now = new Date();
        const { startDate, endDate, type, value, percentage } =
          freshProduct.discount;
        const isStarted = !startDate || new Date(startDate) <= now;
        const isEnded = endDate && new Date(endDate) < now;

        if (isStarted && !isEnded) {
          const discountValue = percentage || value;
          if (type === 'percentage') {
            effectivePrice =
              freshProduct.price - freshProduct.price * (discountValue / 100);
          } else if (type === 'fixed') {
            effectivePrice = Math.max(0, freshProduct.price - discountValue);
          }
        }
      } else if (
        freshProduct.discountPrice &&
        freshProduct.discountPrice < freshProduct.price
      ) {
        effectivePrice = freshProduct.discountPrice;
      }

      orderItems.push({
        product: freshProduct._id,
        name: freshProduct.name,
        image:
          freshProduct.images && freshProduct.images.length > 0
            ? freshProduct.images[0]
            : null,
        quantity: item.quantity,
        price: effectivePrice,
      });

      subTotal += effectivePrice * item.quantity;
    }

    // 3. Apply Coupon if provided
    let discountAmount = 0;
    let couponCode: string | null = null;

    if (createOrderDto.couponCode) {
      const result = await this.couponService.validateCoupon(
        createOrderDto.couponCode,
        subTotal,
      );
      discountAmount = result.discountAmount;
      couponCode = result.coupon.code;
    }

    const totalAmount = subTotal - discountAmount;

    // 4. Deduct stock and increment salesCount
    for (const item of orderItems) {
      await this.productModel.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, salesCount: item.quantity },
      });
    }

    // 5. Create Order
    const order = new this.orderModel({
      user: userId,
      cartId: cart._id,
      items: orderItems,
      subTotal,
      discountAmount,
      couponCode,
      totalAmount,
      shippingAddress: {
        title: address.title,
        recipientName: address.recipientName,
        phone: address.phone,
        city: address.city,
        region: address.region,
        street: address.street,
        building: address.building,
        floor: address.floor,
        apartment: address.apartment,
        additionalInfo: address.additionalInfo,
      },
      status: OrderStatus.PENDING,
    });

    await order.save();

    // 6. Clear Cart
    await this.cartService.clearCart(userId);

    // 7. Increment Coupon Usage
    if (couponCode) {
      await this.couponService.incrementUsage(couponCode);
    }

    return order;
  }

  async findAll(userId: string): Promise<OrderDocument[]> {
    return this.orderModel
      .find({ user: userId })
      .sort({ createdAt: -1 })
      .populate('items.product');
  }

  async findOne(
    orderId: string,
    userId: string,
    role?: string,
  ): Promise<OrderDocument> {
    const isAdmin = role === 'admin' || role === 'super-admin';
    const query = isAdmin ? { _id: orderId } : { _id: orderId, user: userId };

    const order = await this.orderModel
      .findOne(query)
      .populate('user', 'firstName lastName email phone')
      .populate('items.product');

    if (!order) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  // Admin methods
  async findAllAdmin(): Promise<OrderDocument[]> {
    return this.orderModel
      .find()
      .sort({ createdAt: -1 })
      .populate('user', 'firstName lastName email phone')
      .populate('items.product');
  }

  async updateStatus(
    orderId: string,
    status: OrderStatus,
  ): Promise<OrderDocument> {
    const order = await this.orderModel.findByIdAndUpdate(
      orderId,
      { status },
      { new: true },
    );
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }
}
