import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  IsEnum,
  IsOptional,
  IsUrl,
} from 'class-validator';
import { DesignRequestStatus } from '../schema/design-request.schema';

export class CreateDesignRequestDto {
  @ApiProperty({ description: 'Project Name/Title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'City' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ description: 'Compound/Area' })
  @IsString()
  @IsNotEmpty()
  compound: string;

  @ApiProperty({ description: 'Area in square meters' })
  @IsNumber()
  @Min(0)
  area: number;

  @ApiProperty({ description: 'Number of rooms' })
  @IsNumber()
  @Min(1)
  rooms: number;

  @ApiProperty({ description: 'Number of bathrooms' })
  @IsNumber()
  @Min(1)
  bathrooms: number;

  @ApiProperty({ description: 'Unit layout/plan image URL' })
  @IsString()
  @IsNotEmpty()
  planImage: string;

  @ApiPropertyOptional({ description: 'Unit video URL' })
  @IsOptional()
  @IsString()
  videoUrl?: string;

  @ApiPropertyOptional({ description: 'Generated 3D model URL' })
  @IsOptional()
  @IsString()
  threeDModelUrl?: string;

  @ApiPropertyOptional({ description: 'Additional notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateDesignRequestStatusDto {
  @ApiProperty({ enum: DesignRequestStatus, description: 'New status' })
  @IsEnum(DesignRequestStatus)
  status: DesignRequestStatus;
}
