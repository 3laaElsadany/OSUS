import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsEnum,
  IsNumber,
} from 'class-validator';
import { UnitType } from '../schema/unit.schema';

export class CreateUnitDto {
  @ApiProperty({
    description: 'Display name of the unit',
    example: 'OSUS Demo Apartment',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Optional description of the unit',
    example: '3-bedroom apartment with open kitchen',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Type of the unit',
    example: UnitType.APARTMENT,
    enum: UnitType,
    required: false,
  })
  @IsOptional()
  @IsEnum(UnitType)
  type?: UnitType;

  @ApiProperty({
    description: 'Total area of the unit in square meters',
    example: 120,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  area?: number;
}
