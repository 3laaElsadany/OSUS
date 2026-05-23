import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SpaceType } from '../schema/space.schema';

export class CreateSpaceDto {
  @ApiProperty({
    description: 'Name of the space',
    example: 'Living Room',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Type of the space',
    enum: SpaceType,
    example: SpaceType.LIVING_ROOM,
  })
  @IsNotEmpty()
  @IsEnum(SpaceType)
  type: SpaceType;

  @ApiProperty({
    description: 'ID of the unit this space belongs to',
    example: '60d5ecb8b392d7001f4e3b5e',
  })
  @IsNotEmpty()
  @IsMongoId()
  unitId: string;

  @ApiProperty({
    description: 'Area of the space in square meters',
    example: 25,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  area?: number;
}
