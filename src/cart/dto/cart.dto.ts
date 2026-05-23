import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNumber, Min, IsOptional } from 'class-validator';

export class AddToCartDto {
  @ApiProperty({
    description: 'ID of the product to add',
    example: '60d5ecb8b5c9c62b3c7c1b5e',
  })
  @IsMongoId()
  productId: string;

  @ApiProperty({ description: 'Quantity to add', example: 1, default: 1 })
  @IsNumber()
  @Min(1)
  @IsOptional()
  quantity?: number;
}

export class UpdateCartItemDto {
  @ApiProperty({ description: 'New quantity', example: 2 })
  @IsNumber()
  @Min(1)
  quantity: number;
}
