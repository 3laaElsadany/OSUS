import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../user/schema/user.schema';
import { Product } from '../../catalog/product/schema/product.schema';

export type OrderDocument = Order & Document;

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

@Schema()
export class OrderItem {
  @ApiProperty({ description: 'Product ID' })
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Product', required: true })
  product: Product;

  @ApiProperty({ description: 'Snapshot of product name' })
  @Prop({ required: true })
  name: string;

  @ApiProperty({ description: 'Snapshot of product image' })
  @Prop({ required: false })
  image: string;

  @ApiProperty({ description: 'Quantity ordered' })
  @Prop({ required: true, min: 1 })
  quantity: number;

  @ApiProperty({ description: 'Price per unit at time of order' })
  @Prop({ required: true, min: 0 })
  price: number;
}
const OrderItemSchema = SchemaFactory.createForClass(OrderItem);

@Schema()
export class OrderAddress {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  recipientName: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ required: true })
  city: string;

  @Prop({ required: true })
  region: string;

  @Prop({ required: true })
  street: string;

  @Prop({ required: true })
  building: string;

  @Prop({ required: true })
  floor: string;

  @Prop({ required: true })
  apartment: string;

  @Prop()
  additionalInfo?: string;
}

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  user: User;

  @ApiProperty({
    description: 'ID of the cart used for this order',
    required: false,
  })
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Cart', required: false })
  cartId?: string;

  @ApiProperty({ type: [OrderItem] })
  @Prop({ type: [OrderItemSchema], required: true })
  items: OrderItem[];

  @ApiProperty({ description: 'Subtotal before discount' })
  @Prop({ required: true, default: 0 })
  subTotal: number;

  @ApiProperty({ description: 'Discount Amount' })
  @Prop({ required: true, default: 0 })
  discountAmount: number;

  @ApiProperty({ description: 'Coupon Code Used', required: false })
  @Prop({ default: null })
  couponCode?: string;

  @ApiProperty({ description: 'Total order amount' })
  @Prop({ required: true })
  totalAmount: number;

  @ApiProperty({ enum: OrderStatus, default: OrderStatus.PENDING })
  @Prop({ required: true, enum: OrderStatus, default: OrderStatus.PENDING })
  status: OrderStatus;

  @ApiProperty({ description: 'Shipping Address Snapshot' })
  @Prop({ type: OrderAddress, required: true })
  shippingAddress: OrderAddress;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
