import { IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty({
    description: 'Address ID to ship to',
    example: '60d0fe4f5311236168a109ca',
  })
  @IsMongoId()
  @IsNotEmpty()
  addressId: string;

  @ApiProperty({
    description: 'Cart ID (optional, will be auto-detected if not provided)',
    example: '60d0fe4f5311236168a109cb',
    required: false,
  })
  @IsMongoId()
  @IsOptional()
  cartId?: string;

  @ApiProperty({
    description: 'Coupon Code',
    example: 'SUMMER2025',
    required: false,
  })
  @IsString()
  @IsOptional()
  couponCode?: string;
}
