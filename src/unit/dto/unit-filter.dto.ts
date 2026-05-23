import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsMongoId, IsEnum, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { UnitType } from '../schema/unit.schema';

export class UnitFilterDto extends PaginationDto {
  @ApiPropertyOptional({ enum: UnitType, description: 'Filter by Unit Type' })
  @IsOptional()
  @IsEnum(UnitType)
  type?: UnitType;

  @ApiPropertyOptional({ description: 'Filter by Owner ID' })
  @IsOptional()
  @IsMongoId()
  ownerId?: string;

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
}
