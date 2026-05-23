import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
  IsBoolean,
  IsArray,
  IsMongoId,
  Min,
  ValidateNested,
  IsEnum,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';

export class DiscountDto {
  @ApiProperty({ enum: ['percentage', 'fixed'], example: 'percentage' })
  @IsEnum(['percentage', 'fixed'])
  type: string;

  @ApiProperty({ example: 10 })
  @IsNumber()
  @Min(0)
  value: number;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  percentage?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class CreateProductDto {
  @ApiProperty({
    description: 'Name of the product',
    example: 'Modern Sofa',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Unique slug for the product',
    example: 'modern-sofa',
    required: false,
  })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiProperty({
    description: 'Detailed description of the product',
    example: 'A comfortable modern sofa...',
  })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Price of the product',
    example: 24000,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({
    description: 'Discounted price of the product',
    example: 20000,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPrice?: number;

  @ApiProperty({
    description: 'Images of the product',
    example: ['https://example.com/sofa1.jpg'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @ApiProperty({
    description: 'Category ID of the product',
    example: '60d5ecb8b392d7001f4e3b5e',
  })
  @IsNotEmpty()
  @IsMongoId()
  category: string;

  @ApiProperty({
    description: 'Sub-Category ID of the product',
    example: '60d5ecb8b392d7001f4e3b5e',
  })
  @IsNotEmpty()
  @IsMongoId()
  subCategory: string;

  @ApiProperty({
    description: 'Discount details',
    example: {
      type: 'percentage',
      value: 10,
      startDate: '2023-01-01',
      endDate: '2023-12-31',
    },
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => DiscountDto)
  discount?: DiscountDto;

  @ApiProperty({
    description: 'Stock quantity available',
    example: 10,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  stock: number;

  @ApiProperty({
    description: 'Dynamic attributes (specs) like color, dimensions',
    example: { Color: 'Blue', Material: 'Leather' },
    required: false,
  })
  @IsOptional()
  attributes?: Record<string, string>;

  @ApiProperty({
    description: 'Is product featured',
    default: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiProperty({
    description: 'Is product active',
    default: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
