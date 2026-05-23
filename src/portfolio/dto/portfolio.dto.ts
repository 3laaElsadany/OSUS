import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsNumber,
  Min,
  IsUrl,
  IsOptional,
  IsBoolean,
  IsArray,
} from 'class-validator';
import { PortfolioType } from '../schema/portfolio.schema';

export class CreatePortfolioDto {
  @ApiProperty({ description: 'Title of the project' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Description of the project' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ enum: PortfolioType, description: 'Type of the project' })
  @IsEnum(PortfolioType)
  type: PortfolioType;

  @ApiProperty({ description: 'Area in square meters' })
  @IsNumber()
  @Min(0)
  area: number;

  @ApiProperty({ description: 'Cover image URL' })
  @IsString()
  @IsNotEmpty()
  coverImage: string;

  @ApiProperty({ description: 'Gallery images URLs', type: [String] })
  @IsArray()
  @IsString({ each: true })
  gallery: string[];

  @ApiPropertyOptional({ description: 'Is featured?' })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;
}

export class UpdatePortfolioDto extends CreatePortfolioDto {}
