import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsBoolean,
  IsMongoId,
} from 'class-validator';

export class CreateSubCategoryDto {
  @ApiProperty({ example: 'Sofa', description: 'Name of the sub-category' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'sofa', description: 'Slug for the sub-category' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty({
    example: 'https://example.com/sofa.jpg',
    description: 'Image URL',
    required: false,
  })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiProperty({
    example: '60d5ecb8b392d7001f4e3b5e',
    description: 'Parent Category ID',
  })
  @IsMongoId()
  @IsNotEmpty()
  category: string;

  @ApiProperty({ example: true, description: 'Is active', required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
