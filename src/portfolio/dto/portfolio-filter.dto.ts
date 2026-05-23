import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsNumber, Min, IsBoolean } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PortfolioType } from '../schema/portfolio.schema';

export class PortfolioFilterDto extends PaginationDto {
  @ApiPropertyOptional({
    enum: PortfolioType,
    description: 'Filter by Project Type',
  })
  @IsOptional()
  @IsEnum(PortfolioType)
  type?: PortfolioType;

  @ApiPropertyOptional({ description: 'Minimum Area' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minArea?: number;

  @ApiPropertyOptional({ description: 'Maximum Area' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  maxArea?: number;

  @ApiPropertyOptional({ description: 'Filter featured projects only' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  isFeatured?: boolean;
}
