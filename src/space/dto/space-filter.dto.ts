import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsMongoId, IsEnum, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { SpaceType } from '../schema/space.schema';

export class SpaceFilterDto extends PaginationDto {
  @ApiPropertyOptional({ description: 'Filter by Unit ID' })
  @IsOptional()
  @IsMongoId()
  unitId?: string;

  @ApiPropertyOptional({ enum: SpaceType, description: 'Filter by Space Type' })
  @IsOptional()
  @IsEnum(SpaceType)
  type?: SpaceType;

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
