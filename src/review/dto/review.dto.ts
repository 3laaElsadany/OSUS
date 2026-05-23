import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsMongoId,
  IsNumber,
  IsString,
  Max,
  Min,
  IsNotEmpty,
  IsOptional,
  IsArray,
} from 'class-validator';

export class CreateReviewDto {
  @ApiProperty({
    description: 'Product ID',
    example: '60d5ecb8b5c9c62b3c7c1b5e',
  })
  @IsMongoId()
  productId: string;

  @ApiProperty({ description: 'Rating (1-5)', example: 5 })
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({ description: 'Review comment', example: 'Amazing quality!' })
  @IsNotEmpty()
  @IsString()
  comment: string;

  @ApiPropertyOptional({
    description: 'Review images (files)',
    type: 'array',
    items: { type: 'string', format: 'binary' },
  })
  @IsOptional()
  images?: any[];
}

export class UpdateReviewDto {
  @ApiProperty({ description: 'Rating (1-5)', example: 4 })
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({
    description: 'Review comment',
    example: 'Good, but expensive.',
  })
  @IsString()
  @IsNotEmpty()
  comment: string;
}
