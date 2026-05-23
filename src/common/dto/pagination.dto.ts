import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Type } from 'class-transformer';
import { IsOptional, IsInt, Min } from 'class-validator';

export class PaginationDto {
  @ApiProperty({
    description: 'The page number for pagination',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number;

  @ApiProperty({
    description: 'The number of items per page for pagination',
    example: 10,
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  limit?: number;

  @ApiProperty({
    description: 'Search term to filter results',
    example: 'john',
    required: false,
  })
  @IsOptional()
  @Type(() => String)
  search?: string;

  @ApiProperty({
    description: 'Sort order for results',
    example: 'name',
    required: false,
  })
  @IsOptional()
  @Type(() => String)
  sort: string = 'createdAt';

  @ApiProperty({
    description: 'Sort direction for results',
    example: 'desc',
    required: false,
  })
  @IsOptional()
  @Type(() => String)
  order: 'asc' | 'desc' = 'desc';

  get skip(): number {
    const page = this.page || 1;
    const limit = this.limit || 10;
    return (page - 1) * limit;
  }

  get take(): number {
    return this.limit || 10;
  }
}
